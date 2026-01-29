/**
 * CHAT TYPES
 * Chat messages for order communication
 */

export type ChatMessageType = "USER" | "SYSTEM";

export interface ChatAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  type: ChatMessageType;
  senderUserId?: string;
  senderRole: "CLIENT" | "TALENT" | "ADMIN" | "SYSTEM";
  authorName: string;
  content: string;
  createdAt: string;
  attachments?: ChatAttachment[];
  relatedTaskId?: string;
}

export interface ChatReadState {
  orderId: string;
  userId: string;
  lastReadAt: string;
  lastReadMessageId?: string;
}
