"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { generateMockAutomations } from '@/lib/mock-data'
import { Automation } from '@/lib/types'
import { motion } from 'framer-motion'
import { Zap, CheckCircle2, XCircle, ArrowRight, Activity } from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

export default function AutomationsPage() {
  const [automations, setAutomations] = useState<Automation[]>([])

  useEffect(() => {
    setAutomations(generateMockAutomations())
  }, [])

  const toggleAutomation = (id: string) => {
    setAutomations(prev =>
      prev.map(auto =>
        auto.id === id ? { ...auto, enabled: !auto.enabled } : auto
      )
    )
  }

  const totalRuns = automations.reduce((sum, a) => sum + a.runs.length, 0)
  const activeAutomations = automations.filter(a => a.enabled).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      <div className="p-8">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Automações</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Configure regras automáticas para otimizar seu funil de vendas
            </p>
          </div>
          <div className="flex gap-4">
            <div className="rounded-lg border border-zinc-200 bg-white px-4 py-2 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Ativas</p>
              <p className="text-2xl font-bold text-emerald-600">{activeAutomations}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white px-4 py-2 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Execuções</p>
              <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{totalRuns}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          {automations.map((automation, idx) => (
            <motion.div
              key={automation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={`overflow-hidden transition-all ${
                automation.enabled 
                  ? 'border-emerald-200 shadow-md dark:border-emerald-900/30' 
                  : 'opacity-60'
              }`}>
                <CardHeader className={automation.enabled ? 'bg-gradient-to-r from-emerald-50/50 to-transparent dark:from-emerald-950/20' : ''}>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-1 items-start gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        automation.enabled 
                          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30' 
                          : 'bg-zinc-200 dark:bg-zinc-800'
                      }`}>
                        <Zap className={`h-6 w-6 ${
                          automation.enabled 
                            ? 'text-white' 
                            : 'text-zinc-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl font-bold">{automation.name}</CardTitle>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{automation.description}</p>
                      </div>
                    </div>
                    <Switch
                      checked={automation.enabled}
                      onCheckedChange={() => toggleAutomation(automation.id)}
                    />
                  </div>
                </CardHeader>

                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 rounded-xl border-2 border-dashed border-zinc-200 bg-white/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
                      <div className="flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-500">
                          Quando
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                          {automation.trigger}
                        </p>
                      </div>
                      <ArrowRight className="h-6 w-6 text-zinc-400" />
                      <div className="flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-500">
                          Ação
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                          {automation.action}
                        </p>
                      </div>
                    </div>

                    {automation.runs.length > 0 && (
                      <div>
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-zinc-500" />
                            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                              Execuções Recentes
                            </h4>
                          </div>
                          <Badge variant="secondary" className="font-medium">
                            {automation.runs.length} total
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          {automation.runs.slice(0, 3).map((run) => (
                            <div
                              key={run.id}
                              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white p-3 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/50"
                            >
                              <div className="flex items-center gap-3">
                                {run.success ? (
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
                                  </div>
                                ) : (
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-500" />
                                  </div>
                                )}
                                <div>
                                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                                    {run.leadName}
                                  </p>
                                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {formatRelativeTime(run.timestamp)}
                                  </p>
                                </div>
                              </div>
                              <Badge variant={run.success ? 'success' : 'destructive'} className="font-medium">
                                {run.success ? 'Sucesso' : 'Falhou'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {automation.runs.length === 0 && (
                      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-zinc-200 p-8 dark:border-zinc-800">
                        <div className="text-center">
                          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <Activity className="h-6 w-6 text-zinc-400" />
                          </div>
                          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                            Nenhuma execução ainda
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <Card className="border-2 border-dashed border-zinc-300 bg-white/50 dark:border-zinc-700 dark:bg-zinc-900/50">
            <CardContent className="flex items-center justify-center p-8">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600">
                  <Zap className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  Criar Nova Automação
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Configure regras personalizadas para seu fluxo de vendas
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
