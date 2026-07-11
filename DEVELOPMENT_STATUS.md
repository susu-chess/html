# 开发状态报告

> 智能产品官网管理系统 — Smart Products Official Website  
> 更新日期: 2026-07-11

---

## 项目概述

基于 Next.js 16 + Prisma 7 + PostgreSQL 构建的现代化企业官网管理系统，主营智能擦窗机和除草机产品。支持中英双语（zh-CN / en），包含完整的前台展示、后台管理和 REST API。

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | Next.js 16.2.10 (App Router + Turbopack) |
| UI 库 | React 19.2.4 + TailwindCSS v4 + shadcn/ui |
| 国际化 | next-intl v4.13.2 |
| 动画 | Framer Motion 12.42 |
| 表单 | React Hook Form 7.81 + Zod 4.4 |
| 数据获取 | TanStack Query 5.101 |
| 富文本 | react-quill-new 3.8 |
| 后端 | Next.js API Routes |
| ORM | Prisma 7.8 |
| 数据库 | PostgreSQL 16 |
| 认证 | JWT + bcryptjs |
| 部署 | Docker + Nginx |

---

## 当前阶段: Phase 10 完成 ✓

**国际化 (i18n)** — 中英双语支持已上线。

---

## 已完成功能

### 前台页面 (9 页, 双语)

| 路由 | 中文 | 英文 |
|------|------|------|
| `/zh-CN` | 首页 | ✅ |
| `/en` | — | Homepage |
| `/zh-CN/products` | 产品中心 | ✅ |
| `/en/products` | — | Products |
| `/zh-CN/products/[slug]` | 产品详情 | ✅ |
| `/zh-CN/news` | 新闻资讯 | ✅ |
| `/zh-CN/news/[slug]` | 新闻详情 | ✅ |
| `/zh-CN/downloads` | 下载中心 | ✅ |
| `/zh-CN/about` | 关于我们 | ✅ |
| `/zh-CN/contact` | 联系我们 | ✅ |
| `/zh-CN/search` | 搜索 | ✅ |

- ✅ 语言切换器 (LocaleSwitcher) — 顶部导航栏右侧
- ✅ SSG 预渲染所有 locale 变体
- ✅ 首页 + 关于我们页面完整双语翻译
- ✅ 产品列表/详情页完整双语翻译（Phase 9a）
- ✅ 新闻列表/详情页完整双语翻译（Phase 9b）
- ✅ 下载中心/联系我们/搜索页完整双语翻译（Phase 9c）
- ✅ 产品/新闻/下载/联系页面数据通过 API locale 参数动态切换

### 后台管理 (14 页)

| 页面 | 功能 |
|------|------|
| `/admin/login` | 管理员登录 |
| `/admin/dashboard` | 数据仪表盘 |
| `/admin/products` | 产品列表 (CRUD) |
| `/admin/products/new` | 新增产品 |
| `/admin/products/[id]` | 编辑产品 |
| `/admin/news` | 新闻列表 (CRUD) |
| `/admin/news/new` | 新增新闻 |
| `/admin/news/[id]` | 编辑新闻 |
| `/admin/banners` | Banner 管理 |
| `/admin/downloads` | 下载管理 |
| `/admin/uploads` | 文件上传管理 |
| `/admin/messages` | 留言管理 |
| `/admin/contacts` | 联系我们管理 |
| `/admin/admins` | 管理员账号管理 |
| `/admin/roles` | 角色权限管理 |
| `/admin/settings` | 网站设置 |
| `/admin/logs` | 系统日志 (操作日志 + 访问日志) |

### API 端点 (25+)

**Admin API** (`/api/admin/*`) — JWT 认证:
- `auth/login` / `auth/logout` / `auth/me`
- `products` / `products/[id]` (GET list, POST create, PUT update, DELETE soft)
- `news` / `news/[id]` (同上)
- `downloads` / `downloads/[id]`
- `banners` / `banners/[id]`
- `contacts`, `messages` / `messages/[id]`
- `admins` / `admins/[id]`
- `roles` / `roles/[id]`
- `settings`, `upload`
- `logs/operations`, `logs/visits`

**Public API** (`/api/public/*`) — 无需认证, 支持 `?locale=en`:
- `products` / `products/[slug]`
- `news` / `news/[slug]`
- `downloads` / `downloads/[id]/download`
- `banners`, `contact`, `search`, `sitemap`

### 国际化基础设施

| 组件 | 说明 |
|------|------|
| `src/i18n/routing.ts` | 路由配置 (zh-CN, en) |
| `src/i18n/request.ts` | 请求消息加载 |
| `src/i18n/navigation.ts` | 类型安全导航 (Link, useRouter, etc.) |
| `src/lib/i18n-helpers.ts` | 字段本地化工具函数 |
| `messages/zh-CN.json` | 中文翻译 (242 keys, 16 namespaces) |
| `messages/en.json` | 英文翻译 |
| `src/components/frontend/LocaleSwitcher.tsx` | 语言切换组件 |
| `src/proxy.ts` | 合并 locale middleware + admin auth guard |

