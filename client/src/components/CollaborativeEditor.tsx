'use client';

import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Code2, Copy, Check, Wifi } from 'lucide-react';
import toast from 'react-hot-toast';
import { CodeSyncPayload } from '@/types';

interface CollaborativeEditorProps {
  sessionId: string;
  initialCode: string;
  initialLanguage: string;
  userName: string;
  clientTabId: string;
  disabled?: boolean;
  incomingSync: CodeSyncPayload | null;
  onBroadcastCode: (code: string, language: string) => void;
}

const LANGUAGES = [
  { value: 'java', label: 'Java 21' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python 3' },
  { value: 'cpp', label: 'C++' },
];

export default function CollaborativeEditor({
  initialCode,
  initialLanguage,
  userName,
  clientTabId,
  disabled = false,
  incomingSync,
  onBroadcastCode,
}: CollaborativeEditorProps) {
  const [code, setCode] = useState<string>(initialCode);
  const [language, setLanguage] = useState<string>(initialLanguage || 'java');
  const [lastEditor, setLastEditor] = useState<string>(userName);
  const [copied, setCopied] = useState(false);

  const throttleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestPayloadRef = useRef<{ code: string; language: string }>({
    code: initialCode,
    language: initialLanguage || 'java',
  });

  // Sync initial snapshot when loaded
  useEffect(() => {
    setCode(initialCode);
    setLanguage(initialLanguage || 'java');
    latestPayloadRef.current = {
      code: initialCode,
      language: initialLanguage || 'java',
    };
  }, [initialCode, initialLanguage]);

  // Apply remote WebSocket updates (last-write-wins, ignore own tab echoes)
  useEffect(() => {
    if (!incomingSync) return;
    if (incomingSync.updatedById && incomingSync.updatedById === clientTabId) {
      return;
    }

    setCode(incomingSync.code);
    if (incomingSync.language) {
      setLanguage(incomingSync.language);
    }
    if (incomingSync.updatedBy) {
      setLastEditor(incomingSync.updatedBy);
    }
  }, [incomingSync, clientTabId]);

  const scheduleBroadcast = (nextCode: string, nextLang: string) => {
    latestPayloadRef.current = { code: nextCode, language: nextLang };
    if (throttleTimerRef.current) return;

    throttleTimerRef.current = setTimeout(() => {
      throttleTimerRef.current = null;
      onBroadcastCode(
        latestPayloadRef.current.code,
        latestPayloadRef.current.language
      );
    }, 150);
  };

  const handleCodeChange = (value: string | undefined) => {
    const updated = value ?? '';
    setCode(updated);
    setLastEditor(userName);
    scheduleBroadcast(updated, language);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLang = e.target.value;
    setLanguage(nextLang);
    setLastEditor(userName);
    onBroadcastCode(code, nextLang);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Editor Toolbar */}
      <div className="h-12 px-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/25">
            <Code2 className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-200 hidden sm:inline">
            Shared Code Editor
          </span>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Wifi className="w-3 h-3" />
            STOMP Sync
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 hidden md:inline truncate max-w-[160px]">
            Last edit: <strong className="text-slate-200">{lastEditor}</strong>
          </span>

          <select
            value={language}
            onChange={handleLanguageChange}
            disabled={disabled}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-indigo-500"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition-colors"
            title="Copy shared code"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor Canvas */}
      <div className="flex-1 min-h-[320px]">
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={handleCodeChange}
          options={{
            readOnly: disabled,
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: 'JetBrains Mono, Fira Code, monospace',
            smoothScrolling: true,
            automaticLayout: true,
            padding: { top: 14, bottom: 14 },
            tabSize: 4,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  );
}
