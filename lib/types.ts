export interface Task {
  id: string
  name: string
  description: string | null
  frequency_count: number
  frequency_period: 'daily' | 'weekly'
  reminder_time: string | null
  created_at: string
}

export interface TaskCompletion {
  id: string
  task_id: string
  completed_at: string
}
