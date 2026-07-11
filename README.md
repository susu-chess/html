# 智能产品官网管理系统

> 企业官网 + 产品展示 + 下载中心 + 新闻资讯 + 后台管理系统

基于 Next.js 16 + Prisma 7 + PostgreSQL 构建的现代化企业官网，主营智能擦窗机和除草机产品。

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | Next.js 16 (App Router + Turbopack) |
| UI 库 | React 19 + TailwindCSS v4 + shadcn/ui |
| 动画 | Framer Motion |
| 表单 | React Hook Form + Zod |
| 数据获取 | TanStack Query |
| 后端 | Next.js API Routes |
| ORM | Prisma 7 |
| 数据库 | PostgreSQL 16 (兼容 MySQL) |
| 认证 | JWT + bcryptjs |
| 部署 | Docker + Nginx |

## 快速开始

### 1. 克隆 & 安装

```bash
git clone <repo-url>
cd html
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 配置数据库连接和 JWT 密钥
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 推送 schema 到数据库
npm run db:push

# 填充种子数据
npm run db:seed
```

### 4. 启动开发服务器

```bash
npm run dev
# 访问 http://localhost:3000
```

## 登录信息（开发环境）

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 超级管理员 | admin | admin123 |
| 编辑 | editor | admin123 |

后台地址：http://localhost:3000/admin/login

## Docker 部署

```bash
# 配置环境变量
cp .env.example .env

# 构建并启动所有服务
docker-compose up -d

# 运行数据库迁移
docker-compose exec app npx prisma migrate deploy

# 填充种子数据
docker-compose exec app npx prisma db seed
```

## 项目结构

```
html/
├── src/
│   ├── app/
│   │   ├── (frontend)/        # 前台页面
│   │   ├── admin/             # 后台管理页面
│   │   └── api/               # API Routes
│   ├── components/
│   │   ├── ui/                # shadcn/ui 组件
│   │   ├── frontend/          # 前台业务组件
│   │   └── admin/             # 后台业务组件
│   ├── hooks/                 # 自定义 Hooks
│   ├── lib/                   # 工具库
│   │   ├── auth/              # JWT + bcrypt
│   │   └── db/                # Prisma Client
│   ├── types/                 # TypeScript 类型
│   └── middleware.ts          # 认证中间件
├── prisma/
│   ├── schema.prisma          # 数据模型
│   └── seed.ts                # 种子数据
├── docker/
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── .env.example
```

## 数据库表

| 表名 | 说明 |
|------|------|
| Role | 角色权限 |
| Admin | 管理员 |
| Category | 分类（自引用） |
| Product | 产品 |
| DownloadFile | 下载文件 |
| UploadFile | 上传文件 |
| Banner | 轮播图 |
| News | 新闻资讯 |
| Contact | 联系信息 |
| Message | 用户留言 |
| SiteSetting | 网站设置 |
| VisitLog | 访问日志 |
| OperationLog | 操作日志 |

## API 端点

- 后台 API: `/api/admin/*` (需要 JWT 认证)
- 公开 API: `/api/public/*` (无需认证)

详见架构设计文档。

## 部署平台

- ✅ Docker Compose (推荐)
- ✅ Vercel
- ✅ 自托管服务器 (Ubuntu + Nginx)

## License

MIT
