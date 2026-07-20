import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { Notification } from '../types/notification.types';

const WS_URL = 'http://localhost:8080/ws-sockjs';

let stompClient: Client | null = null;

// Global listeners to forward WebSocket event payloads without duplicate channel subscriptions
let notificationListeners: Array<(notif: Notification) => void> = [];
let chatMessageListeners: Array<(msg: any) => void> = [];
let typingListeners: Array<(event: any) => void> = [];
let statusListeners: Array<(event: any) => void> = [];

export const websocketService = {
  /**
   * Connect to the STOMP WebSocket broker.
   * Only one connection is established per app lifecycle.
   */
  connect(
    accessToken: string,
    onMessage?: (notification: Notification) => void,
    onConnect?: () => void,
    onDisconnect?: () => void
  ): void {
    // Register the main notification callback if provided
    if (onMessage && !notificationListeners.includes(onMessage)) {
      notificationListeners.push(onMessage);
    }

    // Prevent duplicate connections
    if (stompClient?.connected) {
      console.log('[WS] Already connected.');
      onConnect?.();
      return;
    }

    stompClient = new Client({
      // Use SockJS as the transport fallback
      webSocketFactory: () => new SockJS(WS_URL) as any,

      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },

      // Reconnect every 5 seconds on failure
      reconnectDelay: 5000,

      // Heartbeat: send every 10s, expect every 10s
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      debug: (msg) => {
        // Only log connection-level events in development
        if (import.meta.env.DEV && (msg.includes('CONNECTED') || msg.includes('DISCONNECT') || msg.includes('ERROR'))) {
          console.log('[WS Debug]', msg);
        }
      },

      onConnect: () => {
        console.log('[WS] ✅ Connected to notification broker');
        onConnect?.();

        // 1. Subscribe to user-specific notifications
        stompClient?.subscribe('/user/queue/notifications', (frame) => {
          try {
            const notification: Notification = JSON.parse(frame.body);
            notificationListeners.forEach(cb => cb(notification));
          } catch (err) {
            console.error('[WS] Failed to parse notification message:', err);
          }
        });

        // 2. Subscribe to user-specific chat messages
        stompClient?.subscribe('/user/queue/chat/messages', (frame) => {
          try {
            const msg = JSON.parse(frame.body);
            chatMessageListeners.forEach(cb => cb(msg));
          } catch (err) {
            console.error('[WS] Failed to parse chat message:', err);
          }
        });

        // 3. Subscribe to user-specific typing indicators
        stompClient?.subscribe('/user/queue/chat/typing', (frame) => {
          try {
            const event = JSON.parse(frame.body);
            typingListeners.forEach(cb => cb(event));
          } catch (err) {
            console.error('[WS] Failed to parse typing status:', err);
          }
        });

        // 4. Subscribe to user-specific read/status events
        stompClient?.subscribe('/user/queue/chat/status', (frame) => {
          try {
            const event = JSON.parse(frame.body);
            statusListeners.forEach(cb => cb(event));
          } catch (err) {
            console.error('[WS] Failed to parse chat status:', err);
          }
        });
      },

      onDisconnect: () => {
        console.log('[WS] ❌ Disconnected from notification broker');
        onDisconnect?.();
      },

      onStompError: (frame) => {
        console.error('[WS] STOMP Error:', frame.headers['message'], frame.body);
      },

      onWebSocketError: (event) => {
        console.error('[WS] WebSocket Error:', event);
      },
    });

    stompClient.activate();
  },

  /**
   * Disconnect from the WebSocket broker.
   */
  disconnect(): void {
    if (stompClient) {
      stompClient.deactivate();
      stompClient = null;
      console.log('[WS] Deactivated and cleaned up.');
    }
  },

  /**
   * Check if currently connected.
   */
  isConnected(): boolean {
    return stompClient?.connected ?? false;
  },

  /**
   * Add a chat messages listener.
   * Returns an unsubscribe function.
   */
  addChatListener(callback: (msg: any) => void): () => void {
    chatMessageListeners.push(callback);
    return () => {
      chatMessageListeners = chatMessageListeners.filter(cb => cb !== callback);
    };
  },

  /**
   * Add a typing indicator listener.
   * Returns an unsubscribe function.
   */
  addTypingListener(callback: (event: any) => void): () => void {
    typingListeners.push(callback);
    return () => {
      typingListeners = typingListeners.filter(cb => cb !== callback);
    };
  },

  /**
   * Add a read status listener.
   * Returns an unsubscribe function.
   */
  addStatusListener(callback: (event: any) => void): () => void {
    statusListeners.push(callback);
    return () => {
      statusListeners = statusListeners.filter(cb => cb !== callback);
    };
  },

  /**
   * Publish a message to a destination.
   */
  send(destination: string, body: any): void {
    if (stompClient?.connected) {
      stompClient.publish({
        destination,
        body: JSON.stringify(body),
      });
    } else {
      console.warn('[WS] Cannot send message, WebSocket not connected. Destination:', destination);
    }
  },
};
