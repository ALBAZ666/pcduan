# 王天棋博客后台管理系统

全栈博客后台管理系统，支持首页信息编辑、风景图轮播管理、工作日报 CRUD。

## 技术栈

### 前端 (frontend/)

| 技术 | 说明 |
|------|------|
| React 19 | UI 框架 |
| React Router 6 | 路由管理 |
| Vite 8 | 构建工具 |
| TailwindCSS 4 | 样式方案 |
| Axios | HTTP 请求 |
| @dnd-kit | 拖拽排序 |

### 后端 (backend/)

| 技术 | 说明 |
|------|------|
| FastAPI 0.115 | Web 框架 |
| SQLAlchemy 2.0 | ORM |
| SQLite | 数据库 |
| JWT (python-jose) | 身份认证 |
| Passlib + bcrypt | 密码加密 |

## 功能概览

- 🔐 **JWT 认证** — 登录 / 登出 / 修改密码
- 🏠 **首页管理** — 编辑姓名、简介、标签，实时预览移动端效果
- 🖼️ **风景图管理** — 上传 / 删除图片，拖拽排序
- 📋 **日报管理** — 日报 CRUD，分页 + 关键词搜索 + 日期筛选

## 快速开始

### 1. 启动后端

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

后端启动后访问 http://localhost:8000/docs 查看 API 文档。

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端启动后访问 http://localhost:5173 。

> 开发环境下 Vite 已配置代理，前端 `/api` 和 `/uploads` 请求会自动转发到后端 `localhost:8000`。

### 默认账号

| 用户名 | 密码 |
|--------|------|
| admin | admin123 |

## 项目结构

```
pcduan/
├── backend/                 # FastAPI 后端
│   ├── app/
│   │   ├── main.py          # 应用入口、路由注册
│   │   ├── database.py      # SQLite 连接配置
│   │   ├── models.py        # 数据模型 (HomeProfile, SceneryImage, DailyReport)
│   │   ├── schemas.py       # Pydantic 请求/响应模型
│   │   ├── auth.py          # JWT 生成与验证
│   │   └── routers/
│   │       ├── auth.py      # 登录 / 改密
│   │       ├── home.py      # 首页信息 CRUD
│   │       ├── scenery.py   # 风景图上传 / 删除 / 排序
│   │       └── reports.py   # 日报 CRUD + 搜索分页
│   └── requirements.txt
│
└── frontend/                # React 前端
    ├── src/
    │   ├── App.jsx          # 路由配置 + 登录守卫
    │   ├── main.jsx         # 入口
    │   ├── components/
    │   │   └── Sidebar.jsx  # 侧边导航栏
    │   ├── pages/
    │   │   ├── LoginPage.jsx      # 登录页
    │   │   ├── HomeEditPage.jsx   # 首页编辑 + 移动端预览
    │   │   ├── SceneryPage.jsx    # 风景图管理
    │   │   ├── ReportsPage.jsx    # 日报列表
    │   │   ├── ReportNewPage.jsx  # 新建日报
    │   │   └── ReportEditPage.jsx # 编辑日报
    │   └── utils/
    │       ├── api.js        # Axios 实例 + 拦截器
    │       └── auth.jsx      # AuthContext 认证状态管理
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 页面路由

| 页面 | 路径 | 说明 |
|------|------|------|
| 登录 | `/login` | 管理员登录 |
| 首页管理 | `/home-edit` | 编辑个人信息 + 手机端实时预览 |
| 风景图管理 | `/scenery` | 上传 / 拖拽排序 / 删除 |
| 日报列表 | `/reports` | 分页 + 搜索 + 日期筛选 |
| 新建日报 | `/reports/new` | 创建日报 |
| 编辑日报 | `/reports/:id/edit` | 编辑已有日报 |
