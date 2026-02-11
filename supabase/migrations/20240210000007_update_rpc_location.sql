-- Update get_recommendations RPC to include location
-- We must drop the function first because the return type (columns) has changed
drop function if exists public.get_recommendations(text, int, int, int);

create or replace function public.get_recommendations(
  filter_major_prefix text,
  user_total_score int,
  user_english_score int,
  user_politics_score int
)
returns table (
  id uuid,
  uni_name text,
  major_name text,
  major_code text,
  logo_url text,
  tags text[],
  level text,
  location text,
  match_score int,
  status text,
  updated_at timestamptz
) 
language plpgsql
as $$
begin
  return query
  select 
    ai.id,
    u.name as uni_name,
    ai.major_name,
    ai.major_code,
    u.logo_url,
    u.tags,
    u.level,
    u.location,
    (
      -- 1. Base Score
      60 +
      -- 2. Total Score Buffer Reward
      (case 
         when ai.score_req->>'total' is null then 0
         when user_total_score >= (ai.score_req->>'total')::int + 20 then 20
         when user_total_score >= (ai.score_req->>'total')::int + 10 then 10
         when user_total_score >= (ai.score_req->>'total')::int then 5
         else -100 -- Hard filter for failing line
       end) +
       -- 3. University Level Weight
       (case 
         when u.level = '985' then 15
         when u.level = '211' then 10
         when 'Double First Class' = any(u.tags) then 8
         else 0
       end)
       -- 4. English Score Check (Bonus)
       + (case when user_english_score > 70 then 5 else 0 end)
    )::int as match_score,
    ai.status,
    ai.last_updated as updated_at
  from public.adjustment_info ai
  join public.universities u on ai.uni_id = u.id
  where 
    -- Filter by Major Category (first 2 or 4 digits)
    (filter_major_prefix is null or ai.major_code like filter_major_prefix || '%')
    -- Basic hard filter: Total score must meet requirement (if exists)
    and (
      ai.score_req->>'total' is null 
      or user_total_score >= (ai.score_req->>'total')::int
    )
  order by match_score desc
  limit 50;
end;
$$;
