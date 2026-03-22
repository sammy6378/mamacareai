-- ══════════════════════════════════════════════════════════════════
-- EXTENSIONS
-- ══════════════════════════════════════════════════════════════════
create extension if not exists "uuid-ossp";


-- ══════════════════════════════════════════════════════════════════
-- ENUMS
-- ══════════════════════════════════════════════════════════════════
create type gender_type as enum (
  'female', 'male', 'non_binary', 'prefer_not_to_say'
);

create type pregnancy_stage_type as enum (
  'trying_to_conceive', 'pregnant', 'postpartum', 'not_pregnant'
);

create type trimester_type as enum (
  'first', 'second', 'third'
);

create type blood_group_type as enum (
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'
);

create type diet_type as enum (
  'omnivore', 'vegetarian', 'vegan', 'pescatarian',
  'keto', 'halal', 'kosher', 'gluten_free', 'other'
);

create type water_intake_type as enum (
  'less_than_1L', '1_to_2L', '2_to_3L', 'more_than_3L'
);

create type symptom_type as enum (
  'Nausea', 'Vomiting', 'Fatigue', 'Headache', 'Dizziness',
  'Back pain', 'Leg cramps', 'Heartburn', 'Constipation',
  'Swelling', 'Blurred vision', 'Frequent urination'
);

create type severity_type as enum ('mild', 'moderate', 'severe');

create type mood_type as enum (
  'happy', 'sad', 'anxious', 'irritable', 'neutral'
);


-- ══════════════════════════════════════════════════════════════════
-- HELPER: updated_at trigger function (reused across all tables)
-- ══════════════════════════════════════════════════════════════════
create or replace function handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ══════════════════════════════════════════════════════════════════
-- TABLE: profiles
-- ══════════════════════════════════════════════════════════════════
create table public.profiles (
  -- ── Identity ──────────────────────────────────────────────────
  id                          uuid primary key references auth.users(id) on delete cascade,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now(),

  -- ── From signup (populated by trigger) ───────────────────────
  email                       text not null,
  full_name                   text not null default '',

  -- ── Step 1: Core profile ──────────────────────────────────────
  age                         smallint check (age >= 10 and age <= 80),
  phone                       text,
  location                    text,
  gender                      gender_type not null default 'female',
  phone_verified              boolean not null default false,
  email_verified              boolean not null default false,

  -- ── Step 2: Pregnancy journey ─────────────────────────────────
  total_pregnancies           smallint check (total_pregnancies >= 0),
  pregnancy_stage             pregnancy_stage_type,
  trimester                   trimester_type,
  due_date                    date,
  first_pregnancy             boolean,
  current_week_of_pregnancy   smallint check (
                                current_week_of_pregnancy >= 1 and
                                current_week_of_pregnancy <= 42
                              ),

  -- ── Step 3: Dietary preferences ───────────────────────────────
  diet_type                   diet_type,
  food_restrictions           text[]        not null default '{}',
  food_allergies              text[]        not null default '{}',
  water_intake                water_intake_type,

  -- ── Step 4: Health conditions ─────────────────────────────────
  preexisting_conditions      text[]        not null default '{}',
  allergies                   text[]        not null default '{}',
  blood_group                 blood_group_type,
  previous_pregnancy_conditions text[]      not null default '{}',

  -- ── Onboarding progress ───────────────────────────────────────
  onboarding_step             smallint not null default 1
                                check (onboarding_step between 1 and 4),
  onboarding_completed        boolean not null default false,

  -- ── Business rules ────────────────────────────────────────────
  -- trimester only makes sense when pregnant
  constraint trimester_only_when_pregnant check (
    trimester is null or pregnancy_stage = 'pregnant'
  ),
  -- due_date & week only when pregnant or postpartum
  constraint pregnancy_dates_stage check (
    (due_date is null and current_week_of_pregnancy is null)
    or pregnancy_stage in ('pregnant', 'postpartum')
  )
);

-- updated_at auto-managed
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function handle_updated_at();


-- ══════════════════════════════════════════════════════════════════
-- TRIGGER: auto-create profile row on signup
-- Pulls email + full_name (raw_user_meta_data) from auth.users
-- ══════════════════════════════════════════════════════════════════
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer          -- runs with owner privileges to write profiles
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, email_verified)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email_confirmed_at is not null, false)
  );
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();



-- ══════════════════════════════════════════════════════════════════
-- TABLE: symptom_logs
-- ══════════════════════════════════════════════════════════════════
create table public.symptom_logs (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  date              date not null,
  symptoms          symptom_type[]  not null default '{}',
  pregnancy_week    smallint check (pregnancy_week >= 1 and pregnancy_week <= 42),
  severity          severity_type,
  duration          text,                          -- e.g. "2 hours", "all day"

  notes             text,
  pain_level        smallint check (pain_level >= 1 and pain_level <= 10),
  pain_location     text,                          -- e.g. "lower back"

  mood              mood_type,
  sleep_hours       numeric(4,1) check (sleep_hours >= 0 and sleep_hours <= 24),
  water_intake      water_intake_type
);

create trigger trg_symptom_logs_updated_at
  before update on public.symptom_logs
  for each row execute function handle_updated_at();

-- index: fast per-user date queries
create index idx_symptom_logs_user_date
  on public.symptom_logs(user_id, date desc);


-- ══════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY — profiles
-- ══════════════════════════════════════════════════════════════════
alter table public.profiles enable row level security;

-- users can only see their own row
create policy "profiles: select own"
  on public.profiles for select
  using (auth.uid() = id);

-- users can only update their own row
create policy "profiles: update own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- insert is handled exclusively by the trigger (service role)
-- no direct insert from clients needed


-- ══════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY — symptom_logs
-- ══════════════════════════════════════════════════════════════════
alter table public.symptom_logs enable row level security;

create policy "symptom_logs: select own"
  on public.symptom_logs for select
  using (auth.uid() = user_id);

create policy "symptom_logs: insert own"
  on public.symptom_logs for insert
  with check (auth.uid() = user_id);

create policy "symptom_logs: update own"
  on public.symptom_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "symptom_logs: delete own"
  on public.symptom_logs for delete
  using (auth.uid() = user_id);