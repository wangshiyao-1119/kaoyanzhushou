-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Universities Table
create table public.universities (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  location text,
  level text, -- '985', '211', 'Normal', etc.
  tags text[], -- Array of strings for tags like "Double First Class"
  logo_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Adjustment Info Table (The core data scraped)
create table public.adjustment_info (
  id uuid default uuid_generate_v4() primary key,
  uni_id uuid references public.universities(id) on delete cascade not null,
  major_name text not null,
  major_code text, -- e.g., '081200'
  degree_type text, -- 'Master of Science' (学硕) or 'Professional Master' (专硕)
  score_req jsonb, -- e.g. {"total": 300, "politics": 50, ...}
  status text default 'Available', -- 'Available', 'Closed', 'Plan'
  raw_link text,
  content_summary text,
  last_updated timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Users Profile Extension (Extends Supabase Auth)
-- Note: 'users' table is managed by Supabase Auth, we usually create a 'profiles' table linked to auth.users
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nickname text,
  avatar_url text,
  target_major_code text,
  scores jsonb, -- {"total": 290, "politics": 60, ...}
  is_vip boolean default false,
  updated_at timestamp with time zone
);

-- 4. Discussion/Community Table
create table public.community_posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  uni_id uuid references public.universities(id), -- Optional: link to a specific university
  content text not null,
  likes_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. RLS Policies (Security)
alter table public.universities enable row level security;
alter table public.adjustment_info enable row level security;
alter table public.profiles enable row level security;
alter table public.community_posts enable row level security;

-- Public read access for universities and adjustment info
create policy "Universities are viewable by everyone" on public.universities for select using (true);
create policy "Adjustment info is viewable by everyone" on public.adjustment_info for select using (true);

-- User profile policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Community policies
create policy "Posts are viewable by everyone" on public.community_posts for select using (true);
create policy "Authenticated users can create posts" on public.community_posts for insert with check (auth.role() = 'authenticated');

-- 6. Intelligent Matching View
create or replace view public.user_matches as
select
  p.id as user_id,
  ai.id as adjustment_id,
  u.name as uni_name,
  ai.major_name,
  ai.score_req,
  -- Simple matching logic demonstration (can be complexified)
  (
    case 
      when (p.scores->>'total')::int >= (ai.score_req->>'total')::int then 80
      else 0 
    end +
    case
      when u.level = '985' then 20
      when u.level = '211' then 10
      else 5
    end
  ) as match_score
from public.profiles p
cross join public.adjustment_info ai
join public.universities u on ai.uni_id = u.id
where p.target_major_code is null or ai.major_code like substring(p.target_major_code, 1, 4) || '%';