### 认证系统

- JWT token 签发和验证
- bcrypt 密码哈希
- Proxy 中间件保护 `/api/admin/*` (Bearer token) 和 `/admin/*` (cookie)
- 角色权限系统 (SUPER_ADMIN / ADMIN / EDITOR)

### SEO

- `robots.ts` — 自动生成 robots.txt
- 多语言 sitemap (hreflang alternates)
- `/zh-CN/*` + `/en/*` URL 结构

---

## 数据库结构

### 12 个模型, 22 个英文字段

| 模型 | 字段 | 英文字段 |
|------|------|----------|
| Role | id, name, label, description, permissions | — |
| Admin | id, username, email, password, avatar, roleId, isActive | — |
| Category | id, name, slug, type, parentId, sort, isActive | nameEn, descriptionEn |
| Product | id, name, slug, type, categoryId, model, brand, price, specs, features, scenarios, videoUrl, thumbnail, images, isActive, isRecommended, isHot, sort, viewCount | nameEn, descriptionEn, contentEn, specsEn, featuresEn, scenariosEn |
| DownloadFile | id, name, fileUrl, fileType, fileSize, categoryId, productId, downloadCount, isActive, sort | nameEn, descriptionEn |
| UploadFile | id, filename, originalName, mimeType, fileSize, fileUrl, filePath | — |
| Banner | id, title, imageUrl, linkUrl, isActive, sort, position | titleEn, descriptionEn |
| News | id, title, slug, summary, content, thumbnail, categoryId, status, isTop, viewCount, publishedAt | titleEn, summaryEn, contentEn |
| Contact | id, companyName, address, phone, email, workingHours, mapCoordinates, qrCodeUrl | companyNameEn, addressEn, workingHoursEn |
| Message | id, name, email, phone, company, content, isRead, isReplied | — |
| SiteSetting | id, key, value, description | — |
| VisitLog | id, ip, path, userAgent, referer, userId | — |
| OperationLog | id, adminId, action, target, targetId, detail, ip | — |

### 种子数据

- 3 角色, 2 管理员
- 7 分类, 6 产品, 6 新闻
- 4 下载文件, 3 Banner
- 4 留言, 8 站点设置

---

## Git 历史

```
7b63a5e Phase 10: admin bilingual editing — Product + News forms
f30c8e4 Phase 9c: translate contact + downloads + search pages
f122314 Phase 9a-b: translate products + news pages
dcfe05f Fix: cross-namespace useTranslations in homepage
d64ad10 Phase 8 completion: homepage + about page i18n, English DB data
1fda9d2 Fix: exclude API paths from locale middleware in proxy.ts
9637ed5 Phase 8 continued: seed English content, API locale support
80ddb41 Phase 8: i18n internationalization
d2ac6a1 Fix seed, proxy auth, add placeholder images
e702fba Update lint script for Next.js 16 compatibility
a858896 Migrate middleware to proxy (Next.js 16 convention)
2a1fd11 Initial commit: 智能产品官网管理系统
```

---

## 构建状态

```
npm run build → ✓ Compiled successfully
TypeScript      → ✓ OK
Routes          → 35 routes (SSG + SSR + Static)
Proxy           → ✓ (locale + admin auth)
Errors          → 0
Warnings        → 0
```

---

## 快速启动

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量 (已配置)
# .env 中 DATABASE_URL 指向 PostgreSQL

# 3. 初始化数据库
npx prisma db push --accept-data-loss
npx prisma generate
DATABASE_URL="postgresql://postgres:password@localhost:5432/smart_products?schema=public" npx tsx prisma/seed.ts

# 4. 启动开发服务器
npm run dev

# 5. 访问
# 前台中文: http://localhost:3000/zh-CN
# 前台英文: http://localhost:3000/en
# 后台管理: http://localhost:3000/admin/login
#   登录: admin / admin123
```

---

## 下一步计划

### Phase 9: 前台页面完整翻译 ✅
- ✅ 产品列表/详情页使用 `useTranslations()`
- ✅ 新闻列表/详情页使用 `useTranslations()`
- ✅ 下载中心/搜索/联系页面使用 `useTranslations()`

### Phase 10: 后台管理英文编辑 ✅
- ✅ Product 新增/编辑表单添加英文输入
- ✅ News 新增表单添加英文输入

### Phase 11: 构建验证 ✅
- ✅ `npm run build` — 35 routes, 0 errors, 0 warnings

### Phase 12: 优化 & 发布 (待开始)
- 响应式优化
- 性能优化 (图片懒加载, Bundle 分析)
- 生产环境部署 (Docker)
- 实际产品图片上传
- 域名和 HTTPS 配置
