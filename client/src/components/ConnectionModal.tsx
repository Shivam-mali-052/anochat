import React from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ConnectionStatus } from '@/types/chat';

interface ConnectionModalProps {
  isOpen: boolean;
  connectionStatus: ConnectionStatus;
  onCancel: () => void;
}

export function ConnectionModal({ isOpen, connectionStatus, onCancel }: ConnectionModalProps) {
  if (!isOpen) return null;

  const getStatusInfo = () => {
    switch (connectionStatus.status) {
      case 'connecting':
        return {
          title: 'Finding a stranger...',
          message: 'Please wait while we connect you to someone new.',
          progress: 25
        };
      case 'queued':
        return {
          title: 'You\'re in the queue',
          message: 'Waiting for an available chat partner.',
          progress: 50
        };
      default:
        return {
          title: 'Connecting...',
          message: 'Please wait...',
          progress: 75
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center p-4">
      <Card className="max-w-sm w-full">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            <div className="mx-auto h-16 w-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4">
              <Search className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold mb-2">{statusInfo.title}</h3>
            <p className="text-slate-600 dark:text-slate-400">{statusInfo.message}</p>
          </div>
          
          {/* Progress Indicator */}
          <div className="mb-6">
            <Progress value={statusInfo.progress} className="w-full" />
          </div>
          
          {/* Queue Info */}
          {connectionStatus.queueSize !== undefined && connectionStatus.queueSize > 0 && (
            <div className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              {connectionStatus.queueSize === 1 ? '1 person' : `${connectionStatus.queueSize} people`} waiting in queue
            </div>
          )}
          
          {connectionStatus.queueSize === 0 && (
            <div className="text-sm text-green-600 dark:text-green-400 mb-6">
              You're first in queue! Looking for someone to match with...
            </div>
          )}
          
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
