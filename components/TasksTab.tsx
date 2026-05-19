'use client'

import { useEffect, useState } from 'react'
import TaskCard from './TaskCard'
import AddTaskForm from './AddTaskForm'
import type { Task, TaskCompletion } from '@/lib/types'

function getWeekStart() {
  const now = new Date()
  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((day + 6) % 7))
  monday.setHours(0, 0, 0, 0)
  return monday
}

export default function TasksTab() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [completions, setCompletions] = useState<TaskCompletion[]>([])
  const [showForm, setShowForm] = useState(false)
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

  function getTodayCompletions(taskId: string) {
    const today = new Date().toDateString()
    return completions.filter(
      (c) => c.task_id === taskId && new Date(c.completed_at).toDateString() === today
    ).length
  }

  function getWeekCompletions(taskId: string) {
    const monday = getWeekStart()
    return completions.filter(
      (c) => c.task_id === taskId && new Date(c.completed_at) >= monday
    ).length
  }

  function handleDone(taskId: string) {
    setCompletions((prev) => [
      ...prev,
      { id: crypto.randomUUID(), task_id: taskId, completed_at: new Date().toISOString() },
    ])
  }

  function handleDelete(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  return (
    <div className="flex flex-col min-h-full">
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-2xl font-bold">My Reminders</h1>
        <p className="text-slate-400 text-sm mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="flex-1 px-4">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-slate-400 text-sm">No reminders yet.</p>
            <p className="text-slate-500 text-xs mt-1">Tap + to add your first task.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                completionCount={getTodayCompletions(task.id)}
                weeklyCompletionCount={getWeekCompletions(task.id)}
                onDone={() => handleDone(task.id)}
                onDelete={() => handleDelete(task.id)}
              />
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-20 right-4 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30 transition-colors"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>

      {showForm && (
        <AddTaskForm
          onClose={() => setShowForm(false)}
          onTaskAdded={(task) => setTasks((prev) => [...prev, task])}
        />
      )}
    </div>
  )
}
