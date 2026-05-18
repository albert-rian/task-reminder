'use client'

import { useState } from 'react'
import type { Task } from '@/lib/types'

const FREQUENCY_OPTIONS = [
  { value: 1, label: 'Once' },
  { value: 2, label: 'Twice' },
  { value: 3, label: '3 times' },
  { value: 4, label: '4 times' },
  { value: 5, label: '5 times' },
  { value: 6, label: '6 times' },
  { value: 7, label: '7 times' },
]

interface Props {
  onClose: () => void
  onTaskAdded: (task: Task) => void
}

export default function AddTaskForm({ onClose, onTaskAdded }: Props) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [frequencyCount, setFrequencyCount] = useState(1)
  const [frequencyPeriod, setFrequencyPeriod] = useState<'daily' | 'weekly'>('daily')
  const [reminderTime, setReminderTime] = useState('08:00')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Task name is required')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          frequency_count: frequencyCount,
          frequency_period: frequencyPeriod,
          reminder_time: frequencyPeriod === 'daily' ? reminderTime : null,
        }),
      })
      if (!res.ok) throw new Error('Failed to create task')
      const task: Task = await res.json()
      onTaskAdded(task)
      onClose()
    } catch {
      setError('Failed to save task. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md bg-slate-900 rounded-t-2xl p-6 pb-10 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">New Reminder</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Task Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning workout"
              className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Any extra details..."
              rows={2}
              className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-slate-400 mb-1">Frequency</label>
              <select
                value={frequencyCount}
                onChange={(e) => setFrequencyCount(Number(e.target.value))}
                className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs text-slate-400 mb-1">Period</label>
              <div className="flex bg-slate-800 rounded-lg overflow-hidden">
                {(['daily', 'weekly'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setFrequencyPeriod(period)}
                    className={`flex-1 py-2.5 text-sm capitalize transition-colors ${
                      frequencyPeriod === period
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {frequencyPeriod === 'daily' && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Reminder Time</label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl py-3 text-sm font-semibold transition-colors mt-1"
          >
            {loading ? 'Saving...' : 'Add Reminder'}
          </button>
        </form>
      </div>
    </div>
  )
}
