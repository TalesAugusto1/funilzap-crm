"use client"

import { useEffect, useState } from 'react'
import { KPICard } from '@/components/kpi-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TrendingUp, Users, DollarSign, Clock, Sparkles, TrendingDown, Flame, Zap } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { generateMockLeads, generateMockKPIData, generateMockChartData, generateMockFunnelData } from '@/lib/mock-data'
import { Lead } from '@/lib/types'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

export default function DashboardPage() {
  const router = useRouter()
  const [leads, setLeads] = useState<Lead[]>([])
  const [kpiData, setKpiData] = useState<ReturnType<typeof generateMockKPIData> | null>(null)
  const [chartData, setChartData] = useState<ReturnType<typeof generateMockChartData>>([])
  const [funnelData, setFunnelData] = useState<ReturnType<typeof generateMockFunnelData>>([])
  const [isSimulating, setIsSimulating] = useState(false)

  useEffect(() => {
    const mockLeads = generateMockLeads()
    setLeads(mockLeads)
    setKpiData(generateMockKPIData(mockLeads))
    setChartData(generateMockChartData())
    setFunnelData(generateMockFunnelData(mockLeads))
  }, [])

  const handleSimulateNewLead = () => {
    setIsSimulating(true)
    setTimeout(() => {
      setIsSimulating(false)
      router.push('/pipeline?simulate=true')
    }, 1000)
  }

  if (!kpiData) return null

  const hotLeads = leads
    .filter(l => ['novo', 'qualificado'].includes(l.stage) && l.aiScore >= 85)
    .sort((a, b) => b.aiScore - a.aiScore)
    .slice(0, 5)

  const recentActivity = leads
    .flatMap(l => l.activities.map(a => ({ ...a, leadName: l.name, leadId: l.id })))
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 6)

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Dashboard</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Visão geral do seu funil de vendas com IA
            </p>
          </div>
          <Button 
            onClick={handleSimulateNewLead}
            disabled={isSimulating}
            className="gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600"
          >
            {isSimulating ? (
              <>
                <Sparkles className="h-4 w-4 animate-pulse" />
                Processando...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Simular Novo Lead
              </>
            )}
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Novos Leads (7 dias)"
            value={kpiData.newLeads}
            icon={Users}
            trend={{ value: 12, label: 'vs. semana anterior' }}
            delay={0}
            sparkline={[3, 5, 2, 7, 4, 6, 8]}
          />
          <KPICard
            title="Taxa de Conversão"
            value={`${kpiData.conversionRate}%`}
            icon={TrendingUp}
            trend={{ value: 5, label: 'vs. semana anterior' }}
            delay={0.1}
            sparkline={[12, 14, 11, 15, 13, 16, 17]}
          />
          <KPICard
            title="Receita Prevista"
            value={formatCurrency(kpiData.predictedRevenue)}
            icon={DollarSign}
            delay={0.2}
            sparkline={[180000, 220000, 195000, 265000, 240000, 285000, 320000]}
          />
          <KPICard
            title="Tempo Médio de Resposta"
            value={kpiData.avgResponseTime}
            icon={Clock}
            delay={0.3}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <Card>
              <CardHeader>
                <CardTitle>Leads por Dia (Últimos 7 dias)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="date" 
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e4e4e7',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="leads"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#colorLeads)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-medium">Leads Quentes Agora</CardTitle>
                <Flame className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent className="space-y-3">
                {hotLeads.map((lead, idx) => (
                  <motion.div
                    key={lead.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + idx * 0.05 }}
                    onClick={() => router.push('/pipeline')}
                    className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  >
                    <Avatar name={lead.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 truncate">
                        {lead.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {formatCurrency(lead.value)}
                      </p>
                    </div>
                    <Badge 
                      variant="success" 
                      className="shrink-0 font-semibold"
                    >
                      {lead.aiScore}
                    </Badge>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Funil de Conversão</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {funnelData.map((stage, idx) => {
                    const maxCount = Math.max(...funnelData.map(s => s.count))
                    const widthPercent = (stage.count / maxCount) * 100
                    
                    const colors = [
                      'bg-blue-500',
                      'bg-purple-500',
                      'bg-pink-500',
                      'bg-amber-500',
                      'bg-emerald-500',
                      'bg-red-500'
                    ]
                    
                    return (
                      <motion.div
                        key={stage.stage}
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: '100%' }}
                        transition={{ delay: 0.7 + idx * 0.05 }}
                        className="space-y-2"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-zinc-900 dark:text-zinc-50">
                            {stage.stage}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-600 dark:text-zinc-400">
                              {stage.count} leads
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-500">
                              {formatCurrency(stage.value)}
                            </span>
                          </div>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPercent}%` }}
                            transition={{ delay: 0.8 + idx * 0.05, duration: 0.5 }}
                            className={`h-full ${colors[idx]}`}
                          />
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-medium">Atividade Recente</CardTitle>
                <Zap className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivity.map((activity, idx) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + idx * 0.03 }}
                    className="flex gap-3"
                  >
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm text-zinc-900 dark:text-zinc-50">
                        {activity.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {activity.leadName}
                        </p>
                        <span className="text-xs text-zinc-400">•</span>
                        <p className="text-xs text-zinc-400">
                          {formatRelativeTime(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
