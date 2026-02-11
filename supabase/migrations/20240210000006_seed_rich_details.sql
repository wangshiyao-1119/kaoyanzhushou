-- Seed rich metadata for adjustments
update public.adjustment_info
set details = '{
  "quota": "15",
  "ratio": "1:1.2",
  "english_req": "CET-6 (425+)",
  "major_req": "计算机相关背景",
  "remarks": "优先考虑具有项目经验或获奖经历的考生，调剂复试包含线上机试环节。",
  "contacts": {
    "phone": "010-68912345",
    "email": "cs_admission@bit.edu.cn"
  }
}'::jsonb
where major_name like '%计算机%' or major_name like '%软件%' or major_name like '%人工智能%';

update public.adjustment_info
set details = '{
  "quota": "5",
  "ratio": "1:1.5",
  "english_req": "CET-4 通过",
  "major_req": "理学相关专业",
  "remarks": "名额有限，额满即止。请携带个人简历参加面试。",
  "contacts": {
    "phone": "021-65642222",
    "email": "yzb@fudan.edu.cn"
  }
}'::jsonb
where details = '{}'::jsonb;
