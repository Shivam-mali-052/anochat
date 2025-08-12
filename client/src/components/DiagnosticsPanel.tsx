import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DiagnosticsPanelProps {
  connectionStatus: any;
  socket: WebSocket | null;
}

export default function DiagnosticsPanel({ connectionStatus, socket }: DiagnosticsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="fixed bottom-4 right-4 text-xs"
        onClick={() => setIsOpen(true)}
      >
        Debug Info
      </Button>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'queued': return 'bg-yellow-500';
      case 'disconnected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="fixed bottom-4 right-4 w-80 max-h-96 overflow-auto z-50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Connection Diagnostics</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>×</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        <div>
          <div className="font-medium mb-1">WebSocket Status</div>
          <Badge className={getStatusColor(connectionStatus.status)}>
            {connectionStatus.status}
          </Badge>
        </div>
        
        <div>
          <div className="font-medium mb-1">Socket Ready State</div>
          <div>{socket ? socket.readyState : 'null'}</div>
          <div className="text-slate-500">
            {socket?.readyState === WebSocket.OPEN && 'OPEN'}
            {socket?.readyState === WebSocket.CONNECTING && 'CONNECTING'}
            {socket?.readyState === WebSocket.CLOSING && 'CLOSING'}
            {socket?.readyState === WebSocket.CLOSED && 'CLOSED'}
          </div>
        </div>

        <div>
          <div className="font-medium mb-1">Current URL</div>
          <div className="break-all text-slate-600 dark:text-slate-400">
            {window.location.href}
          </div>
        </div>

        <div>
          <div className="font-medium mb-1">WebSocket URL</div>
          <div className="break-all text-slate-600 dark:text-slate-400">
            {socket?.url || 'Not connected'}
          </div>
        </div>

        {connectionStatus.queueSize !== undefined && (
          <div>
            <div className="font-medium mb-1">Queue Size</div>
            <div>{connectionStatus.queueSize}</div>
          </div>
        )}

        <div>
          <div className="font-medium mb-1">Environment</div>
          <div className="text-slate-600 dark:text-slate-400">
            Protocol: {window.location.protocol}<br/>
            Host: {window.location.host}<br/>
            Port: {window.location.port || 'default'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}