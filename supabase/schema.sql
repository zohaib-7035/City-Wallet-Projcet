-- City Wallet Supabase schema
-- Run this in the Supabase SQL editor before first launch.

create table if not exists merchants (
  id text primary key,
  name text not null,
  category text not null,
  emoji text,
  address text,
  lat float8,
  lon float8,
  distance_meters int,
  rules jsonb
);

create table if not exists offer_logs (
  id uuid primary key default gen_random_uuid(),
  offer_id text not null,
  merchant_id text not null,
  offer_title text,
  discount_percent int,
  tone text,
  status text check (status in ('generated','claimed','redeemed','expired')) default 'generated',
  created_at timestamptz not null default now()
);

create index if not exists offer_logs_merchant_idx on offer_logs(merchant_id);
create index if not exists offer_logs_created_idx on offer_logs(created_at desc);

create table if not exists redemption_tokens (
  token_id text primary key,
  offer_id text not null,
  merchant_id text not null,
  merchant_name text,
  discount_percent int,
  offer_title text,
  expires_at bigint not null,
  status text check (status in ('active','redeemed','expired')) default 'active',
  created_at timestamptz not null default now()
);

create index if not exists redemption_tokens_merchant_idx on redemption_tokens(merchant_id);
create index if not exists redemption_tokens_status_idx on redemption_tokens(status);

-- Simulated Wero / Payone — no real PSP; for hackathon demo + analytics
create table if not exists cashback_simulations (
  id uuid primary key default gen_random_uuid(),
  phase text not null check (phase in ('qr_issued','redeemed_pos')),
  offer_id text,
  merchant_id text,
  merchant_name text,
  token_id text,
  discount_percent int,
  amount_eur numeric(10,2) not null,
  currency text not null default 'EUR',
  payone_note text,
  source text not null default 'simulation',
  created_at timestamptz not null default now()
);

create index if not exists cashback_phase_idx on cashback_simulations(phase);
create index if not exists cashback_merchant_idx on cashback_simulations(merchant_id);
create index if not exists cashback_created_idx on cashback_simulations(created_at desc);

-- Merchant-editable AI guardrails (dashboard → overrides JSON defaults)
create table if not exists merchant_rule_settings (
  merchant_id text primary key,
  max_discount_percent int not null default 20,
  tone text not null default 'cozy',
  goal text not null default '',
  target_product text not null default '',
  valid_hours text not null default '',
  updated_at timestamptz not null default now()
);
