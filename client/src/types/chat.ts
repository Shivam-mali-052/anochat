export interface ChatPreferences {
  safeMode: boolean;
  adultMode: boolean;
  language: string;
  interests: string[];
  nickname?: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'system';
  createdAt: Date;
}

export interface ConnectionStatus {
  status: 'disconnected' | 'connecting' | 'connected' | 'queued';
  partnerId?: string;
  sessionId?: string;
  queueSize?: number;
}

export type ChatMode = 'text' | 'video' | 'hybrid';

export interface WebRTCSignal {
  type: 'offer' | 'answer' | 'ice-candidate';
  data: any;
  fromUserId: string;
}
