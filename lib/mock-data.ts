import { Lead, Automation, KPIData, ChartData, FunnelData } from './types'

// Deterministic seeded random for consistent data
class SeededRandom {
  private seed: number
  
  constructor(seed: number) {
    this.seed = seed
  }
  
  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280
    return this.seed / 233280
  }
  
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min
  }
}

const rng = new SeededRandom(42)

const LEADS_DATA = [
  // Novo (14)
  { name: 'Marina Santos', company: 'Padaria Pão Dourado', value: 3500, stage: 'novo', score: 72, days: 0 },
  { name: 'Ricardo Ferreira', company: 'Clínica Dra. Beatriz', value: 8900, stage: 'novo', score: 85, days: 1 },
  { name: 'Juliana Costa', company: null, value: 2500, stage: 'novo', score: 58, days: 1 },
  { name: 'Fernando Lima', company: 'Auto Peças Veloz', value: 12000, stage: 'novo', score: 91, days: 2 },
  { name: 'Patricia Almeida', company: 'Salão Beleza Prime', value: 4200, stage: 'novo', score: 68, days: 2 },
  { name: 'Roberto Souza', company: null, value: 1800, stage: 'novo', score: 45, days: 3 },
  { name: 'Camila Rodrigues', company: 'Restaurante Villa Toscana', value: 6700, stage: 'novo', score: 79, days: 3 },
  { name: 'Marcelo Pereira', company: 'Academia Fit Club', value: 9500, stage: 'novo', score: 88, days: 4 },
  { name: 'Fernanda Martins', company: null, value: 3100, stage: 'novo', score: 61, days: 4 },
  { name: 'André Carvalho', company: 'Pet Shop Amigo Fiel', value: 5300, stage: 'novo', score: 74, days: 5 },
  { name: 'Mariana Rocha', company: 'Ótica Visão Clara', value: 7200, stage: 'novo', score: 82, days: 6 },
  { name: 'Paulo Ribeiro', company: null, value: 2900, stage: 'novo', score: 54, days: 7 },
  { name: 'Rafaela Gomes', company: 'Floricultura Jardim das Rosas', value: 4800, stage: 'novo', score: 70, days: 8 },
  { name: 'Lucas Barbosa', company: 'Pizzaria Bella Napoli', value: 11500, stage: 'novo', score: 93, days: 9 },
  
  // Qualificado (9)
  { name: 'Ana Silva', company: 'Escritório Advocacia Silva', value: 15000, stage: 'qualificado', score: 94, days: 3 },
  { name: 'Carlos Oliveira', company: 'Consultório Dr. Carlos', value: 13500, stage: 'qualificado', score: 89, days: 4 },
  { name: 'Beatriz Santos', company: 'Loja Moda Feminina', value: 8700, stage: 'qualificado', score: 86, days: 5 },
  { name: 'Thiago Alves', company: 'Mecânica Automax', value: 10200, stage: 'qualificado', score: 91, days: 6 },
  { name: 'Gabriela Souza', company: 'Papelaria Central', value: 5900, stage: 'qualificado', score: 83, days: 7 },
  { name: 'Daniel Costa', company: null, value: 4500, stage: 'qualificado', score: 78, days: 8 },
  { name: 'Isabella Lima', company: 'Clínica Fisioterapia Vida', value: 9800, stage: 'qualificado', score: 88, days: 9 },
  { name: 'Rodrigo Martins', company: 'Bar e Restaurante Point', value: 7300, stage: 'qualificado', score: 85, days: 10 },
  { name: 'Amanda Ferreira', company: null, value: 3800, stage: 'qualificado', score: 76, days: 11 },
  
  // Proposta (6)
  { name: 'Bruno Cardoso', company: 'Imobiliária Premium', value: 18500, stage: 'proposta', score: 95, days: 5 },
  { name: 'Carolina Dias', company: 'Escola Inglês Fluente', value: 12800, stage: 'proposta', score: 92, days: 6 },
  { name: 'Eduardo Santos', company: 'Distribuidora Alimentos', value: 22000, stage: 'proposta', score: 97, days: 7 },
  { name: 'Larissa Rocha', company: null, value: 6200, stage: 'proposta', score: 84, days: 8 },
  { name: 'Felipe Araújo', company: 'Contabilidade Exata', value: 14500, stage: 'proposta', score: 93, days: 9 },
  { name: 'Natalia Gomes', company: 'Studio Fotografia Arte', value: 8900, stage: 'proposta', score: 87, days: 10 },
  
  // Negociação (4)
  { name: 'Gustavo Mendes', company: 'Loja Móveis Casa Bela', value: 25000, stage: 'negociacao', score: 98, days: 8 },
  { name: 'Vanessa Ribeiro', company: 'Clínica Odontologia Sorriso', value: 19500, stage: 'negociacao', score: 96, days: 9 },
  { name: 'Rafael Pinto', company: null, value: 11200, stage: 'negociacao', score: 90, days: 10 },
  { name: 'Bruna Carvalho', company: 'Farmácia Saúde Total', value: 16800, stage: 'negociacao', score: 94, days: 11 },
  
  // Fechado (3)
  { name: 'Leonardo Silva', company: 'Construtora Horizonte', value: 32000, stage: 'fechado', score: 99, days: 15 },
  { name: 'Priscila Costa', company: 'Agência Marketing Digital', value: 28500, stage: 'fechado', score: 98, days: 20 },
  { name: 'Henrique Santos', company: 'Laboratório Análises Clínicas', value: 24000, stage: 'fechado', score: 97, days: 25 },
  
  // Perdido (2)
  { name: 'Aline Ferreira', company: null, value: 3200, stage: 'perdido', score: 42, days: 12 },
  { name: 'Vitor Almeida', company: 'Buffet Festas Alegria', value: 5800, stage: 'perdido', score: 56, days: 18 },
]

