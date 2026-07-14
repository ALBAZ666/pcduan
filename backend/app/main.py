from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.database import engine, Base
from app.routers import auth, home, scenery, reports

# 创建所有数据库表
Base.metadata.create_all(bind=engine)

# 创建 uploads 目录
os.makedirs("uploads", exist_ok=True)

app = FastAPI(title="王天棋博客后台管理系统", version="1.0.0")

# CORS 配置 — 允许前端（任意来源在开发阶段）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 挂载静态文件目录（用于访问上传的风景图）
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# 注册路由
app.include_router(auth.router, prefix="/api/auth", tags=["认证"])
app.include_router(home.router, prefix="/api/home", tags=["首页管理"])
app.include_router(scenery.router, prefix="/api/scenery", tags=["风景图管理"])
app.include_router(reports.router, prefix="/api/reports", tags=["日报管理"])


@app.get("/")
def root():
    return {"message": "王天棋博客后台管理 API", "version": "1.0.0"}
