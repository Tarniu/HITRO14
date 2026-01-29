/**
 * WebSocket Gateway for Real-time Updates
 * Enables live updates for SOP Brain events
 */

import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';

// Event types for real-time updates
export enum RealtimeEventType {
  // Run events
  RUN_STARTED = 'run:started',
  RUN_COMPLETED = 'run:completed',
  STEP_STARTED = 'step:started',
  STEP_COMPLETED = 'step:completed',
  STEP_BLOCKED = 'step:blocked',
  BLOCKER_RESOLVED = 'blocker:resolved',
  
  // AI events
  SUGGESTION_CREATED = 'ai:suggestion:created',
  SUGGESTION_APPROVED = 'ai:suggestion:approved',
  SUGGESTION_REJECTED = 'ai:suggestion:rejected',
  
  // Capture events
  VOICE_NOTE_ADDED = 'capture:voice:added',
  PHOTO_ADDED = 'capture:photo:added',
  VIDEO_ADDED = 'capture:video:added',
  
  // Approval events
  APPROVAL_REQUESTED = 'approval:requested',
  APPROVAL_GRANTED = 'approval:granted',
  APPROVAL_REJECTED = 'approval:rejected',
  
  // System events
  SYSTEM_ALERT = 'system:alert',
  METRICS_UPDATE = 'metrics:update',
}

export interface RealtimePayload {
  type: RealtimeEventType;
  data: any;
  projectId?: string;
  runId?: string;
  userId?: string;
  timestamp: Date;
}

interface JoinRoomPayload {
  room: string;
  userId?: string;
}

