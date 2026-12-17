export type UserRole = 'admin' | 'super_admin';

export type LeadStage =
  | 'Lead Baru'
  | 'Dihubungi'
  | 'Proposal'
  | 'Negosiasi'
  | 'Won'
  | 'Lost';

export type LeadSource =
  | 'Instagram'
  | 'Website'
  | 'Referral'
  | 'WhatsApp'
  | 'Event/Pameran';

export type LostReason = 'Harga' | 'Kompetitor' | 'Tidak Respon' | 'Timing';

export type ActivityType = 'Telepon' | 'WhatsApp' | 'Meeting' | 'Email' | 'Catatan';

export interface CRMUser {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: UserRole;
  title: string;
  monthlyTarget: number;
  active: boolean;
}

export interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  industry: string;
  source: LeadSource;
  stage: LeadStage;
  value: number;
  probability: number;
  picId: string;
  picName: string;
  nextFollowUp: string;
  createdAt: string;
  closedAt?: string;
  lostReason?: LostReason;
  notes: string;
}

export interface CRMActivity {
  id: string;
  leadId: string;
  companyName: string;
  type: ActivityType;
  summary: string;
  date: string;
  createdById: string;
  createdByName: string;
  outcome: string;
}

export interface KopSuratConfig {
  logoBase64: string | null;
  companyName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  npwp: string;
  signCity: string;
  signTitle: string;
  signName: string;
}

export interface TargetConfig {
  monthlyRevenueTarget: number;
  targetWinRate: number;
  monthlyLeadTarget: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  detail: string;
}

export interface AIParsedDraft {
  intent: 'new_lead' | 'new_activity';
  confidenceNote: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  industry: string;
  value: number;
  source: LeadSource;
  stage: LeadStage;
  activityType: ActivityType;
  summary: string;
  nextFollowUp: string;
}

export type WorkspaceTab =
  | 'beranda'
  | 'pipeline'
  | 'pelanggan'
  | 'analitik'
  | 'kop'
  | 'admin';
