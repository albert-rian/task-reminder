'use client'

import { useState } from 'react'
import type { Task } from '@/lib/types'

const PERIOD_COLORS: Record<string, string> = {
  daily: 'bg-indigo-500/20 text-indigo-300',
  weekly: 'bg-violet-500/20 text-violet-300',
}

interface Props {
  task: Task
  onDone: () => void
  completionsToday: number
}

export default function TaskCard({ task, onDone, completionsToday }: Props) {
  const [loading, setLoading] = useState(false)
  const isDone = completionsToday >= task.frequency_count

  async function handleDone() {
    if (isDone || loading) return
    setLoading(true)
    try {
      await fetch('/api/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: task.id }),
      })
      onDone()
    } finally {
      setLoading(false)
    }
  }

  const freqLabel = task.frequency_count === 1
    ? `Once ${task.frequency_period}`
    : `${task.frequency_count}× ${task.frequency_period}`

  return (
    <div className={`bg-slate-900 rounded-2xl p-4 flex items-center gap-3 ${isDone ? 'opacity-60' : ''}`}>
      <button
        onClick={handleDone}
        disabled={isDone || loading}
        className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border-2 transition-colors ${
          isDone
            ? 'border-indigo-500 bg-indigo-500'
            : 'border-slate-600 hover:border-indigo-400'
        }`}
      >
        {isDone && (
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`font-medium text-sm truncate ${isDone ? 'line-through text-slate-400' : ''}`}>
          {task.name}
        </p>
        {task.description && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full ${PERIOD_COLORS[task.frequency_period]}`}>
            {freqLabel}
          </span>
          {task.reminder_time && (
            <span className="text-xs text-slate-500">⏰ {task.reminder_time}</span>
          )}
        </div>
      </div>

      <div className="text-xs text-slate-500 flex-shrink-0">
        {completionsToday}/{task.frequency_count}
      </div>
    </div>
  )
}
