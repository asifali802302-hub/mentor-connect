'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { ChatMessage } from '@/types';

interface ChatPanelProps {
  messages: ChatMessage[];
  currentUserId: string;
  disabled?: boolean;
  onSendMessage: (text: string) => void;
}

export default function ChatPanel({
  messages,
  currentUserId,
  disabled = false,
  onSendMessage,
}: ChatPanelProps) {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSendMessage(text.trim());
    setText('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="h-11 px-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/90">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-200">
            Live Session Chat
          </span>
        </div>
        <span className="text-[11px] text-slate-500">
          {messages.length} messages
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500 px-4">
            <MessageSquare className="w-6 h-6 mb-2 opacity-30" />
            <p>No messages yet. Say hello to start collaborating!</p>
          </div>
        ) : (
          messages.map((m, idx) => {
            const isOwn = m.senderId === currentUserId;
            return (
              <div
                key={m.id || `${idx}-${m.createdAt}`}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-0.5 px-1">
                  <span className="text-[11px] font-semibold text-slate-300">
                    {isOwn ? 'You' : m.senderName}
                  </span>
                  {m.senderRole && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                        m.senderRole === 'MENTOR'
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                          : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                      }`}
                    >
                      {m.senderRole}
                    </span>
                  )}
                </div>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed break-words ${
                    isOwn
                      ? 'bg-indigo-600 text-white rounded-tr-sm'
                      : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-sm'
                  }`}
                >
                  {m.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 border-t border-slate-800 bg-slate-900/90 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          placeholder={
            disabled ? 'Session ended' : 'Type a message to your partner...'
          }
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!text.trim() || disabled}
          className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
