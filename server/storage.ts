import { type User, type InsertUser, type ChatSession, type InsertChatSession, type Message, type InsertMessage, type Report, type InsertReport } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserBySessionId(sessionId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserActivity(id: string, isActive: boolean): Promise<void>;
  getActiveUsers(): Promise<User[]>;
  
  // Chat session management
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  endChatSession(id: string): Promise<void>;
  getUserActiveChatSession(userId: string): Promise<ChatSession | undefined>;
  
  // Message management
  createMessage(message: InsertMessage): Promise<Message>;
  getSessionMessages(sessionId: string): Promise<Message[]>;
  
  // Reports
  createReport(report: InsertReport): Promise<Report>;
  
  // Queue management
  addToQueue(userId: string, chatMode: string, preferences: any): Promise<void>;
  removeFromQueue(userId: string): Promise<void>;
  findMatch(userId: string, chatMode: string, preferences: any): Promise<string | null>;
  getQueueSize(): Promise<number>;
}

interface QueueEntry {
  userId: string;
  chatMode: string;
  preferences: any;
  timestamp: number;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatSessions: Map<string, ChatSession>;
  private messages: Map<string, Message[]>;
  private reports: Map<string, Report>;
  private queue: QueueEntry[];

  constructor() {
    this.users = new Map();
    this.chatSessions = new Map();
    this.messages = new Map();
    this.reports = new Map();
    this.queue = [];
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserBySessionId(sessionId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.sessionId === sessionId);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      sessionId: insertUser.sessionId,
      nickname: insertUser.nickname || null,
      isActive: true,
      preferences: insertUser.preferences ? {
        safeMode: insertUser.preferences.safeMode,
        adultMode: insertUser.preferences.adultMode,
        language: insertUser.preferences.language,
        interests: [...insertUser.preferences.interests]
      } : null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserActivity(id: string, isActive: boolean): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.isActive = isActive;
      this.users.set(id, user);
    }
  }

  async getActiveUsers(): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.isActive);
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = {
      ...insertSession,
      id,
      status: 'active',
      createdAt: new Date(),
      endedAt: null,
    };
    this.chatSessions.set(id, session);
    this.messages.set(id, []);
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async endChatSession(id: string): Promise<void> {
    const session = this.chatSessions.get(id);
    if (session) {
      session.status = 'ended';
      session.endedAt = new Date();
      this.chatSessions.set(id, session);
    }
  }

  async getUserActiveChatSession(userId: string): Promise<ChatSession | undefined> {
    return Array.from(this.chatSessions.values()).find(
      session => 
        (session.user1Id === userId || session.user2Id === userId) && 
        session.status === 'active'
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      id,
      sessionId: insertMessage.sessionId,
      senderId: insertMessage.senderId,
      content: insertMessage.content,
      messageType: insertMessage.messageType || 'text',
      createdAt: new Date(),
    };
    
    const sessionMessages = this.messages.get(insertMessage.sessionId) || [];
    sessionMessages.push(message);
    this.messages.set(insertMessage.sessionId, sessionMessages);
    
    return message;
  }

  async getSessionMessages(sessionId: string): Promise<Message[]> {
    return this.messages.get(sessionId) || [];
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = randomUUID();
    const report: Report = {
      id,
      reporterId: insertReport.reporterId,
      reportedUserId: insertReport.reportedUserId,
      sessionId: insertReport.sessionId || null,
      reason: insertReport.reason,
      details: insertReport.details || null,
      createdAt: new Date(),
    };
    this.reports.set(id, report);
    return report;
  }

  async addToQueue(userId: string, chatMode: string, preferences: any): Promise<void> {
    // Remove user if already in queue
    await this.removeFromQueue(userId);
    
    this.queue.push({
      userId,
      chatMode,
      preferences,
      timestamp: Date.now(),
    });
  }

  async removeFromQueue(userId: string): Promise<void> {
    this.queue = this.queue.filter(entry => entry.userId !== userId);
  }

  async findMatch(userId: string, chatMode: string, preferences: any): Promise<string | null> {
    const userEntry = this.queue.find(entry => entry.userId === userId);
    if (!userEntry) return null;

    // Find compatible match
    for (const entry of this.queue) {
      if (entry.userId === userId) continue;
      
      // Check chat mode compatibility
      if (entry.chatMode !== chatMode) continue;
      
      // Check language compatibility
      if (preferences.language !== 'any' && entry.preferences.language !== 'any') {
        if (preferences.language !== entry.preferences.language) continue;
      }
      
      // Check safety mode compatibility
      if (preferences.safeMode !== entry.preferences.safeMode) continue;
      
      // Check age restrictions
      if (preferences.adultMode !== entry.preferences.adultMode) continue;
      
      // Check for common interests (optional matching)
      const userInterests = preferences.interests || [];
      const entryInterests = entry.preferences.interests || [];
      const hasCommonInterests = userInterests.length === 0 || 
        entryInterests.length === 0 ||
        userInterests.some((interest: string) => 
          entryInterests.includes(interest)
        );
      
      if (hasCommonInterests) {
        // Remove both users from queue
        await this.removeFromQueue(userId);
        await this.removeFromQueue(entry.userId);
        return entry.userId;
      }
    }
    
    return null;
  }

  async getQueueSize(): Promise<number> {
    return this.queue.length;
  }
}

export const storage = new MemStorage();
