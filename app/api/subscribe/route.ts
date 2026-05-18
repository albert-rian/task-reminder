import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: Request) {
  const subscription = await req.json()
  if (!subscription?.endpoint) {
    return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 })
  }

  const db = supabaseAdmin()
  // Upsert by endpoint to avoid duplicates
  const { error } = await db
    .from('push_subscriptions')
    .upsert({ subscription }, { onConflict: 'subscription->endpoint' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
