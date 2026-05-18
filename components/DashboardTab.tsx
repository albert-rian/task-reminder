'use client'

import { useEffect, useState } from 'react'
import type { Task, TaskCompletion } from '@/lib/types'

const TASK_COLORS = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
  '#ef4444', // red
]

function getWeekBounds() {
  const now = new Date()
  const day = now.getDay() // 0=Sun
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((day + 6) % 7))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  return { monday, sunday }
}

function getDaysElapsed(monday: Date) {
  const now = new Date()
  const diff = now.getTime() - monday.getTime()
  return Math.min(Math.ceil(diff / (1000 * 60 * 60 * 24)), 7)
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

interface TaskProgress {
  task: Task
  actual: number
  expected: number
  pct: number
  color: string
}

export default function DashboardTab() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [completions, setCompletions] = useState<TaskCompletion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const [tasksRes, completionsRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/completions'),
      ])
      setTasks(await tasksRes.json())
      setCompletions(await completionsRes.json())
    } finally {
      setLoading(false)
    }
  }

  const { monday, sunday } = getWeekBounds()
  const daysElapsed = getDaysElapsed(monday)

  function getWeekCompletions(taskId: string) {
    return completions.filter((c) => {
      const d = new Date(c.completed_at)
      return c.task_id === taskId && d >= monday && d <= sunday
    }).length
  }

  const taskProgress: TaskProgress[] = tasks.map((task, i) => {
    const actual = getWeekCompletions(task.id)
    const expected =
      task.frequency_period === 'daily'
        ? task.frequency_count * daysElapsed
        : task.frequency_count
    const pct = expected === 0 ? 0 : Math.min(Math.round((actual / expected) * 100), 100)
    return { task, actual, expected, pct, color: TASK_COLORS[i % TASK_COLORS.length] }
  })

  const totalActual = taskProgress.reduce((s, t) => s + t.actual, 0)
  const totalExpected = taskProgress.reduce((s, t) => s + t.expected, 0)
  const combinedPct = totalExpected === 0 ? 0 : Math.min(Math.round((totalActual / totalExpected) * 100), 100)

  return (
    <div className="flex flex-col min-h-full px-4 pt-12 pb-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">This Week</h1>
        <p className="text-slate-400 text-sm mt-1">
          {formatDate(monday)} – {formatDate(sunday)}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-400 text-sm">No tasks yet.</p>
          <p className="text-slate-500 text-xs mt-1">Add reminders in the Tasks tab to see progress.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Combined progress */}
          <div className="bg-slate-900 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-200">Overall Progress</span>
              <span className="text-sm font-bold text-indigo-400">{combinedPct}%</span>
            </div>
            <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${combinedPct}%`,
                  background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {totalActual} of {totalExpected} completions this week
            </p>
          </div>

          {/* Per-task progress */}
          <div className="bg-slate-900 rounded-2xl p-5 flex flex-col gap-5">
            <span className="text-sm font-semibold text-slate-200">By Activity</span>
            {taskProgress.map(({ task, actual, expected, pct, color }) => (
              <div key={task.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-300 truncate max-w-[70%]">{task.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{actual}/{expected}</span>
                    <span className="text-xs font-semibold" style={{ color }}>{pct}%</span>
                  </div>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
