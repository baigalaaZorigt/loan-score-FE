export type Role = 'admin' | 'super_user'

export interface User {
  id: string
  email: string
  fullname: string
  role: Role
  last_login: string
}

export interface Client {
  id: string
  national_id: string
  fullname: string
  income: number | null
  phone: string | null
  created_by: string
  created_at: string
}

export type LoanStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export interface LoanApplication {
  id: string
  client_id: string
  user_id: string
  requested_amount: number
  status: LoanStatus
  created_at: string
  updated_at: string
}

export type Decision = 'approved' | 'rejected' | 'manual_review'

export interface ScoreResult {
  decision: Decision
  credit_score: number
  score_range: { min: number; max: number }
  probabilities: {
    approved: number
    rejected: number
    manual_review: number
  }
  model_name: string
  model_version: string
  score_history_id: string
}

export interface ScoreHistory {
  id: string
  application_id: string
  model_version: string
  score: number
  decision: Decision
  created_by: string
  created_at: string
}

export interface Notification {
  id: string
  application_id: string | null
  channel: string
  recipient: string
  subject: string | null
  message_body: string
  status: string
  sent_at: string | null
}

export interface AuditLog {
  id: string
  user_id: string
  action: string
  entity_type: string
  entity_id: string | null
  created_at: string
}

export interface PredictRequest {
  application_id: string
  monthly_income: number
  employment_years: number
  requested_amount: number
  employment_type: string
}
