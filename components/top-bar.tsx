"use client"

import { Search, Command } from 'lucide-react'
import { Avatar } from './ui/avatar'

export function TopBar() {
  return (
    <div className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Buscar leads, empresas..."
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-20 text-sm placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-emerald-500"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
              <Command className="h-3 w-3 text-zinc-500" />
              <span className="text-xs font-medium text-zinc-500">K</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Tales Augusto</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Admin</p>
          </div>
          <Avatar name="Tales Augusto" />
        </div>
      </div>
    </div>
  )
}