interface LeaveRoomPayload {
  room: string;
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'],
    credentials: true,
  },
  namespace: '/sop-brain',
})
export class SOPBrainGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SOPBrainGateway.name);
  private connectedClients: Map<string, { userId?: string; rooms: Set<string> }> = new Map();

  afterInit() {
    this.logger.log('🔌 SOP Brain WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, { rooms: new Set() });
    
    // Send welcome message
    client.emit('connected', {
      message: 'Connected to SOP Brain real-time server',
      clientId: client.id,
      timestamp: new Date(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  /**
   * Join a room to receive updates for specific project/run/user
   */
  @SubscribeMessage('join')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinRoomPayload,
  ) {
    const { room, userId } = payload;
    
    client.join(room);
    
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      clientData.rooms.add(room);
      if (userId) {
        clientData.userId = userId;
      }
    }
    
    this.logger.log(`Client ${client.id} joined room: ${room}`);
    
    client.emit('joined', { room, timestamp: new Date() });
  }

  /**
   * Leave a room
   */
  @SubscribeMessage('leave')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: LeaveRoomPayload,
  ) {
    const { room } = payload;
    
    client.leave(room);
    
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      clientData.rooms.delete(room);
    }
    
    this.logger.log(`Client ${client.id} left room: ${room}`);
    
    client.emit('left', { room, timestamp: new Date() });
  }

  /**
   * Subscribe to all events for a project
   */
  @SubscribeMessage('subscribe:project')
  handleSubscribeProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { projectId: string },
  ) {
    const room = `project:${payload.projectId}`;
    client.join(room);
    
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      clientData.rooms.add(room);
    }
    
    this.logger.log(`Client ${client.id} subscribed to project: ${payload.projectId}`);
    client.emit('subscribed', { projectId: payload.projectId, room });
  }

  /**
   * Subscribe to all events for a run
   */
  @SubscribeMessage('subscribe:run')
  handleSubscribeRun(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { runId: string },
  ) {
    const room = `run:${payload.runId}`;
    client.join(room);
    
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      clientData.rooms.add(room);
    }
    
    this.logger.log(`Client ${client.id} subscribed to run: ${payload.runId}`);
    client.emit('subscribed', { runId: payload.runId, room });
  }

  /**
   * Subscribe to user-specific events (AI suggestions, approvals)
   */
  @SubscribeMessage('subscribe:user')
  handleSubscribeUser(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string },
  ) {
    const room = `user:${payload.userId}`;
    client.join(room);
    
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      clientData.rooms.add(room);
      clientData.userId = payload.userId;
    }
    
    this.logger.log(`Client ${client.id} subscribed to user: ${payload.userId}`);
    client.emit('subscribed', { userId: payload.userId, room });
  }

  // ============ Broadcast Methods (called from services) ============

  /**
   * Broadcast event to all connected clients
   */
  broadcastToAll(event: RealtimeEventType, data: any) {
    const payload: RealtimePayload = {
      type: event,
      data,
      timestamp: new Date(),
    };
    
    this.server.emit(event, payload);
    this.logger.debug(`Broadcast to all: ${event}`);
  }

  /**
   * Broadcast event to specific project room
   */
  broadcastToProject(projectId: string, event: RealtimeEventType, data: any) {
    const room = `project:${projectId}`;
    const payload: RealtimePayload = {
      type: event,
      data,
      projectId,
      timestamp: new Date(),
    };
    
    this.server.to(room).emit(event, payload);
    this.logger.debug(`Broadcast to project ${projectId}: ${event}`);
  }

  /**
   * Broadcast event to specific run room
   */
  broadcastToRun(runId: string, event: RealtimeEventType, data: any, projectId?: string) {
    const room = `run:${runId}`;
    const payload: RealtimePayload = {
      type: event,
      data,
      runId,
      projectId,
      timestamp: new Date(),
    };
    
    this.server.to(room).emit(event, payload);
    
    // Also broadcast to project room if projectId provided
    if (projectId) {
      this.server.to(`project:${projectId}`).emit(event, payload);
    }
    
    this.logger.debug(`Broadcast to run ${runId}: ${event}`);
  }

  /**
   * Broadcast event to specific user
   */
  broadcastToUser(userId: string, event: RealtimeEventType, data: any) {
    const room = `user:${userId}`;
    const payload: RealtimePayload = {
      type: event,
      data,
      userId,
      timestamp: new Date(),
    };
    
    this.server.to(room).emit(event, payload);
    this.logger.debug(`Broadcast to user ${userId}: ${event}`);
  }

  /**
   * Broadcast to multiple users
   */
  broadcastToUsers(userIds: string[], event: RealtimeEventType, data: any) {
    for (const userId of userIds) {
      this.broadcastToUser(userId, event, data);
    }
  }

  // ============ Convenience Methods ============

  /**
   * Notify about step completion
   */
  notifyStepCompleted(runId: string, projectId: string, stepData: any, assignedTo?: string[]) {
    this.broadcastToRun(runId, RealtimeEventType.STEP_COMPLETED, stepData, projectId);
    
    if (assignedTo) {
      this.broadcastToUsers(assignedTo, RealtimeEventType.STEP_COMPLETED, stepData);
    }
  }

  /**
   * Notify about new blocker
   */
  notifyBlockerCreated(runId: string, projectId: string, blockerData: any, pmIds: string[]) {
    this.broadcastToRun(runId, RealtimeEventType.STEP_BLOCKED, blockerData, projectId);
    this.broadcastToUsers(pmIds, RealtimeEventType.STEP_BLOCKED, blockerData);
  }

  /**
   * Notify about new AI suggestion
   */
  notifySuggestionCreated(suggestionData: any, targetUserIds: string[]) {
    this.broadcastToUsers(targetUserIds, RealtimeEventType.SUGGESTION_CREATED, suggestionData);
    
    if (suggestionData.projectId) {
      this.broadcastToProject(suggestionData.projectId, RealtimeEventType.SUGGESTION_CREATED, suggestionData);
    }
  }

  /**
   * Notify about approval request
   */
  notifyApprovalRequested(approvalData: any, approverIds: string[]) {
    this.broadcastToUsers(approverIds, RealtimeEventType.APPROVAL_REQUESTED, approvalData);
    
    if (approvalData.projectId) {
      this.broadcastToProject(approvalData.projectId, RealtimeEventType.APPROVAL_REQUESTED, approvalData);
    }
  }

  /**
   * Get connection stats
   */
  getStats() {
    const rooms = new Map<string, number>();
    
    for (const [, clientData] of this.connectedClients) {
      for (const room of clientData.rooms) {
        rooms.set(room, (rooms.get(room) || 0) + 1);
      }
    }
    
    return {
      connectedClients: this.connectedClients.size,
      rooms: Object.fromEntries(rooms),
    };
  }
}
