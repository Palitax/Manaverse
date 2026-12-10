-- ==============================================================================
-- MANACARDS+ COMMUNITY PLATFORM — VOLLSTÄNDIGES, IDEMPOTENTES SUPABASE-SCHEMA
-- Projekt: https://cysqcbrkqdajrrhdjrfh.supabase.co
-- Direkt im Supabase SQL Editor einmal komplett ausführen (auch mehrfach sicher).
-- ==============================================================================

-- 1. PROFILES (Keine sensiblen E-Mail-Adressen oder Privatdaten in öffentlichen Abfragen)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  avatar_frame text default 'ember',
  role text default 'member' check (role in ('founder', 'beta', 'member', 'admin')),
  verified boolean default false,
  deals_count integer default 0,
  whatnot_username text,
  discord_username text,
  bio text,
  mana_points integer default 0,
  booster_packs integer default 0,
  last_daily_booster_at timestamp with time zone,
  has_received_discord_welcome_pack boolean default false,
  opened_boosters_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles
  add column if not exists avatar_frame text default 'ember',
  add column if not exists mana_points integer default 0,
  add column if not exists booster_packs integer default 0,
  add column if not exists last_daily_booster_at timestamp with time zone,
  add column if not exists has_received_discord_welcome_pack boolean default false,
  add column if not exists opened_boosters_count integer default 0;

alter table public.profiles enable row level security;

-- Helper-Funktion ohne RLS-Rekursion für Admin- / Founder-Prüfungen
create or replace function public.is_admin_or_founder()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'founder')
  );
$$;

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin_or_founder());

-- Trigger: Erstellt bei jeder Registrierung (E-Mail, Discord, Google, Apple) automatisch ein Profil
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  candidate_name text;
  final_name text;
  avatar text;
  disc text;
  user_role text;
begin
  candidate_name := nullif(trim(coalesce(
    new.raw_user_meta_data->>'username',
    new.raw_user_meta_data->>'user_name',
    new.raw_user_meta_data->>'full_name',
    split_part(coalesce(new.email, ''), '@', 1),
    'Trainer'
  )), '');

  if candidate_name is null then
    candidate_name := 'Trainer';
  end if;

  candidate_name := regexp_replace(candidate_name, '\s+', '_', 'g');
  final_name := candidate_name;

  if exists (select 1 from public.profiles where lower(username) = lower(final_name) and id <> new.id) then
    final_name := candidate_name || '_' || substr(new.id::text, 1, 4);
  end if;

  avatar := coalesce(
    nullif(new.raw_user_meta_data->>'avatar_url', ''),
    nullif(new.raw_user_meta_data->>'picture', ''),
    '/redesign/grafiken/av-glutkopf.webp'
  );

  disc := coalesce(
    (new.raw_user_meta_data->'custom_claims')->>'discord_tag',
    new.raw_user_meta_data->>'discord_username',
    case when new.raw_app_meta_data->>'provider' = 'discord' then candidate_name else null end
  );

  user_role := case
    when lower(coalesce(new.email, '')) = 'levin@rohde-media.de' or final_name = 'Levin_Mana' then 'founder'
    when disc ilike '%freakyfamous%' or final_name ilike '%all_out_luffy%' or (new.raw_user_meta_data->>'whatnot_username') ilike '%all_out_luffy%' then 'admin'
    else 'member'
  end;

  insert into public.profiles (
    id, username, avatar_url, avatar_frame, role, verified, deals_count, discord_username,
    mana_points, booster_packs, has_received_discord_welcome_pack, opened_boosters_count
  )
  values (
    new.id,
    final_name,
    avatar,
    'ember',
    user_role,
    case when user_role in ('founder', 'admin') then true else false end,
    0,
    disc,
    0,
    case when disc is not null or new.raw_app_meta_data->>'provider' = 'discord' then 1 else 0 end,
    case when disc is not null or new.raw_app_meta_data->>'provider' = 'discord' then true else false end,
    0
  )
  on conflict (id) do update set
    avatar_url = coalesce(excluded.avatar_url, profiles.avatar_url),
    discord_username = coalesce(excluded.discord_username, profiles.discord_username);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. CARD LISTINGS (Verkaufen, Tauschen, Gesucht)
