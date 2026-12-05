"use client"

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors, DragOverEvent, closestCenter } from '@dnd-kit/core'
import { Lead, LeadStage } from '@/lib/types'
import { generateMockLeads } from '@/lib/mock-data'
import { LeadCard } from '@/components/lead-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar } from '@/components/ui/avatar'
import { motion, AnimatePresence } from 'framer-motion'
import { analyzeLeadWithAI } from '@/lib/ai-service'
import { Sparkles, MessageCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const stages: { key: LeadStage; label: string; color: string }[] = [
  { key: 'novo', label: 'Novo', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
  { key: 'qualificado', label: 'Qualificado', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
  { key: 'proposta', label: 'Proposta', color: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' },
  { key: 'negociacao', label: 'Negociação', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200' },
  { key: 'fechado', label: 'Fechado', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
  { key: 'perdido', label: 'Perdido', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
]

function DraggableLead({ lead, onLeadClick }: { lead: Lead; onLeadClick: (lead: Lead) => void }) {
  const [isDragging, setIsDragging] = useState(false)
  
  return (
    <div
      draggable
      onDragStart={(e) => {
        setIsDragging(true)
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('leadId', lead.id)
      }}
      onDragEnd={() => setIsDragging(false)}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <LeadCard lead={lead} onClick={() => onLeadClick(lead)} />
    </div>
  )
}

function DroppableColumn({ stage, leads, onLeadClick, onDrop }: { 
  stage: { key: LeadStage; label: string; color: string }
  leads: Lead[]
  onLeadClick: (lead: Lead) => void
  onDrop: (stage: LeadStage, leadId: string) => void
}) {
  const [isOver, setIsOver] = useState(false)
  const totalValue = leads.reduce((sum, l) => sum + l.value, 0)

  return (
    <div className="flex min-w-[280px] flex-1 flex-col">
      <Card className="flex h-full flex-col shadow-sm">
        <CardHeader className="pb-3 space-y-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">{stage.label}</CardTitle>
            <Badge variant="secondary" className={stage.color}>
              {leads.length}
            </Badge>
          </div>
          {totalValue > 0 && (
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {formatCurrency(totalValue)}
            </p>
          )}
        </CardHeader>
        <CardContent 
          className={`flex-1 space-y-2 overflow-y-auto transition-colors ${isOver ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsOver(true)
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsOver(false)
            const leadId = e.dataTransfer.getData('leadId')
            if (leadId) {
              onDrop(stage.key, leadId)
            }
          }}
        >
          <AnimatePresence>
            {leads.map((lead) => (
              <DraggableLead key={lead.id} lead={lead} onLeadClick={onLeadClick} />
            ))}
          </AnimatePresence>
          {leads.length === 0 && (
            <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-zinc-200 dark:border-zinc-800">
              <p className="text-sm text-zinc-400 dark:text-zinc-600">
                Nenhum lead
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function PipelineContent() {
  const searchParams = useSearchParams()
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [showSimulation, setShowSimulation] = useState(false)

  useEffect(() => {
    const mockLeads = generateMockLeads()
    setLeads(mockLeads)

    if (searchParams.get('simulate') === 'true') {
      simulateNewLead(mockLeads)
    }
  }, [searchParams])

  const simulateNewLead = async (currentLeads: Lead[]) => {
    const newLead: Lead = {
      id: `lead-new-${Date.now()}`,
      name: 'Marina Oliveira',
      phone: '(11) 98765-4321',
      company: 'Loja Boutique Elegance',
      value: 8500,
      stage: 'novo',
      source: 'whatsapp',
      aiScore: 0,
      aiScoreReasons: ['Processando...'],
      aiSummary: {
        need: 'Analisando mensagens...',
        budget: 'Calculando...',
        urgency: 'Avaliando...'
      },
      messages: [
        {
          id: 'msg-new-1',
          text: 'Olá! Vi seu portfólio no Workana e fiquei impressionada. Preciso urgente de um sistema de automação para WhatsApp na minha loja.',
          sender: 'lead',
          timestamp: new Date(),
          read: false
        },
        {
          id: 'msg-new-2',
          text: 'Recebo dezenas de mensagens por dia com dúvidas sobre produtos, preços e estoque. Quero automatizar isso e também ter um CRM para gerenciar melhor.',
          sender: 'lead',
          timestamp: new Date(Date.now() + 60000),
          read: false
        },
        {
          id: 'msg-new-3',
          text: 'Meu orçamento é de até R$ 10.000 e preciso começar em no máximo 2 semanas. Pode me enviar uma proposta?',
          sender: 'lead',
          timestamp: new Date(Date.now() + 120000),
          read: false
        }
      ],
      activities: [
        {
          id: 'act-new-1',
          type: 'message',
          description: 'Primeira mensagem recebida',
          timestamp: new Date()
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    setShowSimulation(true)
    setLeads(prev => [newLead, ...prev])

    setTimeout(async () => {
      const analysis = await analyzeLeadWithAI(
        newLead.name,
        newLead.messages,
        newLead.company
      )

      const updatedLead: Lead = {
        ...newLead,
        aiScore: analysis.score,
        aiScoreReasons: analysis.reasons,
        aiSummary: analysis.summary,
        stage: analysis.score >= 80 ? 'qualificado' : 'novo',
        activities: [
          ...newLead.activities,
          {
            id: 'act-new-2',
            type: 'ai_action',
            description: `Lead qualificado pela IA com score ${analysis.score}`,
            timestamp: new Date()
          },
          ...(analysis.score >= 80 ? [{
            id: 'act-new-3',
            type: 'stage_change' as const,
            description: 'Movido automaticamente para Qualificado',
            timestamp: new Date(),
            user: 'Sistema IA'
          }] : [])
        ]
      }

      setLeads(prev => prev.map(l => l.id === newLead.id ? updatedLead : l))
      setShowSimulation(false)
      setSelectedLead(updatedLead)
    }, 2000)
  }

  const handleDrop = (newStage: LeadStage, leadId: string) => {
    const lead = leads.find(l => l.id === leadId)
    if (!lead || lead.stage === newStage) return

    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        return {
          ...l,
          stage: newStage,
          updatedAt: new Date(),
          activities: [
            ...l.activities,
            {
              id: `act-${Date.now()}`,
              type: 'stage_change' as const,
              description: `Movido para ${stages.find(s => s.key === newStage)?.label}`,
              timestamp: new Date(),
              user: 'Você'
            }
          ]
        }
      }
      return l
    }))
  }

  return (
    <>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Pipeline de Vendas</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Arraste e solte leads entre os estágios
          </p>
        </div>

        {showSimulation && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950"
          >
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500"></div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Novo lead recebido via WhatsApp! A IA está analisando...
              </p>
            </div>
          </motion.div>
        )}

        <div className="relative">
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-track-zinc-100 scrollbar-thumb-zinc-300 dark:scrollbar-track-zinc-800 dark:scrollbar-thumb-zinc-600">
            {stages.map((stage) => (
              <DroppableColumn
                key={stage.key}
                stage={stage}
                leads={leads.filter(l => l.stage === stage.key)}
                onLeadClick={setSelectedLead}
                onDrop={handleDrop}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedLead && (
        <LeadDetailDrawer lead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}
    </>
  )
}

function LeadDetailDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const [suggestedReply, setSuggestedReply] = useState(
    'Olá! Obrigado pelo interesse. Vou preparar uma proposta personalizada para você com base no que conversamos. Posso agendar uma call rápida amanhã para alinharmos os detalhes?'
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed right-0 top-0 h-full w-full max-w-3xl overflow-y-auto bg-zinc-50 shadow-2xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur-sm p-6 dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar name={lead.name} size="lg" />
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{lead.name}</h2>
                {lead.company && (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">{lead.company}</p>
                )}
                <p className="mt-1 text-xs text-zinc-400">{lead.phone}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-2 border-emerald-500/20 bg-gradient-to-br from-emerald-50 to-white shadow-lg dark:from-emerald-950/20 dark:to-zinc-900">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  <CardTitle className="text-lg">Análise da IA</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Score de Conversão</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-2xl font-bold ${
                        lead.aiScore >= 85 ? 'text-emerald-600 dark:text-emerald-500' :
                        lead.aiScore >= 70 ? 'text-amber-600 dark:text-amber-500' :
                        'text-zinc-600 dark:text-zinc-400'
                      }`}>
                        {lead.aiScore}
                      </span>
                      <span className="text-zinc-500">/100</span>
                    </div>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${lead.aiScore}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className={`h-full ${
                        lead.aiScore >= 85 ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' :
                        lead.aiScore >= 70 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                        'bg-gradient-to-r from-zinc-400 to-zinc-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="rounded-lg bg-white p-4 dark:bg-zinc-800/50">
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">Por que este score?</p>
                  <ul className="space-y-2">
                    {lead.aiScoreReasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-4 rounded-lg bg-white p-4 dark:bg-zinc-800/50">
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Necessidade</p>
                    <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{lead.aiSummary.need}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Orçamento</p>
                    <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{lead.aiSummary.budget}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Urgência</p>
                    <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{lead.aiSummary.urgency}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-green-600" />
                  <CardTitle className="text-sm">Histórico WhatsApp</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="bg-zinc-50 dark:bg-zinc-900/50">
                <div className="space-y-3">
                  {lead.messages.map((msg, idx) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + idx * 0.1 }}
                      className={`flex ${msg.sender === 'lead' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                          msg.sender === 'lead'
                            ? 'rounded-tl-none bg-white shadow-sm dark:bg-zinc-800'
                            : 'rounded-tr-none bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                        <p className={`mt-1.5 text-xs ${
                          msg.sender === 'lead' ? 'text-zinc-400 dark:text-zinc-500' : 'text-green-100'
                        }`}>
                          {msg.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  <CardTitle className="text-sm">Resposta Sugerida pela IA</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={suggestedReply}
                  onChange={(e) => setSuggestedReply(e.target.value)}
                  className="min-h-[100px] resize-none"
                  rows={4}
                />
                <div className="flex gap-3">
                  <Button className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Usar Resposta
                  </Button>
                  <Button variant="outline" size="icon">
                    <span className="text-lg">✏️</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Linha do Tempo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lead.activities.map((activity) => (
                  <div key={activity.id} className="flex gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-500"></div>
                    <div className="flex-1">
                      <p className="text-sm">{activity.description}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {activity.timestamp.toLocaleString('pt-BR')}
                        {activity.user && ` • ${activity.user}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function PipelinePage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <PipelineContent />
    </Suspense>
  )
}
