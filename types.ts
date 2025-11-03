export enum LeadStatus {
  New = 'New',
  Contacted = 'Contacted',
  Qualified = 'Qualified',
  Lost = 'Lost',
}

export interface Engagement {
  date: string;
  type: 'Email Sent' | 'Call Logged' | 'Meeting Booked' | 'Note Added';
  notes: string;
}

export type EmailTone = 'Friendly' | 'Formal' | 'Direct';

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  linkedinUrl: string;
  notes?: string;
  role?: string;
  companySize?: string;
  location?: string;
  industry?: string;
  score: number;
  status: LeadStatus;
  createdAt: string;
  rationale?: string;
  engagementHistory?: Engagement[];
  sources?: {
    uri: string;
    title: string;
  }[];
}

export interface NewLeadData extends Omit<Lead, 'id' | 'score' | 'status' | 'createdAt' | 'rationale' | 'engagementHistory' | 'sources'> {}

export type RuleField = 'role' | 'companySize' | 'industry' | 'location' | 'name' | 'company';
export type RuleCondition = 'contains' | 'not_contains' | 'equals' | 'not_equals';

export interface ScoringRule {
  id: string;
  field: RuleField;
  condition: RuleCondition;
  value: string;
  points: number;
}
