from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ==================== 认证 ====================

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ==================== 首页管理 ====================

class TagItem(BaseModel):
    id: Optional[int] = None
    name: str

    class Config:
        from_attributes = True


class HomeProfileResponse(BaseModel):
    id: int
    name: str
    intro: str
    tags: List[TagItem] = []

    class Config:
        from_attributes = True


class HomeProfileUpdate(BaseModel):
    name: str
    intro: str
    tags: List[str] = []  # 字符串列表在前端更好用


# ==================== 风景图管理 ====================

class SceneryImageResponse(BaseModel):
    id: int
    filename: str
    original_name: str
    sort_order: int
    url: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SceneryReorderRequest(BaseModel):
    """批量排序请求"""
    ids: List[int]  # 按新顺序排列的 ID 列表


# ==================== 日报管理 ====================

class DailyReportCreate(BaseModel):
    date: str  # YYYY-MM-DD
    progress: str = ""
    actual: str = ""
    learning: str = ""
    plan: str = ""
    status: str = "draft"  # draft | published


class DailyReportUpdate(BaseModel):
    date: Optional[str] = None
    progress: Optional[str] = None
    actual: Optional[str] = None
    learning: Optional[str] = None
    plan: Optional[str] = None
    status: Optional[str] = None


class DailyReportResponse(BaseModel):
    id: int
    date: str
    summary: str
    progress: str
    actual: str
    learning: str
    plan: str
    status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DailyReportListResponse(BaseModel):
    items: List[DailyReportResponse]
    total: int
    page: int
    page_size: int
