'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Client } from '@stomp/stompjs';
import { useAuth } from '@/context/AuthContext';
import { sessionAPI } from '@/services/api';
import { createStompClient } from '@/services/stompClient';
import {
  ChatMessage,
  CodeSyncPayload,
  Session,
  SignalMessage,
} from '@/types';
import CollaborativeEditor from '@/components/CollaborativeEditor';
import ChatPanel from '@/components/ChatPanel';
import VideoCallPanel from '@/components/VideoCallPanel';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Copy,
  Check,
  PowerOff,
  Wifi,
  WifiOff,
  Users,
} from 'lucide-react';

export default function SessionRoomPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params?.id as string;
  const { user, loading: authLoading } = useAuth();

  const [session, setSession] = useState<Session | null>(null);
  const [initialCode, setInitialCode] = useState<string>('');
  const [initialLanguage, setInitialLanguage] = useState<string>('java');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [incomingSync, setIncomingSync] = useState<CodeSyncPayload | null>(null);
  const [incomingSignal, setIncomingSignal] = useState<SignalMessage | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  const stompRef = useRef<Client | null>(null);

  // Unique per browser tab so two tabs logged into the same or different accounts don't ignore each other's updates
  const clientTabId = useMemo(
    () => `tab-${Math.random().toString(36).slice(2, 10)}`,
    []
  );

  // Redirect unauthenticated users
  useEffect(() => {
    if (!authLoading && !user) {
      toast.error('Please sign in first to join the session');
      router.push('/');
    }
  }, [authLoading, user, router]);

  // Load initial session metadata, snapshot, and messages
  const loadSessionData = useCallback(async () => {
    if (!sessionId || !user) return;
    try {
      setLoadingRoom(true);
      try {
        await sessionAPI.join({ sessionId });
      } catch {
        // Already joined or ended
      }
      const res = await sessionAPI.getDetails(sessionId);
      setSession(res.data.session);
      setInitialCode(res.data.codeSnapshot?.code || '');
      setInitialLanguage(
        res.data.codeSnapshot?.language || res.data.session.language || 'java'
      );
      setMessages(res.data.messages || []);
    } catch {
      toast.error('Session not found');
      router.push('/');
    } finally {
      setLoadingRoom(false);
    }
  }, [sessionId, user, router]);

  useEffect(() => {
    loadSessionData();
  }, [loadSessionData]);

  // Setup STOMP WebSocket connection & subscriptions with auto-reconnect
  useEffect(() => {
    if (!sessionId || !user) return;

    const client = createStompClient(
      (connectedClient) => {
        setWsConnected(true);

        // 1. Subscribe to Shared Code updates
        connectedClient.subscribe(`/topic/session/${sessionId}/code`, (msg) => {
          const payload: CodeSyncPayload = JSON.parse(msg.body);
          setIncomingSync(payload);
        });

        // 2. Subscribe to Live Session Chat
        connectedClient.subscribe(`/topic/session/${sessionId}/chat`, (msg) => {
          const chatMsg: ChatMessage = JSON.parse(msg.body);
          setMessages((prev) => {
            if (chatMsg.id && prev.some((m) => m.id === chatMsg.id)) return prev;
            return [...prev, chatMsg];
          });
        });

        // 3. Subscribe to WebRTC Signaling
        connectedClient.subscribe(
          `/topic/session/${sessionId}/signal`,
          (msg) => {
            const sig: SignalMessage = JSON.parse(msg.body);
            setIncomingSignal(sig);
          }
        );

        // 4. Subscribe to Session Lifecycle & Presence
        connectedClient.subscribe(
          `/topic/session/${sessionId}/presence`,
          (msg) => {
            const evt = JSON.parse(msg.body);
            if (evt.type === 'SESSION_ENDED') {
              setSession((prev) =>
                prev ? { ...prev, status: 'ENDED' } : prev
              );
              toast('Session has been ended');
            } else if (evt.type === 'PARTICIPANT_JOINED' && evt.session) {
              setSession(evt.session);
              toast.success(`${evt.userName} (${evt.role}) joined the session!`);
            }
          }
        );
      },
      () => {
        setWsConnected(false);
      },
      (errMsg) => {
        console.warn('STOMP error:', errMsg);
        setWsConnected(false);
      }
    );

    client.activate();
    stompRef.current = client;

    return () => {
      client.deactivate();
      stompRef.current = null;
    };
  }, [sessionId, user]);

  const handleBroadcastCode = (code: string, language: string) => {
    const client = stompRef.current;
    if (!client || !client.connected || !user) return;

    const payload: CodeSyncPayload = {
      sessionId,
      code,
      language,
      updatedBy: user.name,
      updatedById: clientTabId,
      timestamp: Date.now(),
    };

    client.publish({
      destination: `/app/code/${sessionId}`,
      body: JSON.stringify(payload),
    });
  };

  const handleSendMessage = (text: string) => {
    const client = stompRef.current;
    if (!client || !client.connected || !user) {
      toast.error('Reconnecting to WebSocket... please wait a moment');
      return;
    }

    const payload: ChatMessage = {
      sessionId,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      message: text,
    };

    client.publish({
      destination: `/app/chat/${sessionId}`,
      body: JSON.stringify(payload),
    });
  };

  const handleSendSignal = (sig: Omit<SignalMessage, 'sessionId'>) => {
    const client = stompRef.current;
    if (!client || !client.connected) return;

    client.publish({
      destination: `/app/signal/${sessionId}`,
      body: JSON.stringify({ ...sig, sessionId }),
    });
  };

  const handleCopyInvite = () => {
    if (!session) return;
    const url = window.location.href;
    navigator.clipboard.writeText(
      `Join my MentorConnect 1-on-1 session! Code: ${session.sessionCode} | Link: ${url}`
    );
    setCopiedLink(true);
    toast.success(`Invite copied! Code: ${session.sessionCode}`);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleEndSession = async () => {
    if (!session) return;
    try {
      const res = await sessionAPI.end(session.id);
      setSession(res.data);
      toast.success('Session ended cleanly');
    } catch {
      toast.error('Failed to end session');
    }
  };

  if (authLoading || loadingRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400">
            Entering live 1-on-1 session room...
          </p>
        </div>
      </div>
    );
  }

  if (!session || !user) return null;

  const isEnded = session.status === 'ENDED';

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/90 px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm text-white truncate">
                {session.title}
              </h1>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                  isEnded
                    ? 'bg-slate-800 text-slate-400 border border-slate-700'
                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {session.status}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 truncate">
              <Users className="w-3 h-3 shrink-0" />
              <span>
                Mentor: <strong className="text-slate-200">{session.mentorName || 'Open'}</strong>
              </span>
              <span>•</span>
              <span>
                Student: <strong className="text-slate-200">{session.studentName || 'Open'}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* WebSocket Connection Indicator */}
          <span
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
              wsConnected
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse'
            }`}
          >
            {wsConnected ? (
              <Wifi className="w-3.5 h-3.5" />
            ) : (
              <WifiOff className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {wsConnected ? 'Live Sync' : 'Reconnecting...'}
            </span>
          </span>

          {/* Invite Code Button */}
          <button
            onClick={handleCopyInvite}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono font-bold text-indigo-300 transition-colors"
            title="Copy Session Invite Code & Link"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{session.sessionCode}</span>
          </button>

          {/* End Session Button */}
          {!isEnded && (
            <button
              onClick={handleEndSession}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors"
              title="End Mentoring Session"
            >
              <PowerOff className="w-3.5 h-3.5" />
              <span className="hidden md:inline">End Session</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Split Collaboration Area */}
      <div className="flex-1 p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-y-auto lg:overflow-hidden">
        {/* Left/Center: Collaborative Shared Monaco Editor */}
        <div className="lg:col-span-7 xl:col-span-8 h-[500px] lg:h-full min-h-0">
          <CollaborativeEditor
            sessionId={sessionId}
            initialCode={initialCode}
            initialLanguage={initialLanguage}
            userName={user.name}
            clientTabId={clientTabId}
            disabled={isEnded}
            incomingSync={incomingSync}
            onBroadcastCode={handleBroadcastCode}
          />
        </div>

        {/* Right: WebRTC Video Call + Real-Time Chat */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-3 h-[650px] lg:h-full min-h-0">
          <VideoCallPanel
            sessionId={sessionId}
            userId={user.id}
            userName={user.name}
            clientTabId={clientTabId}
            disabled={isEnded}
            incomingSignal={incomingSignal}
            onSendSignal={handleSendSignal}
          />

          <div className="flex-1 min-h-0">
            <ChatPanel
              messages={messages}
              currentUserId={user.id}
              disabled={isEnded}
              onSendMessage={handleSendMessage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