function seededDate(daysAgo: number, hourOffset: number): Date {
  const date = new Date('2026-12-04T12:00:00')
  date.setDate(date.getDate() - daysAgo)
  date.setHours(10 + (hourOffset % 10))
  date.setMinutes((hourOffset * 7) % 60)
  return date
}

function generatePhone(seed: number): string {
  const r = new SeededRandom(seed)
  return `(${10 + r.nextInt(0, 89)}) ${90000 + r.nextInt(0, 9999)}-${1000 + r.nextInt(0, 8999)}`
}

export function generateMockLeads(): Lead[] {
  const sources: Array<Lead['source']> = ['whatsapp', 'instagram', 'site']
  
  return LEADS_DATA.map((data, i) => {
    const r = new SeededRandom(1000 + i)
    const createdAt = seededDate(data.days, i)
    const source = sources[r.nextInt(0, 2)]
    const stage = data.stage as Lead['stage']
    
    const budgetStr = data.value <= 3000 ? 'R$ 1.500 - R$ 3.000' :
                      data.value <= 6000 ? 'R$ 3.000 - R$ 6.000' :
                      data.value <= 12000 ? 'R$ 6.000 - R$ 12.000' :
                      'R$ 12.000+'
    
    const urgency = data.score >= 90 ? 'Alta - precisa começar em 1-2 semanas' :
                    data.score >= 75 ? 'Média - até 1 mês' :
                    'Baixa - explorando opções'
    
    // Create distinct messages based on business type and lead
    const getMessages = () => {
      const companyName = data.company || 'meu negócio'
      
      // Distinct message patterns per business type
      if (companyName.includes('Padaria')) {
        return {
          first: `Bom dia! Tenho a ${companyName} e preciso automatizar o atendimento. Recebo muitos pedidos de pão e encomendas pelo WhatsApp.`,
          second: `Queria ter um sistema que responde automaticamente os clientes sobre horários, produtos disponíveis e preços. Meu orçamento é ${budgetStr}.`,
          need: 'Sistema de pedidos automatizado para padaria'
        }
      } else if (companyName.includes('Clínica') || companyName.includes('Consultório')) {
        return {
          first: `Olá! Sou da ${companyName} e estamos precisando automatizar os agendamentos via WhatsApp.`,
          second: `Recebemos muitas solicitações de consulta e hoje tudo é manual. Quero um bot que faz pré-agendamento e confirma as consultas. Orçamento: ${budgetStr}.`,
          need: 'Automação de agendamentos e confirmações via WhatsApp'
        }
      } else if (companyName.includes('Auto Peças')) {
        return {
          first: `Oi! Trabalho com ${companyName.toLowerCase()} e preciso de automação para atender melhor os clientes.`,
          second: `Muita gente pergunta sobre disponibilidade de peças, preços e prazos. Quero um chatbot que ajuda nisso. Posso investir ${budgetStr}.`,
          need: 'Chatbot para consulta de estoque e preços'
        }
      } else if (companyName.includes('Restaurante') || companyName.includes('Pizzaria')) {
        return {
          first: `Olá! Tenho o ${companyName} e quero melhorar o atendimento pelo WhatsApp.`,
          second: `Recebemos muitos pedidos de delivery e está complicado gerenciar tudo manual. Preciso automatizar o cardápio e os pedidos. ${budgetStr} de orçamento.`,
          need: 'Sistema de pedidos e delivery pelo WhatsApp'
        }
      } else if (companyName.includes('Salão')) {
        return {
          first: `Oi! Sou dona do ${companyName} e estou querendo automatizar os agendamentos.`,
          second: `Hoje marco tudo manual pelo WhatsApp mas está difícil controlar. Quero um bot para agendar horários e enviar lembretes. Orçamento: ${budgetStr}.`,
          need: 'Agendamentos automatizados para salão'
        }
      } else if (companyName.includes('Academia')) {
        return {
          first: `Bom dia! Administro a ${companyName} e preciso de automação para WhatsApp.`,
          second: `Quero automatizar informações sobre planos, agendar aulas experimentais e enviar lembretes de treino. Tenho ${budgetStr} disponível.`,
          need: 'Gestão de clientes e agendamentos automáticos'
        }
      } else if (companyName.includes('Pet Shop')) {
        return {
          first: `Olá! Tenho um ${companyName.toLowerCase()} e quero melhorar o atendimento digital.`,
          second: `Muitos clientes perguntam sobre banho e tosa, vacinas, produtos. Quero automatizar essas respostas iniciais. Meu orçamento é ${budgetStr}.`,
          need: 'Atendimento automatizado para pet shop'
        }
      } else if (companyName.includes('Ótica')) {
        return {
          first: `Oi! Trabalho na ${companyName} e queremos modernizar o atendimento.`,
          second: `Recebemos muitas perguntas sobre armações, lentes e exames. Quero um chatbot para responder isso. Posso investir ${budgetStr}.`,
          need: 'Chatbot para consultas de produtos e agendamentos'
        }
      } else if (companyName.includes('Floricultura')) {
        return {
          first: `Bom dia! Tenho a ${companyName} e preciso automatizar os pedidos de flores.`,
          second: `Quero um sistema que mostra o catálogo, recebe pedidos de buquês e arranjos pelo WhatsApp. ${budgetStr} é meu orçamento.`,
          need: 'Sistema de catálogo e pedidos automatizados'
        }
      } else if (companyName.includes('Escritório')) {
        return {
          first: `Olá! Sou do ${companyName} e queremos qualificar melhor os leads que chegam.`,
          second: `Recebemos muitas consultas jurídicas iniciais. Quero um bot que faz triagem e agenda consultoria. Orçamento de ${budgetStr}.`,
          need: 'Qualificação de leads e agendamento de consultorias'
        }
      } else if (companyName.includes('Loja')) {
        return {
          first: `Oi! Tenho a ${companyName} e quero vender mais pelo WhatsApp.`,
          second: `Preciso de um catálogo digital automatizado e sistema de pedidos. Os clientes querem ver produtos e comprar direto. ${budgetStr} disponível.`,
          need: 'Catálogo digital e sistema de vendas'
        }
      } else if (companyName.includes('Papelaria')) {
        return {
          first: `Olá! Administro a ${companyName} e preciso de automação.`,
          second: `Muitas escolas pedem orçamento de material escolar. Quero automatizar o envio de listas e preços. Posso investir ${budgetStr}.`,
          need: 'Sistema de orçamentos e pedidos automatizados'
        }
      } else if (companyName.includes('Mecânica')) {
        return {
          first: `Bom dia! Tenho a ${companyName} e quero melhorar o atendimento.`,
          second: `Recebo muitas perguntas sobre serviços, prazos e valores. Quero automatizar isso e agendar revisões. ${budgetStr} de orçamento.`,
          need: 'Automação de orçamentos e agendamento de serviços'
        }
      } else if (companyName.includes('Imobiliária')) {
        return {
          first: `Olá! Trabalho na ${companyName} e preciso qualificar leads de imóveis.`,
          second: `Recebemos muitas consultas sobre apartamentos e casas. Quero um bot que qualifica o cliente e agenda visitas. Orçamento: ${budgetStr}.`,
          need: 'Qualificação de leads e agendamento de visitas'
        }
      } else if (companyName.includes('Escola')) {
        return {
          first: `Oi! Administro a ${companyName} e queremos captar mais alunos.`,
          second: `Muitos interessados perguntam sobre cursos, horários e preços. Quero automatizar isso e agendar aulas teste. Tenho ${budgetStr}.`,
          need: 'Automação de captação de alunos'
        }
      } else if (companyName.includes('Distribuidora')) {
        return {
          first: `Bom dia! Sou da ${companyName} e precisamos de um sistema de pedidos.`,
          second: `Nossos clientes (restaurantes e mercados) pedem produtos pelo WhatsApp. Quero automatizar o catálogo e os pedidos. ${budgetStr} disponível.`,
          need: 'Sistema B2B de pedidos e catálogo'
        }
      } else if (companyName.includes('Contabilidade')) {
        return {
          first: `Olá! Trabalho na ${companyName} e queremos captar mais clientes.`,
          second: `Recebemos consultas sobre abertura de empresa, impostos, etc. Quero um bot para qualificar e agendar reunião. Orçamento: ${budgetStr}.`,
          need: 'Qualificação de leads e agendamento'
        }
      } else if (companyName.includes('Studio') || companyName.includes('Fotografia')) {
        return {
          first: `Oi! Tenho um ${companyName.toLowerCase()} e quero automatizar os agendamentos.`,
          second: `Muita gente pergunta sobre ensaios, preços e disponibilidade. Quero um bot para isso e marcar sessões. ${budgetStr} é meu budget.`,
          need: 'Agendamento de sessões e orçamentos'
        }
      } else if (companyName.includes('Móveis')) {
        return {
          first: `Olá! Trabalho na ${companyName} e queremos vender mais online.`,
          second: `Precisamos de um catálogo digital pelo WhatsApp para mostrar produtos e fazer orçamentos. Orçamento de ${budgetStr}.`,
          need: 'Catálogo digital e sistema de orçamentos'
        }
      } else if (companyName.includes('Odontologia') || companyName.includes('Sorriso')) {
        return {
          first: `Bom dia! Sou da ${companyName} e precisamos automatizar agendamentos.`,
          second: `Recebemos muitas solicitações de consulta e limpeza. Quero um sistema que agenda e envia lembretes. ${budgetStr} disponível.`,
          need: 'Agendamento e lembretes automatizados'
        }
      } else if (companyName.includes('Farmácia')) {
        return {
          first: `Oi! Administro a ${companyName} e quero melhorar o atendimento digital.`,
          second: `Muitos clientes perguntam sobre medicamentos, preços e delivery. Preciso automatizar essas consultas. Orçamento: ${budgetStr}.`,
          need: 'Consulta de produtos e pedidos de delivery'
        }
      } else if (companyName.includes('Construtora')) {
        return {
          first: `Olá! Sou da ${companyName} e precisamos qualificar melhor nossos leads.`,
          second: `Recebemos interessados em imóveis na planta. Quero um bot que coleta info e agenda reunião com corretor. ${budgetStr} de budget.`,
          need: 'Qualificação de leads imobiliários'
        }
      } else if (companyName.includes('Agência') || companyName.includes('Marketing')) {
        return {
          first: `Oi! Trabalho na ${companyName} e queremos captar clientes de forma automatizada.`,
          second: `Recebemos consultas sobre gestão de redes sociais, anúncios, etc. Quero um bot para qualificar. Orçamento de ${budgetStr}.`,
          need: 'Qualificação automática de leads B2B'
        }
      } else if (companyName.includes('Laboratório')) {
        return {
          first: `Bom dia! Sou do ${companyName} e queremos facilitar os agendamentos.`,
          second: `Muita gente liga para marcar exames. Quero automatizar pelo WhatsApp com bot que mostra horários e agenda. ${budgetStr} disponível.`,
          need: 'Agendamento de exames automatizado'
        }
      } else if (companyName.includes('Buffet')) {
        return {
          first: `Olá! Tenho o ${companyName} e preciso de automação.`,
          second: `Recebo pedidos de orçamento para festas. Quero um bot que coleta infos (data, número de pessoas) e gera orçamento. ${budgetStr} é meu budget.`,
          need: 'Sistema de orçamentos para eventos'
        }
      } else {
        return {
          first: `Olá! Estou procurando automação para WhatsApp para ${companyName}.`,
          second: `Preciso organizar melhor os contatos e automatizar respostas iniciais. Posso investir ${budgetStr} se a solução atender bem.`,
          need: 'Chatbot inteligente para qualificação de leads'
        }
      }
    }
    
    const msgData = getMessages()
    const firstMessage = msgData.first
    const secondMessage = msgData.second
    const needByCompany = msgData.need
    
    const messages = [
      {
        id: `msg-${i}-1`,
        text: firstMessage,
        sender: 'lead' as const,
        timestamp: new Date(createdAt.getTime() + 2000),
        read: true
      },
      {
        id: `msg-${i}-2`,
        text: 'Olá! Que bom que entrou em contato. Vamos te ajudar sim! Pode me contar um pouco mais sobre o volume de mensagens e o que você gostaria de automatizar?',
        sender: 'agent' as const,
        timestamp: new Date(createdAt.getTime() + 420000),
        read: true
      },
      {
        id: `msg-${i}-3`,
        text: secondMessage,
        sender: 'lead' as const,
        timestamp: new Date(createdAt.getTime() + 1200000),
        read: data.stage !== 'novo'
      }
    ]
    
    const scoreReasons = data.score >= 90
      ? ['Orçamento definido e compatível', 'Necessidade urgente identificada', 'Alta probabilidade de conversão']
      : data.score >= 75
      ? ['Orçamento compatível com solução', 'Demonstrou interesse claro', 'Engajamento ativo na conversa']
      : data.score >= 60
      ? ['Necessidade identificada', 'Orçamento a confirmar', 'Explorando opções no mercado']
      : ['Orçamento inicial baixo', 'Apenas pesquisando preços', 'Baixo engajamento']
    
    const activities = [
      {
        id: `act-${i}-1`,
        type: 'message' as const,
        description: 'Primeiro contato via WhatsApp',
        timestamp: createdAt,
      },
      {
        id: `act-${i}-2`,
        type: 'ai_action' as const,
        description: `IA analisou e deu score ${data.score}/100`,
        timestamp: new Date(createdAt.getTime() + 300000),
      }
    ]
    
    if (data.stage !== 'novo') {
      activities.push({
        id: `act-${i}-3`,
        type: 'ai_action' as const,
        description: `Movido para ${data.stage}`,
        timestamp: new Date(createdAt.getTime() + 1800000)
      })
    }
    
    return {
      id: `lead-${i}`,
      name: data.name,
      phone: generatePhone(1000 + i),
      company: data.company || undefined,
      value: data.value,
      stage,
      source,
      aiScore: data.score,
      aiScoreReasons: scoreReasons,
      aiSummary: {
        need: needByCompany,
        budget: budgetStr,
        urgency
      },
      messages,
      activities,
      createdAt,
      updatedAt: messages[messages.length - 1].timestamp
    }
  })
}

