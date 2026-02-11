# 考研调剂助手 - 项目规划交付方案

基于您的需求，我已经完成了 CTO 角色的项目初期规划工作。本方案旨在为您交付一份完整、可落地的技术路线图，以便我们后续进入实际开发阶段。

## 已交付文档 (Current Deliverables)

我为您准备了以下三份核心文档，已保存在项目脑库中：

1.  **[技术分析与难点分析](file:///Users/wangshiyao/.gemini/antigravity/brain/a761a145-4d40-4e3a-8c24-2154b063ea85/technical_analysis.md)**：详细拆解了数据抓取、智能匹配算法、社会化功能的技术实现逻辑与潜在挑战。
2.  **[功能开发工作流](file:///Users/wangshiyao/.gemini/antigravity/brain/a761a145-4d40-4e3a-8c24-2154b063ea85/development_workflow.md)**：将项目分为五个阶段，明确了从 MVP（最小可行性产品）到全功能版本的交付节奏。
3.  **[技术架构文档](file:///Users/wangshiyao/.gemini/antigravity/brain/a761a145-4d40-4e3a-8c24-2154b063ea85/technical_architecture.md)**：定义了基于 Supabase 的 Serverless 架构、数据库模型设计以及 AI 赋能的数据流转链路。

## 下一步计划 (Proposed Next Steps)

在您审核完上述文档后，我们建议按以下步骤启动开发：

### 第一步：后端环境搭建 (Supabase 初始化)
*   **任务**：配置 Supabase 项目，创建用户认证系统。
*   **文件修改/创建**：
    *   `[NEW] migrations/init.sql`: 初始化数据库表（`universities`, `adjustment_info`, `users`）。
    *   `[MODIFY] .env.local`: 配置 Supabase 连接凭证。

### 第二步：核心数据填充 (数据抓取与 AI 解析)
*   **任务**：编写基础爬虫脚本并集成 LLM 解析，实现首批调剂信息的入库。

### 第三步：前端与后端链路调通
*   **任务**：将现有的 React 前端代码中 mock 数据替换为 Supabase 实时 API 调用。

## 验证计划 (Verification Plan)

### 自动化测试
*   运行 `npm run dev` 确保前端渲染无误。
*   通过 Supabase Dashboard 验证 SQL 视图（Matching View）的逻辑正确性。

### 手动验证
*   注册新账号，填写分数，验证主页是否能过滤并弹出对应的院校列表。
*   在社区板块发布一条测试评论，验证数据是否能持久化。
