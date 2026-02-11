-- Fix missing profiles for existing users
insert into public.profiles (id, nickname, avatar_url)
select id, '研友' || substring(id::text, 1, 4), 'https://picsum.photos/seed/' || id || '/100/100'
from auth.users
where id not in (select id from public.profiles)
on conflict (id) do nothing;
