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
  created_at timestamptz default now()
);

-- Index for claim token lookups
create index if not exists idx_gifts_claim_token on gifts (claim_token);

-- RLS policies (enable RLS on the table)
alter table gifts enable row level security;

-- Only service role can access (all API calls go through server)
-- No public access needed
