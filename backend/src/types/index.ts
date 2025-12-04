export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: Role;
  content: string;
}

export interface Ticket {
  id: string;
  subject: string;
  status: string;
  createdAt: string;
}

export interface DataStats {
  tables: Array<{ name: string; rowCount: number }>; 
  sample?: Record<string, unknown>[];
}
