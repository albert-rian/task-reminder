'use client'

import { useState } from 'react'
import type { Task } from '@/lib/types'

// Daily = indigo, Weekly = emerald
const STYLES = {
  daily: {
    badge: 'bg-indigo-500/20 text-indigo-300',
    ring: 'border-indigo-400',
    ringDone: 'border-indigo-500 bg-indigo-500',
    bar: 'bg-indigo-500',
    cardBorder: 'border-l-indigo-500',
  },
  weekly: {
    badge: 'bg-emerald-500/20 text-emerald-300',
    ring: 'border-emerald-400',
    ringDone: 'border-emerald-500 bg-emerald-500',
    bar: 'bg-emerald-400',
    cardBorder: 'border-l-emerald-500',
  },
}

interface Props {
  task: Task
  completionCount: number
  weeklyCompletionCount: number
  onDone: () => void
  onDelete: () => void
}

export default function TaskCard({ task, completionCount, weeklyCompletionCount, onDone, onDelete }: Props) {
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const s = STYLES[task.frequency_period]
  const isDone = completionCount >= task.frequency_count
  const weeklyPct = task.frequency_period === 'weekly'
    ? Math.min(Math.round((weeklyCompletionCount / task.frequency_count) * 100), 100)
    : 0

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

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return }
    setDeleting(true)
    await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' })
    onDelete()
  }

  const freqLabel = task.frequency_count === 1
    ? `Once ${task.frequency_period}`
    : `${task.frequency_count}× ${task.frequency_period}`

  return (
    <div className={`bg-slate-900 rounded-2xl overflow-hidden border-l-4 ${s.cardBorder}`}>
      <div className={`flex items-center gap-3 p-4 ${isDone && task.frequency_period === 'daily' ? 'opacity-60' : ''}`}>
        {/* Complete button */}
        <button
          onClick={handleDone}
          disabled={isDone || loading}
          className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border-2 transition-colors ${
            isDone ? s.ringDone : `${s.ring} hover:opacity-80`
          }`}
        >
          {isDone && (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`font-medium text-sm truncate ${isDone && task.frequency_period === 'daily' ? 'line-through text-slate-400' : ''}`}>
            {task.name}
          </p>
          {task.description && (
            <p className="text-xs text-slate-500 truncate mt-0.5">{task.description}</p>
          )}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full ${s.badge}`}>
              {freqLabel}
            </span>
            {task.reminder_time && task.frequency_period === 'daily' && (
              <span className="text-xs text-slate-500">⏰ {task.reminder_time}</span>
            )}
          </div>
        </div>

        {/* Count + delete */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-xs text-slate-500">
            {task.frequency_period === 'daily' ? `${completionCount}/${task.frequency_count}` : `${weeklyCompletionCount}/${task.frequency_count}`}
          </span>
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button onClick={handleDelete} disabled={deleting} className="text-xs text-red-400 font-semibold">
                {deleting ? '...' : 'Yes'}
              </button>
              <span className="text-slate-600">|</span>
              <button onClick={() => setConfirmDelete(false)} className="text-xs text-slate-400">No</button>
            </div>
          ) : (
            <button onClick={handleDelete} className="text-slate-600 hover:text-red-400 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Weekly progress bar */}
      {task.frequency_period === 'weekly' && (
        <div className="px-4 pb-3">
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${s.bar}`}
              style={{ width: `${weeklyPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">{weeklyPct}% this week</p>
        </div>
      )}
    </div>
  )
}
