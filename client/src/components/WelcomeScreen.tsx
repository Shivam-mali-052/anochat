import React from 'react';
import { MessageCircle, Video, MessageSquareText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChatMode } from '@/types/chat';

interface WelcomeScreenProps {
  onSelectMode: (mode: ChatMode) => void;
  onShowSettings: () => void;
}

export function WelcomeScreen({ onSelectMode, onShowSettings }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Logo and Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mb-6">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">AnonChat</h1>
          <p className="text-slate-600 dark:text-slate-400">Connect anonymously with strangers worldwide</p>
        </div>

        {/* Chat Mode Selection */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-center mb-4">Choose your chat mode</h2>
          
          <Card 
            className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors group"
            onClick={() => onSelectMode('text')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                  <MessageSquareText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Text Chat</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Message with strangers anonymously</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors group"
            onClick={() => onSelectMode('video')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                  <Video className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Video Chat</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Face-to-face conversations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors group"
            onClick={() => onSelectMode('hybrid')}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
                  <MessageCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Text + Video</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Combined messaging and video</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Settings Preview */}
        <div className="space-y-4">
          <Button 
            variant="ghost" 
            className="w-full text-slate-600 dark:text-slate-400 hover:text-primary"
            onClick={onShowSettings}
          >
            <span className="mr-2">⚙️</span>
            Preferences & Safety Settings
          </Button>
          
          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            By using AnonChat, you agree to our community guidelines. 
            <br />Be respectful and stay safe!
          </div>
        </div>
      </div>
    </div>
  );
}
