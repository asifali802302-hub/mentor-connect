import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'MentorConnect | 1-on-1 Live Mentorship & Code Collaboration',
  description:
    'Real-time 1-on-1 mentor-student platform with WebRTC video, shared Monaco code editor, and Spring Boot WebSocket STOMP.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid #334155',
                fontSize: '13px',
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
