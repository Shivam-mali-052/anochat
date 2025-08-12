import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  Settings, 
  X, 
  Send, 
  Smile, 
  Flag, 
  Ban, 
  SkipForward,
  Moon,
  Sun,
  Video,
  Mic,
  MicOff,
  VideoOff,
  Maximize
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useTheme } from './ThemeProvider';
import { ChatMessage, ConnectionStatus, ChatMode } from '@/types/chat';

interface ChatInterfaceProps {
  chatMode: ChatMode;
  connectionStatus: ConnectionStatus;
  messages: ChatMessage[];
  isTyping: boolean;
  onSendMessage: (content: string) => void;
  onSendTyping: (isTyping: boolean) => void;
  onEndChat: () => void;
  onNextPartner: () => void;
  onReport: () => void;
  onBlock: () => void;
  onOpenSettings: () => void;
  localVideoRef?: React.RefObject<HTMLVideoElement>;
  remoteVideoRef?: React.RefObject<HTMLVideoElement>;
  isVideoEnabled?: boolean;
  isAudioEnabled?: boolean;
  onToggleVideo?: () => void;
  onToggleAudio?: () => void;
  connectionQuality?: string;
}

export function ChatInterface({
  chatMode,
  connectionStatus,
  messages,
  isTyping,
  onSendMessage,
  onSendTyping,
  onEndChat,
  onNextPartner,
  onReport,
  onBlock,
  onOpenSettings,
  localVideoRef,
  remoteVideoRef,
  isVideoEnabled = true,
  isAudioEnabled = true,
  onToggleVideo,
  onToggleAudio,
  connectionQuality = 'HD'
}: ChatInterfaceProps) {
  const [messageInput, setMessageInput] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const { isDarkMode, toggleDarkMode } = useTheme();

  const isVideoMode = chatMode === 'video' || chatMode === 'hybrid';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      onSendMessage(messageInput.trim());
      setMessageInput('');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    
    // Handle typing indicator
    onSendTyping(true);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      onSendTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getStatusDisplay = () => {
    switch (connectionStatus.status) {
      case 'connected':
        return { text: 'Connected to stranger', color: 'bg-green-500' };
      case 'connecting':
        return { text: 'Connecting...', color: 'bg-yellow-500' };
      case 'queued':
        return { text: 'In queue...', color: 'bg-blue-500' };
      default:
        return { text: 'Disconnected', color: 'bg-red-500' };
    }
  };

  const status = getStatusDisplay();

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) { // Less than 1 minute
      return 'just now';
    } else if (diff < 3600000) { // Less than 1 hour
      return `${Math.floor(diff / 60000)} min ago`;
    } else {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Chat Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <MessageCircle className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="font-semibold">AnonChat</h1>
              <div className="flex items-center space-x-2">
                <div className={`h-2 w-2 ${status.color} rounded-full ${status.color === 'bg-green-500' ? 'animate-pulse' : ''}`}></div>
                <span className="text-xs text-slate-600 dark:text-slate-400">{status.text}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={toggleDarkMode}>
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={onOpenSettings}>
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onEndChat} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Video Container */}
      {isVideoMode && (
        <div className="relative bg-black" style={{ height: '40vh' }}>
          {/* Remote Video */}
          <video 
            ref={remoteVideoRef}
            className="w-full h-full object-cover"
            autoPlay
            playsInline
          />
          
          {/* Local Video */}
          <video 
            ref={localVideoRef}
            className="absolute top-4 right-4 w-32 h-24 bg-slate-800 rounded-lg border-2 border-white object-cover"
            autoPlay
            muted
            playsInline
          />
          
          {/* Video Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
            <Button
              size="sm"
              variant="secondary"
              className="h-12 w-12 rounded-full bg-slate-800/80 hover:bg-slate-700/80 text-white"
              onClick={onToggleAudio}
            >
              {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="h-12 w-12 rounded-full bg-slate-800/80 hover:bg-slate-700/80 text-white"
              onClick={onToggleVideo}
            >
              {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="h-12 w-12 rounded-full bg-slate-800/80 hover:bg-slate-700/80 text-white"
              onClick={toggleFullscreen}
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>

          {/* Connection Quality */}
          <div className="absolute top-4 left-4 flex items-center space-x-2 bg-black/50 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm">
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
            <span>{connectionQuality}</span>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div key={`${message.id}-${index}`}>
              {message.messageType === 'system' ? (
                <div className="text-center">
                  <span className="inline-block bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-sm px-4 py-2 rounded-full">
                    {message.content}
                  </span>
                </div>
              ) : message.senderId === connectionStatus.partnerId ? (
                // Stranger Message
                <div className="flex space-x-3">
                  <div className="h-8 w-8 bg-slate-300 dark:bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sm text-slate-600 dark:text-slate-400">👤</span>
                  </div>
                  <div className="flex-1">
                    <Card className="bg-white dark:bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-slate-200 dark:border-slate-700">
                      <p>{message.content}</p>
                    </Card>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 ml-2">
                      Stranger • {formatTime(message.createdAt)}
                    </div>
                  </div>
                </div>
              ) : (
                // Your Message
                <div className="flex justify-end space-x-3">
                  <div className="flex-1 max-w-xs sm:max-w-md">
                    <Card className="bg-primary text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
                      <p>{message.content}</p>
                    </Card>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 mr-2 text-right">
                      You • {formatTime(message.createdAt)}
                    </div>
                  </div>
                  <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sm text-white">👤</span>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex space-x-3">
              <div className="h-8 w-8 bg-slate-300 dark:bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm text-slate-600 dark:text-slate-400">👤</span>
              </div>
              <Card className="bg-white dark:bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex space-x-1">
                  <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </Card>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Area */}
        <div className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 p-4">
          <div className="flex items-end space-x-3">
            <div className="flex-1">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="pr-20 py-3 bg-slate-100 dark:bg-slate-700 border-0 rounded-2xl resize-none"
                  disabled={connectionStatus.status !== 'connected'}
                />
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Smile className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0 text-primary"
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || connectionStatus.status !== 'connected'}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={onReport}
                className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Flag className="h-4 w-4 mr-1" />
                Report
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onBlock}
                className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Ban className="h-4 w-4 mr-1" />
                Block
              </Button>
            </div>
            <Button
              onClick={onNextPartner}
              className="bg-secondary hover:bg-secondary/90"
              disabled={connectionStatus.status !== 'connected'}
            >
              <SkipForward className="h-4 w-4 mr-1" />
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
