-- Add details JSONB column to adjustment_info for rich metadata
alter table public.adjustment_info 
add column if not exists details jsonb default '{}'::jsonb;

-- Example structure for 'details':
-- {
--   "quota": "10",
--   "ratio": "1:1.2",
--   "english_req": "CET-6",
--   "major_req": "Computer Science or related",
--   "remarks": "Priority to students with research experience",
--   "contacts": {
--     "phone": "010-88888888",
--     "email": "yzb@example.edu.cn"
--   }
-- }
