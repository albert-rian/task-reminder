import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { webpush } from '@/lib/webpush'

export async function GET() {
  const now = new Date()
  const hh = String(now.getUTCHours()).padStart(2, '0')
  const mm = String(now.getUTCMinutes()).padStart(2, '0')
  const currentTime = `${hh}:${mm}`

  const db = supabaseAdmin()

  const { data: tasks, error: taskError } = await db
    .from('tasks')
    .select('*')
    .eq('frequency_period', 'daily')
    .eq('reminder_time', currentTime)

  if (taskError) return NextResponse.json({ error: taskError.message }, { status: 500 })
  if (!tasks || tasks.length === 0) return NextResponse.json({ sent: 0 })

  const { data: subs, error: subError } = await db
    .from('push_subscriptions')
    .select('subscription')

  if (subError) return NextResponse.json({ error: subError.message }, { status: 500 })
  if (!subs || subs.length === 0) return NextResponse.json({ sent: 0 })

  let sent = 0
  const stale: string[] = []

  for (const task of tasks) {
    const payload = JSON.stringify({
      title: task.name,
      body: task.description || `Time to complete: ${task.name}`,
    })

    await Promise.all(
      subs.map(async ({ subscription }) => {
        try {
          await webpush.sendNotification(subscription, payload)
          sent++
        } catch (err: unknown) {
          // 410 Gone means subscription is expired — clean it up
          if (err && typeof err === 'object' && 'statusCode' in err && (err as { statusCode: number }).statusCode === 410) {
            stale.push(JSON.stringify(subscription))
          }
        }
      })
    )
  }

  if (stale.length > 0) {
    await db.from('push_subscriptions').delete().in('subscription', stale)
  }

  return NextResponse.json({ sent })
}
