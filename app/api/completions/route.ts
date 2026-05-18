import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const db = supabaseAdmin()
  // Return completions from the last 7 days
  const since = new Date()
  since.setDate(since.getDate() - 7)

  const { data, error } = await db
    .from('task_completions')
    .select('*')
    .gte('completed_at', since.toISOString())
    .order('completed_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const { task_id } = await req.json()
  if (!task_id) return NextResponse.json({ error: 'task_id required' }, { status: 400 })

  const db = supabaseAdmin()
  const { data, error } = await db
    .from('task_completions')
    .insert({ task_id })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
