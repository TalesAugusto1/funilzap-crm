"use client"

import { Card, CardContent } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface KPICardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: {
    value: number
    label: string
  }
  sparkline?: number[]
  delay?: number
}

export function KPICard({ title, value, icon: Icon, trend, sparkline, delay = 0 }: KPICardProps) {
  const max = sparkline ? Math.max(...sparkline) : 0
  const min = sparkline ? Math.min(...sparkline) : 0
  const range = max - min || 1

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="overflow-hidden border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{title}</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 dark:from-emerald-500/20 dark:to-emerald-600/20">
              <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-500" />
            </div>
          </div>
          <p className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {value}
          </p>
          {trend && (
            <div className="mt-3 flex items-center gap-1 text-sm">
              {trend.value >= 0 ? (
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-500" />
              )}
              <span className={trend.value >= 0 ? 'font-medium text-emerald-600 dark:text-emerald-500' : 'font-medium text-red-600 dark:text-red-500'}>
                {trend.value >= 0 ? '+' : ''}{trend.value}%
              </span>
              <span className="text-zinc-500 dark:text-zinc-400">{trend.label}</span>
            </div>
          )}
          {sparkline && (
            <div className="mt-4 flex h-12 items-end gap-1">
              {sparkline.map((val, i) => {
                const height = ((val - min) / range) * 100
                return (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ delay: delay + 0.1 + i * 0.03, duration: 0.3 }}
                    className="flex-1 rounded-t bg-gradient-to-t from-emerald-500 to-emerald-400 dark:from-emerald-600 dark:to-emerald-500"
                  />
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
