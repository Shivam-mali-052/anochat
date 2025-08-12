import { useEffect, useRef, useState, useCallback } from 'react';
import { ChatMessage, ConnectionStatus, WebRTCSignal } from '@/types/chat';

interface UseSocketReturn {
  socket: WebSocket | null;
  connectionStatus: ConnectionStatus;
  messages: ChatMessage[];
  isTyping: boolean;
  sendMessage: (content: string) => void;
  sendTyping: (isTyping: boolean) => void;
  joinQueue: (chatMode: string, preferences: any) => void;
  leaveQueue: () => void;
  endChat: () => void;
  sendWebRTCSignal: (signal: Omit<WebRTCSignal, 'fromUserId'>) => void;
  onWebRTCSignal: (callback: (signal: WebRTCSignal) => void) => void;
}

export function useSocket(userId?: string): UseSocketReturn {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    status: 'disconnected'
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  const webrtcCallbackRef = useRef<((signal: WebRTCSignal) => void) | null>(null);

  const connect = useCallback(() => {
    if (!userId) return;

    // Use current page's protocol and host for WebSocket connection
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;
    
    console.log('Connecting to WebSocket:', wsUrl);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
      ws.send(JSON.stringify({
        type: 'authenticate',
        userId: userId
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'authenticated':
            setConnectionStatus({ status: 'disconnected' });
            break;
            
          case 'queue-joined':
            setConnectionStatus({
              status: 'queued',
              queueSize: data.queueSize
            });
            break;
            
          case 'match-found':
            setConnectionStatus({
              status: 'connected',
              partnerId: data.partnerId,
              sessionId: data.sessionId
            });
            setMessages([]); // Clear previous messages
            break;
            
          case 'message':
            setMessages(prev => [...prev, {
              ...data.message,
              createdAt: new Date(data.message.createdAt)
            }]);
            break;
            
          case 'typing':
            setIsTyping(data.isTyping);
            break;
            
          case 'chat-ended':
            setConnectionStatus({ status: 'disconnected' });
            setMessages(prev => [...prev, {
              id: Date.now().toString(),
              sessionId: '',
              senderId: 'system',
              content: data.reason || 'Chat ended',
              messageType: 'system',
              createdAt: new Date()
            }]);
            break;
            
          case 'webrtc-signal':
            if (webrtcCallbackRef.current) {
              webrtcCallbackRef.current({
                type: data.signalType,
                data: data.data,
                fromUserId: data.fromUserId
              });
            }
            break;
            
          case 'message-blocked':
            // Handle blocked message
            console.warn('Message blocked:', data.reason);
            break;
            
          case 'queue-update':
            // Update queue size if we're currently in queue
            if (connectionStatus.status === 'queued') {
              setConnectionStatus(prev => ({
                ...prev,
                queueSize: data.queueSize
              }));
            }
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setSocket(null);
      setConnectionStatus({ status: 'disconnected' });
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setSocket(ws);
  }, [userId]);

  useEffect(() => {
    if (userId) {
      connect();
    }

    return () => {
      if (socket) {
        socket.close();
      }
    };
  }, [userId, connect]);

  const sendMessage = useCallback((content: string) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'send-message',
        content: content
      }));
    }
  }, [socket]);

  const sendTyping = useCallback((isTyping: boolean) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'typing',
        isTyping: isTyping
      }));
    }
  }, [socket]);

  const joinQueue = useCallback((chatMode: string, preferences: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      setConnectionStatus({ status: 'connecting' });
      socket.send(JSON.stringify({
        type: 'join-queue',
        chatMode: chatMode,
        preferences: preferences
      }));
    }
  }, [socket]);

  const leaveQueue = useCallback(() => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'leave-queue'
      }));
    }
  }, [socket]);

  const endChat = useCallback(() => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'end-chat'
      }));
    }
  }, [socket]);

  const sendWebRTCSignal = useCallback((signal: Omit<WebRTCSignal, 'fromUserId'>) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'webrtc-signal',
        signalType: signal.type,
        data: signal.data
      }));
    }
  }, [socket]);

  const onWebRTCSignal = useCallback((callback: (signal: WebRTCSignal) => void) => {
    webrtcCallbackRef.current = callback;
  }, []);

  return {
    socket,
    connectionStatus,
    messages,
    isTyping,
    sendMessage,
    sendTyping,
    joinQueue,
    leaveQueue,
    endChat,
    sendWebRTCSignal,
    onWebRTCSignal
  };
}
