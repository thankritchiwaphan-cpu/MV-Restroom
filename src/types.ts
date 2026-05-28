/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Banner {
  id: string;
  title: string;
  description: string;
  buttonText: string;
  actionType: 'evaluate' | 'report' | 'external';
  imageUrl: string;
  active: boolean;
  startDate?: string;
  endDate?: string;
  displayOrder: number;
}

export interface EvaluationQuestion {
  id: string;
  text: string;
  category: string;
  type: 'rating' | 'select' | 'text';
  options?: string[];
  required: boolean;
  active: boolean;
  displayOrder: number;
}

export interface Evaluation {
  id: string;
  date: string;
  time: string;
  timestamp: number;
  status: 'student' | 'staff' | 'visitor';
  grade?: string;
  building: string;
  floor: string;
  toiletType: 'male' | 'female' | 'teacher';
  ratings: Record<string, number>;
  issues: string[];
  comment: string;
  photoUrl?: string;
  urgentLocation?: string;
}

export interface UrgentIssue {
  id: string;
  building: string;
  floor: string;
  toiletType: 'male' | 'female' | 'teacher';
  specificLocation?: string;
  problems: string[];
  photoUrl?: string;
  status: 'pending' | 'solving' | 'solved';
  date: string;
  time: string;
  timestamp: number;
  evaluator: string;
  ratingsAvg?: number;
}

export interface TelegramSettings {
  botToken: string;
  chatId: string;
  enabled: boolean;
}

export interface GoogleSheetsSettings {
  connected: boolean;
  spreadsheetId?: string;
  lastSyncedAt?: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  active: boolean;
  date: string;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  details: string;
  timestamp: number;
  date: string;
  time: string;
}

export interface ServerStatus {
  onlineUsers: number;
  status: 'online' | 'maintenance' | 'offline';
  speedMs: number;
  dbUsageBytes: number;
  cpuUsage: number;
  memoryUsage: number;
}
