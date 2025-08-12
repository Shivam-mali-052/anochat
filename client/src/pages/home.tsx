import React, { useState, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { PreferencesModal } from '@/components/PreferencesModal';
import { CaptchaVerification } from '@/components/CaptchaVerification';
import { ChatInterface } from '@/components/ChatInterface';
import { ConnectionModal } from '@/components/ConnectionModal';
import { ReportModal } from '@/components/ReportModal';
import DiagnosticsPanel from '@/components/DiagnosticsPanel';
import { useSocket } from '@/hooks/useSocket';
import { useWebRTC } from '@/hooks/useWebRTC';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { ChatMode, ChatPreferences } from '@/types/chat';

type AppScreen = 'welcome' | 'preferences' | 'captcha' | 'chat';

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [selectedChatMode, setSelectedChatMode] = useState<ChatMode>('text');
  const [userId, setUserId] = useState<string>('');
  const [showPreferences, setShowPreferences] = useState(false);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [preferences, setPreferences] = useState<ChatPreferences>({
    safeMode: true,
    adultMode: false,
    language: 'any',
    interests: [],
    nickname: ''
  });

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Initialize socket connection
  const {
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
  } = useSocket(userId);

  // Initialize WebRTC for video chat
  const {
    localStream,
    remoteStream,
    isVideoEnabled,
    isAudioEnabled,
    toggleVideo,
    toggleAudio,
    startCall,
    endCall,
    connectionState
  } = useWebRTC(sendWebRTCSignal, onWebRTCSignal);

  // Set video streams to video elements
  React.useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  React.useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Handle connection status changes
  React.useEffect(() => {
    if (connectionStatus.status === 'connecting' || connectionStatus.status === 'queued') {
      setShowConnectionModal(true);
    } else if (connectionStatus.status === 'connected') {
      setShowConnectionModal(false);
      setCurrentScreen('chat');
      
      // Start video call if in video mode
      if (selectedChatMode === 'video' || selectedChatMode === 'hybrid') {
        startCall();
      }
    }
  }, [connectionStatus.status, selectedChatMode, startCall]);

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await apiRequest('POST', '/api/users', {
        sessionId,
        nickname: preferences.nickname,
        preferences
      });
      return response.json();
    },
    onSuccess: (user) => {
      setUserId(user.id);
      setCurrentScreen('chat');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create user session. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Report user mutation
  const reportUserMutation = useMutation({
    mutationFn: async ({ reason, details }: { reason: string; details: string }) => {
      if (!connectionStatus.partnerId || !connectionStatus.sessionId) {
        throw new Error('No active chat session');
      }

      const response = await apiRequest('POST', '/api/reports', {
        reporterId: userId,
        reportedUserId: connectionStatus.partnerId,
        sessionId: connectionStatus.sessionId,
        reason,
        details
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Report submitted",
        description: "Thank you for helping keep our community safe.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSelectMode = (mode: ChatMode) => {
    setSelectedChatMode(mode);
    setShowPreferences(true);
  };

  const handleSavePreferences = (newPreferences: ChatPreferences) => {
    setPreferences(newPreferences);
    setShowPreferences(false);
    setCurrentScreen('captcha');
  };

  const handleCaptchaVerified = () => {
    // Create user session first, then navigate to chat
    const sessionId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    createUserMutation.mutate(sessionId);
  };

  const handleStartChat = useCallback(() => {
    if (userId && socket) {
      joinQueue(selectedChatMode, preferences);
    }
  }, [userId, socket, selectedChatMode, preferences, joinQueue]);

  const handleEndChat = () => {
    endChat();
    endCall();
    setCurrentScreen('welcome');
  };

  const handleNextPartner = () => {
    endChat();
    endCall();
    // Immediately start looking for a new partner
    setTimeout(() => {
      handleStartChat();
    }, 500);
  };

  const handleReport = () => {
    setShowReportModal(true);
  };

  const handleSubmitReport = (reason: string, details: string) => {
    reportUserMutation.mutate({ reason, details });
  };

  const handleBlock = () => {
    // Block functionality would be implemented here
    toast({
      title: "User blocked",
      description: "You won't be matched with this user again.",
    });
    handleNextPartner();
  };

  const handleCancelConnection = () => {
    leaveQueue();
    setShowConnectionModal(false);
    setCurrentScreen('welcome');
  };

  // Start chat when user is created and we're in chat screen
  React.useEffect(() => {
    if (userId && currentScreen === 'chat' && connectionStatus.status === 'disconnected') {
      handleStartChat();
    }
  }, [userId, currentScreen, connectionStatus.status, handleStartChat]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {currentScreen === 'welcome' && (
        <WelcomeScreen
          onSelectMode={handleSelectMode}
          onShowSettings={() => setShowPreferences(true)}
        />
      )}

      {currentScreen === 'captcha' && (
        <CaptchaVerification onVerified={handleCaptchaVerified} />
      )}

      {currentScreen === 'chat' && (
        <ChatInterface
          chatMode={selectedChatMode}
          connectionStatus={connectionStatus}
          messages={messages}
          isTyping={isTyping}
          onSendMessage={sendMessage}
          onSendTyping={sendTyping}
          onEndChat={handleEndChat}
          onNextPartner={handleNextPartner}
          onReport={handleReport}
          onBlock={handleBlock}
          onOpenSettings={() => setShowPreferences(true)}
          localVideoRef={localVideoRef}
          remoteVideoRef={remoteVideoRef}
          isVideoEnabled={isVideoEnabled}
          isAudioEnabled={isAudioEnabled}
          onToggleVideo={toggleVideo}
          onToggleAudio={toggleAudio}
          connectionQuality="HD"
        />
      )}

      <PreferencesModal
        isOpen={showPreferences}
        onClose={() => setShowPreferences(false)}
        onSave={handleSavePreferences}
        initialPreferences={preferences}
      />

      <ConnectionModal
        isOpen={showConnectionModal}
        connectionStatus={connectionStatus}
        onCancel={handleCancelConnection}
      />

      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSubmit={handleSubmitReport}
      />

      {/* Diagnostics Panel - only show in development */}
      {process.env.NODE_ENV === 'development' && currentScreen === 'chat' && (
        <DiagnosticsPanel 
          connectionStatus={connectionStatus}
          socket={socket}
        />
      )}
    </div>
  );
}
