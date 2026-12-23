-- DebtWise schema. Run once in the Supabase SQL editor (or with `supabase db push`).
--
-- Access model: the browser uses Supabase only to sign in. All data goes through
-- the FastAPI backend, which connects as the database owner. Row level security is
-- therefore enabled with NO policies, so the public API keys can read and write
-- nothing (bank tokens and premium status included).

create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  name             text,
  phone            text,
  notify_email     boolean not null default true,
  notify_sms       boolean not null default false,
  role             text not null default 'user',
  premium_until    timestamptz,
  plan             text check (plan in ('monthly', 'annual')),
  dashboard_layout jsonb,
  budget_planner   jsonb,
  created_at       timestamptz not null default now()
);

create table public.debts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  name             text not null,
  type             text not null check (type in
                     ('credit_card','personal_loan','car_loan','student_loan','mortgage','medical','other')),
  balance          numeric(14,2) not null check (balance >= 0),
  apr              numeric(6,3)  not null check (apr >= 0 and apr <= 100),
  min_payment      numeric(14,2) not null check (min_payment >= 0),
  due_date         date,
  due_day          int check (due_day between 1 and 31),
  plaid_account_id text,
  plaid_item_id    text,
  created_at       timestamptz not null default now(),
  unique (user_id, plaid_account_id)
);
create index debts_user_idx on public.debts (user_id);

create table public.payment_logs (
  user_id              uuid not null references public.profiles (id) on delete cascade,
  debt_id              uuid not null references public.debts (id) on delete cascade,
  year                 int not null,
  month                int not null check (month between 1 and 12),
  is_paid              boolean not null default false,
  paid_at              timestamptz,
  auto_detected        boolean not null default false,
  source               text,
  matched_from_account text,
  detected_amount      numeric(14,2),
  detected_date        date,
  detected_desc        text,
  updated_at           timestamptz not null default now(),
  primary key (user_id, debt_id, year, month)
);

create table public.plaid_items (
  user_id                uuid not null references public.profiles (id) on delete cascade,
  item_id                text not null,
  access_token_encrypted text not null,
  institution_name       text,
  transactions_cursor    text,
  last_sync_at           timestamptz,
  imported_count         int not null default 0,
  created_at             timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table public.connected_accounts (
  user_id          uuid not null references public.profiles (id) on delete cascade,
  plaid_account_id text not null,
  plaid_item_id    text not null,
  name             text not null,
  official_name    text,
  mask             text,
  subtype          text,
  balance          numeric(14,2) not null default 0,
  updated_at       timestamptz not null default now(),
  primary key (user_id, plaid_account_id)
);

create table public.transactions (
  user_id              uuid not null references public.profiles (id) on delete cascade,
  transaction_id       text not null,
  account_id           text,
  account_name         text,
  amount               numeric(14,2) not null,
  date                 date not null,
  name                 text not null,
  merchant_name        text,
  category             text not null default 'Other',
  is_spending          boolean not null default true,
  is_internal_transfer boolean not null default false,
  matched_debt_id      uuid references public.debts (id) on delete set null,
  matched_debt_name    text,
  created_at           timestamptz not null default now(),
  primary key (user_id, transaction_id)
);
create index transactions_user_date_idx on public.transactions (user_id, date desc);

create table public.payment_transactions (
  session_id     text primary key,
  user_id        uuid not null references public.profiles (id) on delete cascade,
  package_id     text not null check (package_id in ('monthly','annual')),
  amount         numeric(10,2) not null,
  currency       text not null,
  days           int not null,
  payment_status text not null default 'initiated',
  status         text not null default 'open',
  granted        boolean not null default false,
  granted_at     timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.reminder_log (
  key        text primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  debt_id    uuid not null references public.debts (id) on delete cascade,
  due_date   date not null,
  days_until int not null,
  actions    jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table public.profiles             enable row level security;
alter table public.debts                enable row level security;
alter table public.payment_logs         enable row level security;
alter table public.plaid_items          enable row level security;
alter table public.connected_accounts   enable row level security;
alter table public.transactions         enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.reminder_log         enable row level security;

revoke all on all tables in schema public from anon, authenticated;

-- Create a profile row whenever someone signs up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, left(coalesce(
    new.raw_user_meta_data ->> 'name',
    new.raw_user_meta_data ->> 'full_name',
    split_part(new.email, '@', 1)), 80))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
