-- Run this in your Supabase SQL Editor

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  frequency_count int not null,
  frequency_period text not null check (frequency_period in ('daily', 'weekly')),
  reminder_time text,
  created_at timestamptz default now()
);

create table if not exists task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id) on delete cascade,
  completed_at timestamptz default now()
);

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  subscription jsonb not null,
  created_at timestamptz default now()
);
