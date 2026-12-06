'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { sessionAPI } from '@/services/api';
import { Role, Session } from '@/types';
import toast from 'react-hot-toast';
import {
  Code2,
  Video,
  MessageSquare,
  Plus,
  LogIn,
  LogOut,
  Users,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Terminal,
} from 'lucide-react';

export default function HomePage() {
  const { user, loading, login, register, logout } = useAuth();
  const router = useRouter();

  // Auth form state
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('STUDENT');
  const [specialty, setSpecialty] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLang, setNewLang] = useState('java');
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);

  const fetchSessions = async () => {
    try {
      setLoadingSessions(true);
      const res = await sessionAPI.list();
      setSessions(res.data);
    } catch {
      toast.error('Failed to load sessions');
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSessions();
    }
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    if (isRegister) {
      await register(name, email, password, role, specialty);
    } else {
      await login(email, password);
    }
    setAuthSubmitting(false);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      setCreating(true);
      const res = await sessionAPI.create(newTitle.trim(), newLang);
      toast.success(`Session ${res.data.sessionCode} created!`);
      router.push(`/session/${res.data.id}`);
    } catch {
      toast.error('Could not create session');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      setJoining(true);
      const res = await sessionAPI.join({ sessionCode: joinCode.trim() });
      toast.success(`Joined "${res.data.title}"`);
      router.push(`/session/${res.data.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Invalid session code';
      toast.error(msg);
    } finally {
      setJoining(false);
    }
  };

  const handleEnterRoom = async (session: Session) => {
    try {
      if (session.status !== 'ENDED') {
        await sessionAPI.join({ sessionId: session.id });
      }
      router.push(`/session/${session.id}`);
    } catch {
      router.push(`/session/${session.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400">Initializing MentorConnect...</p>
        </div>
      </div>
    );
  }

  // ==================== AUTH VIEW ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center relative z-10">
          {/* Left Hero */}
          <div className="space-y-5 px-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Java Spring Boot + Next.js + WebRTC</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              1-on-1 Live Mentorship &amp; Code Collaboration
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Pair-program with your mentor or student inside a unified real-time workspace powered by WebSockets (STOMP), Monaco Editor, and Peer-to-Peer WebRTC video.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                <Code2 className="w-5 h-5 text-indigo-400 mb-1.5" />
                <div className="text-xs font-semibold text-slate-200">Monaco Editor</div>
                <div className="text-[11px] text-slate-400">Real-time STOMP sync</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                <Video className="w-5 h-5 text-emerald-400 mb-1.5" />
                <div className="text-xs font-semibold text-slate-200">WebRTC Video</div>
                <div className="text-[11px] text-slate-400">HD video &amp; screen share</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                <MessageSquare className="w-5 h-5 text-cyan-400 mb-1.5" />
                <div className="text-xs font-semibold text-slate-200">Live Chat</div>
                <div className="text-[11px] text-slate-400">Saved in PostgreSQL/JPA</div>
              </div>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="bg-slate-900/95 border border-slate-800 rounded-3xl p-7 shadow-2xl">
            <div className="grid grid-cols-2 p-1 bg-slate-800/80 rounded-xl mb-5 border border-slate-700/60">
              <button
                type="button"
                onClick={() => setIsRegister(false)}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  !isRegister
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setIsRegister(true)}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  isRegister
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {isRegister && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Md Asif Ali"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@mentorconnect.dev"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {isRegister && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Account Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="STUDENT">Student (Learner)</option>
                      <option value="MENTOR">Mentor (Instructor)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Specialty (Optional)
                    </label>
                    <input
                      type="text"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="e.g. Spring Boot & DSA"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition-all"
              >
                {authSubmitting
                  ? 'Please wait...'
                  : isRegister
                  ? 'Register & Enter Workspace'
                  : 'Sign In'}
              </button>
            </form>

            {/* Quick Demo Logins */}
            <div className="mt-5 pt-4 border-t border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center mb-2.5">
                Instant Demo Accounts
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => login('mentor@mentorconnect.dev', 'password123')}
                  className="py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 text-xs font-semibold transition-colors"
                >
                  Login as Mentor
                </button>
                <button
                  type="button"
                  onClick={() => login('student@mentorconnect.dev', 'password123')}
                  className="py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/25 text-xs font-semibold transition-colors"
                >
                  Login as Student
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== DASHBOARD VIEW ====================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/75 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-600/25">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-base text-white tracking-tight">
              MentorConnect
            </span>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              1-on-1 Live Mentorship Workspace
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-slate-200">{user.name}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                user.role === 'MENTOR'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
              }`}
            >
              {user.role}
            </span>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Action Cards: Create vs Join */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Create Private Session */}
          <form
            onSubmit={handleCreateSession}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/25">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Create Private Session
                </h2>
                <p className="text-xs text-slate-400">
                  Launch a dedicated room with shared editor, chat, and WebRTC video.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Spring Boot System Design"
                className="sm:col-span-2 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <select
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="java">Java 21</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python 3</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{creating ? 'Creating Room...' : 'Start New 1-on-1 Session'}</span>
            </button>
          </form>

          {/* Join Session via Code */}
          <form
            onSubmit={handleJoinByCode}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                <LogIn className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Join via Invite Code
                </h2>
                <p className="text-xs text-slate-400">
                  Enter a session code (try <code className="text-emerald-400 font-mono">JAVA-101</code>) to join live.
                </p>
              </div>
            </div>

            <input
              type="text"
              required
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter Session Code (e.g. JAVA-101 or MC-4821)"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-mono tracking-wider text-slate-100 focus:outline-none focus:border-emerald-500 uppercase"
            />

            <button
              type="submit"
              disabled={joining}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>{joining ? 'Joining...' : 'Join Live Session'}</span>
            </button>
          </form>
        </div>

        {/* Sessions List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Available &amp; Recent Sessions
              </h3>
            </div>
            <button
              onClick={fetchSessions}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              Refresh List
            </button>
          </div>

          {loadingSessions ? (
            <div className="py-12 text-center text-xs text-slate-500">
              Loading mentorship sessions...
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-500">
              No sessions found. Create a new 1-on-1 session above!
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all shadow-lg"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 border border-slate-700 font-mono text-[11px] font-bold text-indigo-300">
                        {session.sessionCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          session.status === 'ACTIVE'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : session.status === 'WAITING'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-white line-clamp-1">
                      {session.title}
                    </h4>

                    <div className="space-y-1 text-xs text-slate-400">
                      <div className="flex items-center justify-between">
                        <span>Mentor:</span>
                        <span className="text-slate-200 font-medium">
                          {session.mentorName || 'Waiting for Mentor'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Student:</span>
                        <span className="text-slate-200 font-medium">
                          {session.studentName || 'Waiting for Student'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Language:</span>
                        <span className="uppercase font-mono text-[11px] text-indigo-300">
                          {session.language}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleEnterRoom(session)}
                    className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      session.status === 'ENDED'
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {session.status === 'ENDED' ? (
                      <>
                        <Clock className="w-3.5 h-3.5" />
                        <span>View Replay / History</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Collaboration Room</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
