import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertMessageSchema, insertReportSchema } from "@shared/schema";
import { z } from "zod";

interface WebSocketClient extends WebSocket {
  userId?: string;
  sessionId?: string;
}

interface SignalingMessage {
  signalType: 'offer' | 'answer' | 'ice-candidate';
  data: any;
  targetUserId?: string;
}

const connectedClients = new Map<string, WebSocketClient>();
const inappropriateWords = ['spam', 'inappropriate', 'badword']; // Basic content filter

function filterContent(content: string): boolean {
  const lowercaseContent = content.toLowerCase();
  return inappropriateWords.some(word => lowercaseContent.includes(word));
}

export async function registerRoutes(app: Express): Promise<Server> {
  // REST API routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.post("/api/reports", async (req, res) => {
    try {
      const reportData = insertReportSchema.parse(req.body);
      const report = await storage.createReport(reportData);
      res.json({ success: true, reportId: report.id });
    } catch (error) {
      res.status(400).json({ message: "Invalid report data" });
    }
  });

  app.get("/api/queue-size", async (req, res) => {
    const size = await storage.getQueueSize();
    res.json({ queueSize: size });
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocketClient) => {
    console.log('New WebSocket connection');

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'authenticate':
            await handleAuthenticate(ws, message);
            break;
          case 'join-queue':
            await handleJoinQueue(ws, message);
            break;
          case 'leave-queue':
            await handleLeaveQueue(ws, message);
            break;
          case 'send-message':
            await handleSendMessage(ws, message);
            break;
          case 'typing':
            await handleTyping(ws, message);
            break;
          case 'end-chat':
            await handleEndChat(ws, message);
            break;
          case 'webrtc-signal':
            await handleWebRTCSignal(ws, message);
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.on('close', async () => {
      if (ws.userId) {
        await handleDisconnect(ws.userId);
        connectedClients.delete(ws.userId);
      }
    });
  });

  async function handleAuthenticate(ws: WebSocketClient, message: any) {
    const { userId } = message;
    ws.userId = userId;
    connectedClients.set(userId, ws);
    
    await storage.updateUserActivity(userId, true);
    
    ws.send(JSON.stringify({
      type: 'authenticated',
      userId: userId
    }));
  }

  async function handleJoinQueue(ws: WebSocketClient, message: any) {
    if (!ws.userId) return;
    
    const { chatMode, preferences } = message;
    
    await storage.addToQueue(ws.userId, chatMode, preferences);
    
    // Try to find a match immediately
    const matchUserId = await storage.findMatch(ws.userId, chatMode, preferences);
    
    if (matchUserId) {
      // Create chat session
      const chatSession = await storage.createChatSession({
        user1Id: ws.userId,
        user2Id: matchUserId,
        chatMode: chatMode
      });
      
      // Notify both users
      const matchClient = connectedClients.get(matchUserId);
      
      ws.sessionId = chatSession.id;
      if (matchClient) {
        matchClient.sessionId = chatSession.id;
      }
      
      ws.send(JSON.stringify({
        type: 'match-found',
        sessionId: chatSession.id,
        partnerId: matchUserId
      }));
      
      if (matchClient && matchClient.readyState === WebSocket.OPEN) {
        matchClient.send(JSON.stringify({
          type: 'match-found',
          sessionId: chatSession.id,
          partnerId: ws.userId
        }));
      }
      
      // Send system message
      const systemMessage = await storage.createMessage({
        sessionId: chatSession.id,
        senderId: 'system',
        content: "You're now chatting with a stranger. Say hello!",
        messageType: 'system'
      });
      
      const messagePayload = {
        type: 'message',
        message: systemMessage
      };
      
      ws.send(JSON.stringify(messagePayload));
      if (matchClient && matchClient.readyState === WebSocket.OPEN) {
        matchClient.send(JSON.stringify(messagePayload));
      }
    } else {
      // No match found, user added to queue
      const queueSize = await storage.getQueueSize();
      ws.send(JSON.stringify({
        type: 'queue-joined',
        queueSize: queueSize
      }));
      
      // Notify all other users in queue about updated queue size
      Array.from(connectedClients.entries()).forEach(([clientUserId, client]) => {
        if (clientUserId !== ws.userId && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({
            type: 'queue-update',
            queueSize: queueSize
          }));
        }
      });
    }
  }

  async function handleLeaveQueue(ws: WebSocketClient, message: any) {
    if (!ws.userId) return;
    
    await storage.removeFromQueue(ws.userId);
    
    ws.send(JSON.stringify({
      type: 'queue-left'
    }));
  }

  async function handleSendMessage(ws: WebSocketClient, message: any) {
    if (!ws.userId || !ws.sessionId) return;
    
    const { content } = message;
    
    // Basic content filtering
    if (filterContent(content)) {
      ws.send(JSON.stringify({
        type: 'message-blocked',
        reason: 'Inappropriate content detected'
      }));
      return;
    }
    
    const chatMessage = await storage.createMessage({
      sessionId: ws.sessionId,
      senderId: ws.userId,
      content: content,
      messageType: 'text'
    });
    
    // Find partner and send message
    const session = await storage.getChatSession(ws.sessionId);
    if (session) {
      const partnerId = session.user1Id === ws.userId ? session.user2Id : session.user1Id;
      const partnerClient = connectedClients.get(partnerId);
      
      const messagePayload = {
        type: 'message',
        message: chatMessage
      };
      
      // Send to sender (confirmation)
      ws.send(JSON.stringify(messagePayload));
      
      // Send to partner
      if (partnerClient && partnerClient.readyState === WebSocket.OPEN) {
        partnerClient.send(JSON.stringify(messagePayload));
      }
    }
  }

  async function handleTyping(ws: WebSocketClient, message: any) {
    if (!ws.userId || !ws.sessionId) return;
    
    const { isTyping } = message;
    
    const session = await storage.getChatSession(ws.sessionId);
    if (session) {
      const partnerId = session.user1Id === ws.userId ? session.user2Id : session.user1Id;
      const partnerClient = connectedClients.get(partnerId);
      
      if (partnerClient && partnerClient.readyState === WebSocket.OPEN) {
        partnerClient.send(JSON.stringify({
          type: 'typing',
          isTyping: isTyping
        }));
      }
    }
  }

  async function handleEndChat(ws: WebSocketClient, message: any) {
    if (!ws.userId || !ws.sessionId) return;
    
    await storage.endChatSession(ws.sessionId);
    
    const session = await storage.getChatSession(ws.sessionId);
    if (session) {
      const partnerId = session.user1Id === ws.userId ? session.user2Id : session.user1Id;
      const partnerClient = connectedClients.get(partnerId);
      
      // Notify partner
      if (partnerClient && partnerClient.readyState === WebSocket.OPEN) {
        partnerClient.send(JSON.stringify({
          type: 'chat-ended',
          reason: 'Partner disconnected'
        }));
        partnerClient.sessionId = undefined;
      }
    }
    
    ws.sessionId = undefined;
    ws.send(JSON.stringify({
      type: 'chat-ended',
      reason: 'You ended the chat'
    }));
  }

  async function handleWebRTCSignal(ws: WebSocketClient, message: any) {
    if (!ws.userId || !ws.sessionId) return;
    
    const session = await storage.getChatSession(ws.sessionId);
    if (session) {
      const partnerId = session.user1Id === ws.userId ? session.user2Id : session.user1Id;
      const partnerClient = connectedClients.get(partnerId);
      
      if (partnerClient && partnerClient.readyState === WebSocket.OPEN) {
        partnerClient.send(JSON.stringify({
          type: 'webrtc-signal',
          signalType: message.signalType,
          data: message.data,
          fromUserId: ws.userId
        }));
      }
    }
  }

  async function handleDisconnect(userId: string) {
    await storage.updateUserActivity(userId, false);
    await storage.removeFromQueue(userId);
    
    // End active chat session
    const activeSession = await storage.getUserActiveChatSession(userId);
    if (activeSession) {
      await storage.endChatSession(activeSession.id);
      
      // Notify partner
      const partnerId = activeSession.user1Id === userId ? activeSession.user2Id : activeSession.user1Id;
      const partnerClient = connectedClients.get(partnerId);
      
      if (partnerClient && partnerClient.readyState === WebSocket.OPEN) {
        partnerClient.send(JSON.stringify({
          type: 'chat-ended',
          reason: 'Partner disconnected'
        }));
        partnerClient.sessionId = undefined;
      }
    }
  }

  return httpServer;
}
