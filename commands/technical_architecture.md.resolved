# 技术架构文档 - 考研调剂助手

本系统采用 **Serverless 云原生架构**，旨在平衡开发速度、运维成本与高峰期弹性扩展能力。

## 1. 整体架构图 (High-Level Architecture)

```mermaid
graph TD
    User((用户/小程序)) -->|HTTPS/WSS| Frontend[微信小程序 - React/Vite]
    
    subgraph "Backend (Serverless)"
        Frontend -->|Auth/SQL/Storage| Supabase[Supabase Platform]
        Supabase -->|Node.js Hooks| EdgeFunctions[Edge Functions - 逻辑校验]
        Supabase -->|Database| DB[(PostgreSQL)]
    end
    
    subgraph "Data Acquisition System"
        Crawler[分布式爬虫引擎 - Python/Playwright] -->|解析/结构化| LLM_Service[LLM Analysis Service - Gemini/GPT]
        LLM_Service -->|JSON Data| DB
    end
    
    subgraph "Matching Engine"
        DB -->|Score/Major Matching| MatchService[匹配评分算法]
        MatchService --> Frontend
    end
```

## 2. 技术栈选择 (Technology Stack)
*   **前端**：微信小程序 + React + Vite + TypeScript (当前已提供)。
*   **后端/数据库**：**Supabase** (PostgreSQL + PostgREST + Gotrue)。
    *   *选择理由*：极速开发、自带用户认证、实时数据库监听、内置 Row Level Security (RLS) 安全性。
*   **爬虫/自动化**：Python (Playwright/Scrapy)。
*   **AI 解析**：Gemini-Pro / GPT-4o-mini API。
*   **缓存**：Supabase 内置缓存 或 Redis (视规模而定)。

## 3. 核心数据模型 (Core Data Schema)

### 3.1 `users` (用户表)
| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | uuid | 用户主键 (Auth 关联) |
| `major_code` | varchar | 用户报考专业代码 |
| `scores` | jsonb | `{total, politics, english, spec1, spec2}` |
| `is_vip` | boolean | 是否开启高级匹配/推送 |

### 3.2 `universities` (院校列表)
| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | uuid | 院校主键 |
| `name` | varchar | 学校名称 |
| `level` | varchar | 985, 211, 一本, 二本等 |
| `tags` | text[] | 双一流, 自划线等 |

### 3.3 `adjustment_info` (调剂信息表)
| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | uuid | 唯一标识 |
| `uni_id` | uuid | 外键关联学校 |
| `major_name` | varchar | 专业名称 |
| `major_code` | varchar | 接收调剂的专业代码 |
| `score_req` | jsonb | 分数要求 (国家线倍数或具体分数) |
| `raw_link` | text | 公告原文链接 |
| `last_updated`| timestamp| 数据更新时间 |

## 4. 关键流程设计

### 4.1 数据流转流程
1.  **抓取**：爬虫爬取网页 -> 推送至 LLM 提取 JSON。
2.  **入库**：数据进入 `adjustment_info` 表。
3.  **计算**：Supabase Trigger 或 View 实时计算用户匹配度。
4.  **展示**：前端根据 `matching_degree` 字段降序渲染。

### 4.2 智能匹配逻辑 (SQL 逻辑)
在数据库层面使用 View 直接计算匹配：
```sql
CREATE VIEW user_matches AS
SELECT 
    u.id as user_id,
    a.id as info_id,
    (CASE WHEN u.scores->>'total' >= a.score_req->>'total_min' THEN 80 ELSE 0 END) + 
    (CASE WHEN a.level = '985' THEN 20 ELSE 10 END) as matching_score
FROM users u, adjustment_info a
WHERE u.major_code = SUBSTR(a.major_code, 1, 4); -- 初步根据学科大类匹配
```

## 5. 安全与隐私
*   使用 Supabase Auth 进行鉴权。
*   敏感数据（分数）在传输过程中通过 TLS 加密。
*   数据库开启 RLS，确保用户只能看到自己的分数，但能看到公共的调剂信息。
