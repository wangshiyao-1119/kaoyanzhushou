-- Phase 4: Community v2 Enhancements (Consolidated)

-- 1. Ensure Profiles Table exists
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nickname text,
  avatar_url text,
  target_major_code text,
  scores jsonb, 
  is_vip boolean default false,
  updated_at timestamp with time zone default now()
);

-- 2. Ensure Community Posts Table exists
create table if not exists public.community_posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  uni_id uuid references public.universities(id), 
  content text not null,
  likes_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Add parent_id for nested replies
alter table public.community_posts 
add column if not exists parent_id uuid references public.community_posts(id) on delete cascade;

-- 4. Create post_likes table
create table if not exists public.post_likes (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references public.community_posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(post_id, user_id)
);

-- 5. Enable RLS
alter table public.profiles enable row level security;
alter table public.community_posts enable row level security;
alter table public.post_likes enable row level security;

-- 6. RLS Policies
do $$ 
begin
  if not exists (select 1 from pg_policies where policyname = 'Profiles viewable by everyone') then
    create policy "Profiles viewable by everyone" on public.profiles for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Users can update own profile') then
    create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Posts are viewable by everyone') then
    create policy "Posts are viewable by everyone" on public.community_posts for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Authenticated users can create posts') then
    create policy "Authenticated users can create posts" on public.community_posts for insert with check (auth.role() = 'authenticated');
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Likes are viewable by everyone') then
    create policy "Likes are viewable by everyone" on public.post_likes for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'Authenticated users can like posts') then
    create policy "Authenticated users can like posts" on public.post_likes for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

-- 7. Functions & Triggers
create or replace function public.handle_post_like_change()
returns trigger as $$
begin
  if (TG_OP = 'INSERT') then
    update public.community_posts set likes_count = likes_count + 1 where id = NEW.post_id;
    return NEW;
  elsif (TG_OP = 'DELETE') then
    update public.community_posts set likes_count = likes_count - 1 where id = OLD.post_id;
    return OLD;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists on_post_like_added on public.post_likes;
create trigger on_post_like_added
  after insert on public.post_likes
  for each row execute function public.handle_post_like_change();

drop trigger if exists on_post_like_removed on public.post_likes;
create trigger on_post_like_removed
  after delete on public.post_likes
  for each row execute function public.handle_post_like_change();

-- 8. Auto-profile creation trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nickname, avatar_url)
  values (new.id, '研友' || substring(new.id::text, 1, 4), 'https://picsum.photos/seed/' || new.id || '/100/100');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