export function generateMockAutomations(): Automation[] {
  return [
    {
      id: 'auto-1',
      name: 'Follow-up Automático 24h',
      description: 'Envia mensagem automática para leads sem resposta há 24 horas',
      enabled: true,
      trigger: 'Lead sem resposta há 24h',
      action: 'Enviar mensagem de follow-up',
      runs: [
        {
          id: 'run-1',
          leadId: 'lead-2',
          leadName: 'Carlos Oliveira',
          timestamp: seededDate(0, 1),
          success: true
        },
        {
          id: 'run-2',
          leadId: 'lead-5',
          leadName: 'Juliana Costa',
          timestamp: seededDate(1, 2),
          success: true
        }
      ]
    },
    {
      id: 'auto-2',
      name: 'Qualificação Automática',
      description: 'Move leads com score acima de 80 para Qualificado e notifica vendedor',
      enabled: true,
      trigger: 'Score da IA > 80',
      action: 'Mover para Qualificado + Notificar vendedor',
      runs: [
        {
          id: 'run-3',
          leadId: 'lead-4',
          leadName: 'Ricardo Ferreira',
          timestamp: seededDate(0, 3),
          success: true
        },
        {
          id: 'run-4',
          leadId: 'lead-7',
          leadName: 'Patricia Almeida',
          timestamp: seededDate(2, 4),
          success: true
        },
        {
          id: 'run-5',
          leadId: 'lead-10',
          leadName: 'Marcelo Pereira',
          timestamp: seededDate(3, 5),
          success: true
        }
      ]
    },
    {
      id: 'auto-3',
      name: 'Alerta de Lead Frio',
      description: 'Notifica quando lead fica mais de 3 dias sem movimentação',
      enabled: false,
      trigger: 'Lead sem atividade há 3 dias',
      action: 'Enviar notificação para gerente',
      runs: []
    },
    {
      id: 'auto-4',
      name: 'Boas-vindas Novo Lead',
      description: 'Envia mensagem de boas-vindas imediatamente quando novo lead chega',
      enabled: true,
      trigger: 'Novo lead criado',
      action: 'Enviar mensagem de boas-vindas',
      runs: [
        {
          id: 'run-6',
          leadId: 'lead-0',
          leadName: 'Marina Santos',
          timestamp: seededDate(0, 6),
          success: true
        }
      ]
    }
  ]
}

