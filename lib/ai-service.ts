import { Message } from './types'

export interface LeadAnalysisRequest {
  name: string
  messages: Array<{ text: string; sender: string }>
  company?: string
}

export interface LeadAnalysisResponse {
  score: number
  reasons: string[]
  summary: {
    need: string
    budget: string
    urgency: string
  }
}

export async function analyzeLeadWithAI(
  name: string,
  messages: Message[],
  company?: string
): Promise<LeadAnalysisResponse> {
  const request: LeadAnalysisRequest = {
    name,
    messages: messages.map(m => ({ text: m.text, sender: m.sender })),
    company
  }

  try {
    const response = await fetch('http://localhost:8000/analyze-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(5000)
    })

    if (!response.ok) {
      throw new Error(`AI service returned ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.warn('AI service unavailable, using fallback:', error)
    return fallbackAnalysis(request)
  }
}

function fallbackAnalysis(req: LeadAnalysisRequest): LeadAnalysisResponse {
  let score = 50
  const reasons: string[] = []

  const fullText = req.messages
    .filter(m => m.sender === 'lead')
    .map(m => m.text.toLowerCase())
    .join(' ')

  const budgetKeywords = ['orçamento', 'investir', 'pagar', 'custo', 'preço', 'valor', 'r$']
  const urgencyKeywords = ['urgente', 'rápido', 'hoje', 'amanhã', 'semana', 'prazo']
  const needKeywords = ['preciso', 'quero', 'gostaria', 'interesse', 'necessito', 'automação', 'bot', 'sistema']
  const negativeKeywords = ['caro', 'pensando', 'talvez', 'depois', 'orçamento baixo']

  if (budgetKeywords.some(kw => fullText.includes(kw))) {
    score += 15
    reasons.push('Mencionou orçamento ou investimento')
  }

  if (urgencyKeywords.some(kw => fullText.includes(kw))) {
    score += 20
    reasons.push('Demonstrou urgência no atendimento')
  }

  if (needKeywords.some(kw => fullText.includes(kw))) {
    score += 10
    reasons.push('Necessidade clara identificada')
  }

  if (req.company) {
    score += 15
    reasons.push('Possui empresa estabelecida')
  }

  if (negativeKeywords.some(kw => fullText.includes(kw))) {
    score -= 20
    reasons.push('Possíveis objeções identificadas')
  }

  if (req.messages.length >= 3) {
    score += 10
    reasons.push('Engajamento ativo na conversa')
  }

  score = Math.max(0, Math.min(100, score))

  let need = 'Sistema de automação para WhatsApp'
  if (fullText.includes('chatbot') || fullText.includes('bot')) {
    need = 'Chatbot inteligente para atendimento'
  } else if (fullText.includes('agendamento') || fullText.includes('agendar')) {
    need = 'Sistema de agendamento automatizado'
  } else if (fullText.includes('crm') || fullText.includes('gestão')) {
    need = 'CRM integrado com WhatsApp'
  }

  const budgetMatch = fullText.match(/r\$\s*(\d+\.?\d*)/)
  let budget = 'A confirmar'
  if (budgetMatch) {
    budget = `R$ ${budgetMatch[1]}`
  } else if (budgetKeywords.some(kw => fullText.includes(kw))) {
    budget = 'R$ 5.000 - R$ 10.000'
  }

  let urgency = 'Média - explorando opções'
  if (['urgente', 'rápido', 'hoje', 'amanhã'].some(kw => fullText.includes(kw))) {
    urgency = 'Alta - precisa em 2 semanas'
  } else if (fullText.includes('prazo') || fullText.includes('semana')) {
    urgency = 'Média - até 1 mês'
  }

  if (reasons.length === 0) {
    reasons.push('Lead inicial - aguardando mais informações')
  }

  return {
    score,
    reasons,
    summary: { need, budget, urgency }
  }
}
