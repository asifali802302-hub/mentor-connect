import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { WS_BASE_URL } from './api';

export function createStompClient(
  onConnect: (client: Client) => void,
  onDisconnect?: () => void,
  onError?: (err: string) => void
): Client {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('mc_token') : '';

  const client = new Client({
    webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws`),
    connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    reconnectDelay: 3000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      onConnect(client);
    },
    onWebSocketClose: () => {
      if (onDisconnect) onDisconnect();
    },
    onStompError: (frame) => {
      if (onError) onError(frame.headers['message'] || 'WebSocket STOMP error');
    },
  });

  return client;
}
