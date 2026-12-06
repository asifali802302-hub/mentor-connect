'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  MonitorUp,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { SignalMessage } from '@/types';

interface VideoCallPanelProps {
  sessionId: string;
  userId: string;
  userName: string;
  clientTabId: string;
  disabled?: boolean;
  incomingSignal: SignalMessage | null;
  onSendSignal: (signal: Omit<SignalMessage, 'sessionId'>) => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export default function VideoCallPanel({
  userName,
  clientTabId,
  disabled = false,
  incomingSignal,
  onSendSignal,
}: VideoCallPanelProps) {
  const [inCall, setInCall] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [callStatus, setCallStatus] = useState<string>('Ready to connect');

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);

  const cleanupMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    pendingIceRef.current = [];
    setInCall(false);
    setRemoteConnected(false);
    setCallStatus('Call ended');
  };

  useEffect(() => {
    return () => {
      cleanupMedia();
    };
  }, []);

  const ensurePeerConnection = () => {
    if (pcRef.current) return pcRef.current;

    const pc = new RTCPeerConnection(RTC_CONFIG);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        onSendSignal({
          type: 'ice-candidate',
          senderId: clientTabId,
          senderName: userName,
          candidate: event.candidate.toJSON(),
        });
      }
    };

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setRemoteConnected(true);
        setCallStatus('Connected (Live)');
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setRemoteConnected(true);
        setCallStatus('Connected (Live)');
      } else if (
        pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed'
      ) {
        setRemoteConnected(false);
        setCallStatus('Peer disconnected');
      }
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    pcRef.current = pc;
    return pc;
  };

  const acquireLocalMedia = async () => {
    if (localStreamRef.current) return localStreamRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setCamEnabled(true);
      setMicEnabled(true);
      return stream;
    } catch {
      toast.error(
        'Camera/microphone permission unavailable — joining in listen-only mode.'
      );
      return null;
    }
  };

  const startCall = async () => {
    if (disabled) return;
    setCallStatus('Starting media...');
    await acquireLocalMedia();
    const pc = ensurePeerConnection();
    setInCall(true);
    setCallStatus('Calling partner...');

    try {
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });
      await pc.setLocalDescription(offer);
      onSendSignal({
        type: 'offer',
        senderId: clientTabId,
        senderName: userName,
        sdp: offer,
      });
    } catch (err) {
      console.error('WebRTC offer error:', err);
      toast.error('Failed to initiate WebRTC call');
    }
  };

  const hangUp = () => {
    onSendSignal({
      type: 'call-leave',
      senderId: clientTabId,
      senderName: userName,
    });
    cleanupMedia();
  };

  const toggleMic = () => {
    if (!localStreamRef.current) return;
    const next = !micEnabled;
    localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicEnabled(next);
  };

  const toggleCam = () => {
    if (!localStreamRef.current) return;
    const next = !camEnabled;
    localStreamRef.current.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamEnabled(next);
  };

  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const screenTrack = screenStream.getVideoTracks()[0];
      const pc = pcRef.current;
      if (pc) {
        const sender = pc
          .getSenders()
          .find((s) => s.track && s.track.kind === 'video');
        if (sender) {
          await sender.replaceTrack(screenTrack);
        }
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream;
      }
      toast.success('Sharing screen with partner');
      screenTrack.onended = () => {
        if (localVideoRef.current && localStreamRef.current) {
          localVideoRef.current.srcObject = localStreamRef.current;
        }
      };
    } catch {
      toast.error('Screen sharing cancelled');
    }
  };

  // Handle incoming WebRTC signaling over Spring WebSocket STOMP
  useEffect(() => {
    if (!incomingSignal) return;
    if (incomingSignal.senderId === clientTabId) return;

    const handleSignal = async () => {
      try {
        if (incomingSignal.type === 'offer' && incomingSignal.sdp) {
          setCallStatus(`Incoming call from ${incomingSignal.senderName}...`);
          await acquireLocalMedia();
          const pc = ensurePeerConnection();
          setInCall(true);

          await pc.setRemoteDescription(
            new RTCSessionDescription(incomingSignal.sdp)
          );
          for (const ice of pendingIceRef.current) {
            await pc.addIceCandidate(new RTCIceCandidate(ice));
          }
          pendingIceRef.current = [];

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          onSendSignal({
            type: 'answer',
            senderId: clientTabId,
            senderName: userName,
            sdp: answer,
          });
          setCallStatus('Connected (Live)');
        } else if (incomingSignal.type === 'answer' && incomingSignal.sdp) {
          const pc = pcRef.current;
          if (pc) {
            await pc.setRemoteDescription(
              new RTCSessionDescription(incomingSignal.sdp)
            );
            for (const ice of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(ice));
            }
            pendingIceRef.current = [];
            setCallStatus('Connected (Live)');
          }
        } else if (
          incomingSignal.type === 'ice-candidate' &&
          incomingSignal.candidate
        ) {
          const pc = pcRef.current;
          if (pc && pc.remoteDescription) {
            await pc.addIceCandidate(
              new RTCIceCandidate(incomingSignal.candidate)
            );
          } else {
            pendingIceRef.current.push(incomingSignal.candidate);
          }
        } else if (incomingSignal.type === 'call-leave') {
          toast(`${incomingSignal.senderName} left the video call`);
          setRemoteConnected(false);
          setCallStatus('Partner left call');
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
        }
      } catch (err) {
        console.warn('WebRTC signaling error:', err);
      }
    };

    handleSignal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingSignal, clientTabId]);

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl shrink-0">
      {/* Header */}
      <div className="h-11 px-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">
            WebRTC Video Call
          </span>
        </div>
        <span
          className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
            remoteConnected
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
              : inCall
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {callStatus}
        </span>
      </div>

      {/* Video Streams */}
      <div className="p-3 grid grid-cols-2 gap-2.5 bg-slate-950/60">
        {/* Local Stream */}
        <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          {!inCall && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
              <User className="w-6 h-6 mb-1 opacity-50" />
              <span className="text-[10px]">You ({userName})</span>
            </div>
          )}
          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-[10px] text-slate-200">
            You
          </span>
        </div>

        {/* Remote Stream */}
        <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          {!remoteConnected && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
              <User className="w-6 h-6 mb-1 opacity-50" />
              <span className="text-[10px]">Partner Stream</span>
            </div>
          )}
          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-[10px] text-slate-200">
            Partner
          </span>
        </div>
      </div>

      {/* Call Controls */}
      <div className="px-3 py-2.5 border-t border-slate-800 bg-slate-900 flex items-center justify-center gap-2">
        {!inCall ? (
          <button
            onClick={startCall}
            disabled={disabled}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold shadow-md transition-all"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Start / Join Video Call</span>
          </button>
        ) : (
          <>
            <button
              onClick={toggleMic}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                micEnabled
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
              }`}
              title={micEnabled ? 'Mute microphone' : 'Unmute microphone'}
            >
              {micEnabled ? (
                <Mic className="w-4 h-4" />
              ) : (
                <MicOff className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={toggleCam}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                camEnabled
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
              }`}
              title={camEnabled ? 'Turn off camera' : 'Turn on camera'}
            >
              {camEnabled ? (
                <Video className="w-4 h-4" />
              ) : (
                <VideoOff className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={shareScreen}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition-colors"
              title="Share Screen"
            >
              <MonitorUp className="w-4 h-4" />
            </button>

            <button
              onClick={hangUp}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors"
              title="End Call"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>Leave</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
