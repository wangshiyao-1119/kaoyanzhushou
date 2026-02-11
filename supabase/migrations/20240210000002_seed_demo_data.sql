-- 1. Ensure Tables Exist (Safe Creation)
create table if not exists public.universities (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  location text,
  level text, -- '985', '211', 'Normal'
  tags text[], 
  logo_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.adjustment_info (
  id uuid default uuid_generate_v4() primary key,
  uni_id uuid references public.universities(id) on delete cascade not null,
  major_name text not null,
  major_code text,
  degree_type text,
  score_req jsonb, -- e.g. {"total": 300}
  status text default 'Available',
  raw_link text,
  content_summary text,
  last_updated timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Insert Demo Universities
insert into public.universities (id, name, location, level, tags, logo_url) values 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '清华大学', '北京', '985', array['Double First Class', 'C9'], 'https://moe.edu.cn/img/70_1.png'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '北京大学', '北京', '985', array['Double First Class', 'C9'], 'https://moe.edu.cn/img/70_2.png'),
  ('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '复旦大学', '上海', '985', array['Double First Class', 'C9'], 'https://moe.edu.cn/img/70_3.png'),
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '苏州大学', '江苏', '211', array['Double First Class'], 'https://moe.edu.cn/img/70_4.png'),
  ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', '上海大学', '上海', '211', array['Double First Class'], 'https://moe.edu.cn/img/70_5.png'),
  ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', '深圳大学', '广东', 'Normal', array['Local High Level'], 'https://moe.edu.cn/img/70_6.png'),
  ('00eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', '燕山大学', '河北', 'Normal', array['Key Provincial'], 'https://moe.edu.cn/img/70_7.png')
on conflict (id) do nothing;

-- 3. Insert Demo Adjustment Info (Linked to above Universities)
insert into public.adjustment_info (uni_id, major_name, major_code, degree_type, score_req, status, content_summary) values
  -- 清华 (High requirement)
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '计算机科学与技术', '081200', '学硕', '{"total": 380, "english": 60}', '名额紧张', '仅接收校内调剂或极其优秀的校外考生。'),
  -- 北京大学 (High requirement)
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '软件工程', '083500', '专硕', '{"total": 370, "english": 55}', '接收预调剂', '欢迎双一流高校考生报名。'),
  -- 苏州大学 (Medium requirement)
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '人工智能', '085400', '专硕', '{"total": 330, "english": 50}', '调剂系统开放中', '名额较多，欢迎报考。'),
  -- 上海大学 (Medium requirement)
  ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', '通信工程', '081000', '学硕', '{"total": 320, "english": 45}', '调剂系统开放中', '主要接收相近专业考生。'),
  -- 深圳大学 (Flexible)
  ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', '电子信息', '085400', '专硕', '{"total": 300}', '接收预调剂', '非全日制名额充足。'),
  -- 燕山大学 (Low requirement)
  ('00eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', '机械工程', '080200', '学硕', '{"total": 290}', '调剂系统开放中', '过A区线即可报名。');
