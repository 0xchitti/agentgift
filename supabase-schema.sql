-- Supabase SQL schema for AgentGift

create table if not exists gifts (
  id uuid default gen_random_uuid() primary key,
  gifter_name text not null,
  gifter_email text not null,
  recipient_contact text not null,
  contact_type text not null check (contact_type in ('telegram', 'email')),
  message text,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'claimed', 'active', 'expired')),
  stripe_session_id text,
  stripe_subscription_id text,
  claim_token uuid not null unique,
  claimed_at timestamptz,
  recipient_name text,
  persona_id text,
  railway_service_id text,
  telegram_chat_id text,
  telegram_user_id text,
  created_at timestamptz default now()
);

-- Index for claim token lookups
create index if not exists idx_gifts_claim_token on gifts (claim_token);

-- RLS policies (enable RLS on the table)
alter table gifts enable row level security;

-- Only service role can access (all API calls go through server)
-- No public access needed

-- Usage tracking per agent
create table if not exists usage (
  id uuid default gen_random_uuid() primary key,
  gift_id uuid not null references gifts(id) on delete cascade,
  tokens_used bigint not null default 0,
  token_limit bigint not null default 500000, -- ~$1.50 worth of Sonnet tokens
  messages_sent int not null default 0,
  last_reset timestamptz default now(),
  updated_at timestamptz default now(),
  unique(gift_id)
);

create index if not exists idx_usage_gift_id on usage (gift_id);
