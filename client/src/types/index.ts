export type Role = 'MENTOR' | 'STUDENT';
export type SessionStatus = 'WAITING' | 'ACTIVE' | 'ENDED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  specialty?: string;
}

export interface Session {
  id: string;
  sessionCode: string;
  title: string;
  mentorId?: string;
  mentorName?: string;
  studentId?: string;
  studentName?: string;
  status: SessionStatus;
  language: string;
  createdAt: string;
  endedAt?: string;
}

export interface ChatMessage {
  id?: string;
  sessionId: string;
  senderId: string;
  senderName: string;
  senderRole?: string;
  message: string;
  createdAt?: string;
}

export interface CodeSyncPayload {
  sessionId: string;
  code: string;
  language: string;
  updatedBy: string;
  updatedById?: string;
  timestamp: number;
}

export interface SignalMessage {
  sessionId: string;
  type: 'offer' | 'answer' | 'ice-candidate' | 'call-join' | 'call-leave';
  senderId: string;
  senderName: string;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export interface SessionDetailResponse {
  session: Session;
  codeSnapshot: CodeSyncPayload;
  messages: ChatMessage[];
}
