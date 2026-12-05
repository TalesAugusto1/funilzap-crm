export type LeadStage = 'novo' | 'qualificado' | 'proposta' | 'negociacao' | 'fechado' | 'perdido'
export type LeadSource = 'whatsapp' | 'instagram' | 'site'

export interface Lead {
  id: string
  name: string
  phone: string
  company?: string
  value: number
  stage: LeadStage
  source: LeadSource
  aiScore: number
  aiScoreReasons: string[]
  aiSummary: {
    need: string
    budget: string
    urgency: string
  }
  messages: Message[]
  activities: Activity[]
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  id: string
  text: string
  sender: 'lead' | 'agent' | 'ai'
  timestamp: Date
  read: boolean
}

export interface Activity {
  id: string
  type: 'stage_change' | 'message' | 'ai_action' | 'note'
  description: string
  timestamp: Date
  user?: string
}

export interface Automation {
  id: string
  name: string
  description: string
  enabled: boolean
  trigger: string
  action: string
  runs: AutomationRun[]
}

export interface AutomationRun {
  id: string
  leadId: string
  leadName: string
  timestamp: Date
  success: boolean
}

export interface KPIData {
  newLeads: number
  conversionRate: number
  predictedRevenue: number
  avgResponseTime: string
}

export interface ChartData {
  date: string
  leads: number
}

export interface FunnelData {
  stage: string
  count: number
  value: number
}
