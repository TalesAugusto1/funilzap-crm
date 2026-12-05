"use client"

import { Lead } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'
import { MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'

interface LeadCardProps {
  lead: Lead
  onClick?: () => void
  isDragging?: boolean
}

function ScoreRing({ score }: { score: number }) {
  const radius = 16
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  
  const color = score >= 85 ? '#10b981' : score >= 70 ? '#f59e0b' : '#6b7280'
  
  return (
    <div className="relative h-10 w-10">
      <svg className="h-full w-full -rotate-90 transform">
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          className="text-zinc-200 dark:text-zinc-700"
        />
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke={color}
          strokeWidth="3"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold" style={{ color }}>
          {score}
        </span>
      </div>
    </div>
  )
}

export function LeadCard({ lead, onClick, isDragging }: LeadCardProps) {
  const lastMessage = lead.messages[lead.messages.length - 1]
  const messagePreview = lastMessage?.text.slice(0, 60) + (lastMessage?.text.length > 60 ? '...' : '')

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: isDragging ? 1 : 1.01 }}
      className={`group cursor-pointer rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 ${
        isDragging ? 'shadow-xl ring-2 ring-emerald-500' : ''
      }`}
      onClick={onClick}
    >
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <Avatar name={lead.name} size="md" />
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-zinc-900 dark:text-zinc-50 truncate">{lead.name}</h4>
            {lead.company && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{lead.company}</p>
            )}
          </div>
          <ScoreRing score={lead.aiScore} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(lead.value)}
          </span>
          <div className="flex items-center gap-1 text-green-600 dark:text-green-500">
            <MessageCircle className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">WhatsApp</span>
          </div>
        </div>

        {messagePreview && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
            {messagePreview}
          </p>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            {formatRelativeTime(lead.updatedAt)}
          </span>
          {lead.messages.some(m => !m.read) && (
            <Badge variant="destructive" className="h-5 px-2 text-[10px]">
              Nova
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  )
}