create table if not exists public.listings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('sell', 'trade', 'looking_for')),
  name text not null,
  set_name text,
  card_number text,
  language text not null,
  condition text not null,
  photos text[] not null default '{}',
  video_url text,
  description text,
  price numeric(10, 2),
  price_range text,
  estimated_trade_value numeric(10, 2),
  looking_for_wants text,
  allow_offers boolean default true,
  post_to_discord boolean default true,
  show_discord_name boolean default true,
  status text default 'active' check (status in ('active', 'reserved', 'completed', 'sold', 'draft')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.listings
  add column if not exists card_number text,
  add column if not exists show_discord_name boolean default true;

alter table public.listings drop constraint if exists listings_status_check;
alter table public.listings add constraint listings_status_check
  check (status in ('active', 'reserved', 'completed', 'sold', 'draft'));

create index if not exists idx_listings_status_type_created
  on public.listings (status, type, created_at desc);

create index if not exists idx_listings_user_id
  on public.listings (user_id);

alter table public.listings enable row level security;

drop policy if exists "Listings are viewable by everyone" on public.listings;
create policy "Listings are viewable by everyone"
  on public.listings for select
  using (
    coalesce(status, 'active') <> 'draft'
    or auth.uid() = user_id
    or public.is_admin_or_founder()
  );

drop policy if exists "Users can insert own listings" on public.listings;
create policy "Users can insert own listings"
  on public.listings for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own listings" on public.listings;
create policy "Users can update own listings"
  on public.listings for update
  using (auth.uid() = user_id or public.is_admin_or_founder());

drop policy if exists "Users can delete own listings" on public.listings;
create policy "Users can delete own listings"
  on public.listings for delete
  using (auth.uid() = user_id or public.is_admin_or_founder());

-- 3. TRADE OFFERS
create table if not exists public.trade_offers (
  id uuid default gen_random_uuid() primary key,
  listing_id uuid references public.listings(id) on delete cascade not null,
  from_user_id uuid references public.profiles(id) on delete cascade not null,
  offered_cards_description text not null,
  offered_images text[] default '{}',
  estimated_value numeric(10, 2) not null,
  message text,
  status text default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.trade_offers enable row level security;

drop policy if exists "Trade offers viewable by participants and listing owner" on public.trade_offers;
drop policy if exists "Trade offers viewable by participants only" on public.trade_offers;
create policy "Trade offers viewable by participants only"
  on public.trade_offers for select
  using (
    auth.uid() = from_user_id
    or auth.uid() in (select l.user_id from public.listings l where l.id = listing_id)
    or public.is_admin_or_founder()
  );

drop policy if exists "Users can insert trade offers" on public.trade_offers;
drop policy if exists "Users can create trade offers" on public.trade_offers;
create policy "Users can create trade offers"
  on public.trade_offers for insert
  with check (auth.uid() = from_user_id);

drop policy if exists "Participants can update trade offers" on public.trade_offers;
create policy "Participants can update trade offers"
  on public.trade_offers for update
  using (
    auth.uid() = from_user_id
    or auth.uid() in (select l.user_id from public.listings l where l.id = listing_id)
    or public.is_admin_or_founder()
  );

-- 4. BULK SUBMISSIONS ("An Manacards verkaufen") — STRENG PRIVAT
create table if not exists public.bulk_submissions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  total_cards integer not null,
  cards_data jsonb not null default '[]'::jsonb,
  asking_price numeric(10, 2),
  notes text,
  status text default 'pending' check (status in ('pending', 'reviewing', 'offer_sent', 'completed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.bulk_submissions enable row level security;

drop policy if exists "Bulk submissions viewable by submitter and admins" on public.bulk_submissions;
drop policy if exists "Bulk submissions viewable strictly by creator or admin" on public.bulk_submissions;
create policy "Bulk submissions viewable strictly by creator or admin"
  on public.bulk_submissions for select
  using (
    auth.uid() = user_id
    or public.is_admin_or_founder()
  );

drop policy if exists "Users can insert bulk submissions" on public.bulk_submissions;
create policy "Users can insert bulk submissions"
  on public.bulk_submissions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Admins can update bulk submissions" on public.bulk_submissions;
create policy "Admins can update bulk submissions"
  on public.bulk_submissions for update
  using (public.is_admin_or_founder());

-- 5. DEALS & GEGENSEITIGE BESTÄTIGUNGEN
create table if not exists public.deals (
  id uuid default gen_random_uuid() primary key,
  listing_id uuid references public.listings(id) on delete set null,
  listing_title text not null,
  listing_type text not null,
  price_or_value numeric(10, 2),
  seller_id uuid references public.profiles(id) on delete cascade not null,
  buyer_id uuid references public.profiles(id) on delete cascade not null,
  seller_confirmed boolean default false,
  buyer_confirmed boolean default false,
  status text default 'pending' check (status in ('pending', 'completed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone
);

alter table public.deals enable row level security;

drop policy if exists "Deals viewable by deal participants only" on public.deals;
create policy "Deals viewable by deal participants only"
  on public.deals for select
  using (
    auth.uid() = seller_id
    or auth.uid() = buyer_id
    or public.is_admin_or_founder()
  );

drop policy if exists "Authenticated users can create deals" on public.deals;
create policy "Authenticated users can create deals"
  on public.deals for insert
  with check (auth.uid() = buyer_id or auth.uid() = seller_id);

drop policy if exists "Participants can update deal confirmations" on public.deals;
create policy "Participants can update deal confirmations"
  on public.deals for update
  using (
    auth.uid() = seller_id
    or auth.uid() = buyer_id
    or public.is_admin_or_founder()
  );

-- 6. STORAGE BUCKET FÜR KARTENFOTOS (card-photos)
insert into storage.buckets (id, name, public)
values ('card-photos', 'card-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Card photos are publicly accessible" on storage.objects;
create policy "Card photos are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'card-photos');

drop policy if exists "Authenticated users can upload card photos" on storage.objects;
create policy "Authenticated users can upload card photos"
  on storage.objects for insert
  with check (bucket_id = 'card-photos' and auth.role() = 'authenticated');

drop policy if exists "Users can update own card photos" on storage.objects;
create policy "Users can update own card photos"
  on storage.objects for update
  using (bucket_id = 'card-photos' and auth.uid() = owner);

drop policy if exists "Users can update or delete their own card photos" on storage.objects;
create policy "Users can update or delete their own card photos"
  on storage.objects for delete
  using (bucket_id = 'card-photos' and auth.uid() = owner);

-- 7. SUPABASE REALTIME FÜR MARKTPLATZ-TABELLEN AKTIVIEREN
do $$
begin
  begin
    alter publication supabase_realtime add table public.listings;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.profiles;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.trade_offers;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.deals;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.bulk_submissions;
  exception when duplicate_object then null;
  end;
end $$;

-- 8. POSTGREST SCHEMA-CACHE SOFORT AKTUALISIEREN
notify pgrst, 'reload schema';