export function generateMockKPIData(leads: Lead[]): KPIData {
  // Chart shows 3+5+2+7+4+6+8 = 35 leads over 7 days
  const newLeads = 35
  
  const closed = leads.filter(l => l.stage === 'fechado').length
  const total = leads.length
  
  return {
    newLeads,
    conversionRate: Math.round((closed / total) * 100),
    predictedRevenue: leads
      .filter(l => ['proposta', 'negociacao', 'qualificado'].includes(l.stage))
      .reduce((sum, l) => sum + l.value, 0),
    avgResponseTime: '1h 23min'
  }
}

export function generateMockChartData(): ChartData[] {
  const counts = [3, 5, 2, 7, 4, 6, 8] // Deterministic realistic pattern
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date('2026-12-04')
    date.setDate(date.getDate() - (6 - i))
    return {
      date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      leads: counts[i]
    }
  })
}

export function generateMockFunnelData(leads: Lead[]): FunnelData[] {
  const stages = [
    { key: 'novo', label: 'Novo' },
    { key: 'qualificado', label: 'Qualificado' },
    { key: 'proposta', label: 'Proposta' },
    { key: 'negociacao', label: 'Negociação' },
    { key: 'fechado', label: 'Fechado' },
    { key: 'perdido', label: 'Perdido' }
  ]
  
  return stages.map(stage => {
    const stageLeads = leads.filter(l => l.stage === stage.key)
    return {
      stage: stage.label,
      count: stageLeads.length,
      value: stageLeads.reduce((sum, l) => sum + l.value, 0)
    }
  })
}
