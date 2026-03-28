# Ohbug Dashboard — 技术架构

## 项目概述

Ohbug Dashboard 是一个开源的前端错误监控平台，包含事件上报、Issue 聚合、告警通知、SourceMap 解析、用户行为追踪等功能。

## 技术栈

| 层级                | 技术                                                | 说明                                                                               |
| ------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **前端框架**        | [TanStack Start](https://tanstack.com/start)        | 基于 Vinxi 的全栈 React 框架                                                       |
| **路由**            | [TanStack Router](https://tanstack.com/router)      | 类型安全的文件路由                                                                 |
| **API 层**          | [oRPC](https://orpc.dev/)                           | 类型安全的 RPC 框架                                                                |
| **数据获取**        | [TanStack Query](https://tanstack.com/query)        | 通过 [oRPC 集成](https://orpc.dev/docs/integrations/tanstack-query) 自动生成 hooks |
| **状态管理**        | [Zustand](https://zustand.docs.pmnd.rs/)            | 轻量级客户端状态管理                                                               |
| **认证**            | [Better Auth](https://better-auth.com/)             | Email/Password + GitHub OAuth，Drizzle adapter                                     |
| **ORM**             | [Drizzle ORM](https://orm.drizzle.team/)            | 类型安全的 SQL ORM                                                                 |
| **数据库**          | PostgreSQL                                          | 主数据库                                                                           |
| **后端 (事件上报)** | [Hono](https://hono.dev/)                           | 轻量级 HTTP 框架，处理 SDK 事件上报 + SourceMap 上传                               |
| **消息队列**        | [BullMQ](https://docs.bullmq.io/)                   | 基于 Redis 的任务队列                                                              |
| **定时任务**        | [node-cron](https://github.com/node-cron/node-cron) | 过期数据清理                                                                       |
| **UI 组件**         | Radix UI + Tailwind CSS                             | shadcn/ui 风格组件库                                                               |
| **表单**            | React Hook Form + Zod                               | 类型安全的表单验证                                                                 |
| **构建工具**        | Vite+ (vp)                                          | 统一工具链                                                                         |
| **包管理**          | pnpm                                                | monorepo workspace                                                                 |

## 架构

```
┌─────────────────────────────────────────────────────────────┐
│  TanStack Start (packages/web)                              │
│                                                             │
│  app/                                                       │
│    routes/                                                  │
│      ├── api/auth/$.ts              Better Auth handler     │
│      ├── api/rpc/$.ts               oRPC adapter            │
│      ├── __root.tsx                  根布局                  │
│      ├── _authed.tsx                 认证守卫 (beforeLoad)   │
│      ├── _authed/index.tsx           首页 (项目列表)         │
│      ├── _authed/create-project.tsx  创建项目                │
│      ├── _authed/$projectId.tsx      项目布局                │
│      ├── _authed/$projectId/                                │
│      │     ├── issues/               Issue 列表 + 详情      │
│      │     ├── feedbacks/            用户反馈                │
│      │     ├── alerts/               告警规则                │
│      │     ├── metrics.tsx           性能指标                │
│      │     ├── releases/             版本管理 + SourceMap    │
│      │     ├── users/                事件用户                │
│      │     ├── settings.tsx          项目设置                │
│      │     ├── profile.tsx           个人资料                │
│      │     └── mock.tsx              测试页面                │
│      └── auth/signin.tsx             登录页                  │
│                                                             │
│    server/                                                  │
│      ├── orpc.ts                    oRPC router 定义         │
│      ├── procedures/                                        │
│      │     ├── project.ts           项目 CRUD               │
│      │     ├── issue.ts             Issue 查询/删除          │
│      │     ├── event.ts             事件查询                 │
│      │     ├── alert.ts             告警规则 CRUD            │
│      │     ├── feedback.ts          反馈查询                 │
│      │     ├── metric.ts            指标查询                 │
│      │     ├── release.ts           版本查询                 │
│      │     ├── user.ts              用户管理                 │
│      │     └── view.ts              PV/UV 查询              │
│      ├── auth.ts                    Better Auth 配置         │
│      └── middleware.ts              认证中间件               │
│                                                             │
│    lib/                                                     │
│      ├── orpc.ts                    oRPC client + Query      │
│      └── auth-client.ts            Better Auth client        │
│                                                             │
│    components/                      UI 组件 (Radix + TW)    │
│    store/                           Zustand store            │
└─────────────────────────────────────────────────────────────┘
                        │
                        │ 共享 packages/db
                        │
┌───────────────────────┴─────────────────────────────────────┐
│  Hono Server (packages/server)                              │
│                                                             │
│  仅处理 Ohbug SDK 的事件上报，不处理 Dashboard UI 请求       │
│                                                             │
│  src/                                                       │
│    ├── index.ts                     Hono app 入口           │
│    ├── routes/                                              │
│    │     ├── report.ts              POST /report 事件上报   │
│    │     └── source-map.ts          POST /source-map 上传   │
│    ├── workers/                                             │
│    │     ├── event.worker.ts        事件处理 (BullMQ)       │
│    │     ├── alert.worker.ts        告警判定 + 通知         │
│    │     └── source-map.worker.ts   SourceMap 存储          │
│    ├── cron/                                                │
│    │     └── cleanup.ts             过期数据清理 (node-cron) │
│    └── lib/                                                 │
│          ├── report-core.ts         事件聚合逻辑            │
│          └── alert-core.ts          告警规则引擎            │
└─────────────────────────────────────────────────────────────┘
                        │
              ┌─────────┴─────────┐
              │   PostgreSQL      │
              │   Redis           │
              └───────────────────┘
```

## Monorepo 结构

```
ohbug-dashboard/
├── packages/
│   ├── db/                  共享数据库层
│   │   ├── src/
│   │   │   ├── schema.ts    Drizzle 表定义 (所有 model)
│   │   │   ├── relations.ts Drizzle 关系定义
│   │   │   └── index.ts     Drizzle client 导出
│   │   ├── drizzle.config.ts
│   │   └── migrations/
│   │
│   ├── web/                 TanStack Start 前端应用
│   │   ├── app/
│   │   │   ├── routes/      页面路由
│   │   │   ├── server/      oRPC procedures + auth + middleware
│   │   │   ├── lib/         oRPC client + auth client + utils
│   │   │   ├── components/  UI 组件
│   │   │   ├── store/       Zustand store
│   │   │   ├── router.tsx   TanStack Router 配置
│   │   │   ├── client.tsx   客户端入口
│   │   │   └── ssr.tsx      SSR 入口
│   │   ├── public/
│   │   └── package.json
│   │
│   ├── server/              Hono 事件上报服务
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── common/              共享工具和类型
│   │   └── src/
│   │       ├── index.ts
│   │       └── interfaces/  业务类型定义
│   │
│   └── config/              运行时配置读取
│       └── src/
│
├── docker-compose.yml
├── docker-compose.development.yml
├── AGENTS.md                本文件
└── package.json
```

## 数据流

### Dashboard 数据查询 (oRPC)

```
Browser
  → Component 调用 orpc.issue.list.useQuery({ projectId })
  → TanStack Query 管理缓存/请求
  → oRPC client POST /api/rpc/issue.list
  → TanStack Start server handler
  → oRPC router: issue.list procedure
  → Zod 校验输入
  → Drizzle 查询 PostgreSQL
  → 类型安全的响应返回到组件
```

### SDK 事件上报 (Hono)

```
Ohbug SDK
  → POST /report { apiKey, type, detail, ... }
  → Hono route handler 校验
  → BullMQ: 推入 event 队列
  → Event Worker:
      1. 聚合生成 Issue (md5 去重)
      2. 创建 Event 记录 (Drizzle)
      3. 关联 EventUser
      4. 推入 alert 队列
  → Alert Worker:
      1. 匹配告警规则 (条件 + 过滤器)
      2. 判断静默期
      3. 发送通知 (Email / Webhook)
```

### 认证流 (Better Auth)

```
登录:
  Browser → signIn.email({ email, password }) 或 signIn.social({ provider: "github" })
  → POST /api/auth/sign-in/email 或 /api/auth/sign-in/social
  → Better Auth 处理认证 + 创建 session
  → Set cookie → 返回 session

页面守卫:
  TanStack Router _authed layout → beforeLoad
  → auth.api.getSession({ headers })
  → 无 session → redirect("/auth/signin")

oRPC 认证:
  oRPC middleware → 从 request headers 获取 session
  → 注入 ctx.user → procedure 可访问当前用户
```

## 数据库 Schema

使用 Drizzle ORM 定义，PostgreSQL 作为数据库。核心表：

| 表名                      | 说明                              |
| ------------------------- | --------------------------------- |
| `user`                    | 系统用户 (Better Auth 管理)       |
| `session`                 | 用户会话 (Better Auth 管理)       |
| `account`                 | OAuth 账号关联 (Better Auth 管理) |
| `verification`            | 验证 token (Better Auth 管理)     |
| `project`                 | 监控项目                          |
| `users_on_projects`       | 用户-项目关联 (多对多)            |
| `event`                   | 错误事件                          |
| `issue`                   | 聚合后的问题                      |
| `event_user`              | 事件关联的终端用户                |
| `event_users_on_issues`   | 终端用户-Issue 关联               |
| `event_users_on_projects` | 终端用户-项目关联                 |
| `metric`                  | Web Vitals 性能指标               |
| `feedback`                | 用户反馈                          |
| `page_view`               | 页面浏览量                        |
| `user_view`               | 用户访问量                        |
| `alert`                   | 告警规则                          |
| `alert_event`             | 告警触发记录                      |
| `release`                 | 版本发布 (含 SourceMap)           |

## 关键约定

### oRPC Procedures

- 所有 procedure 定义在 `packages/web/app/server/procedures/` 下，按业务域拆分文件
- 每个 procedure 使用 Zod 定义输入/输出 schema
- 需要认证的 procedure 使用 `authedProcedure` (内置 session 校验中间件)
- oRPC router 在 `packages/web/app/server/orpc.ts` 中组合
- 客户端通过 `packages/web/app/lib/orpc.ts` 导出的 hooks 调用

### 路由

- TanStack Router 文件路由，`_authed` 前缀表示需要登录
- `$param` 表示动态路由参数
- 每个路由文件导出 `Route` 对象，包含 `loader` / `component` / `beforeLoad`
- 数据预取在 `loader` 中完成，通过 oRPC server-side 调用

### 认证

- Better Auth 配置在 `packages/web/app/server/auth.ts`
- 客户端在 `packages/web/app/lib/auth-client.ts`
- 支持 Email/Password 登录 + GitHub OAuth
- 不使用邮箱验证
- 密码由 Better Auth 内置 bcrypt 哈希（不使用 md5）

### 状态管理

- Zustand 仅用于客户端 UI 状态（如当前选中的项目、排序偏好）
- 服务端数据全部通过 oRPC + TanStack Query 管理
- 持久化状态使用 Zustand `persist` middleware

### Hono Server

- 仅处理来自 Ohbug SDK 的请求，不处理 Dashboard 页面请求
- 与 Web 应用共享 `packages/db` 访问同一数据库
- BullMQ 使用 Redis 作为 broker
- Worker 和 HTTP server 在同一进程中运行

### 样式

- Tailwind CSS utility-first
- 组件基于 Radix UI 原语 + shadcn/ui 模式
- 暗色/亮色主题通过 CSS 变量切换

## 开发

```bash
# 启动基础设施 (PostgreSQL + Redis)
docker-compose -f docker-compose.development.yml up -d

# 安装依赖
pnpm install

# 数据库迁移
pnpm --filter db run migrate

# 启动开发服务器 (web + server 并行)
pnpm run dev
```

## 环境变量

```env
# 数据库
DATABASE_URL=postgresql://ohbug:ohbug@localhost:5432/ohbug

# Redis
REDIS_URL=redis://localhost:6379

# Better Auth
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000

# GitHub OAuth (可选)
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```
