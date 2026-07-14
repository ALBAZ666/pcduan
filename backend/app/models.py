from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, func

from app.database import Base


class HomeProfile(Base):
    """首页信息 — 单行记录"""
    __tablename__ = "home_profile"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False, default="王天棋")
    intro = Column(Text, nullable=False, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class HomeTag(Base):
    """首页标签 — 多条记录"""
    __tablename__ = "home_tags"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(30), nullable=False)
    sort_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class SceneryImage(Base):
    """风景图"""
    __tablename__ = "scenery_images"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_name = Column(String(255), nullable=False)
    sort_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class DailyReport(Base):
    """日报"""
    __tablename__ = "daily_reports"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String(20), nullable=False, unique=True, comment="日期 YYYY-MM-DD")
    progress = Column(Text, nullable=False, default="", comment="今日进度")
    actual = Column(Text, nullable=False, default="", comment="实际情况")
    learning = Column(Text, nullable=False, default="", comment="学习内容")
    plan = Column(Text, nullable=False, default="", comment="下一日计划")
    status = Column(String(20), nullable=False, default="draft", comment="draft | published")
    summary = Column(String(200), nullable=False, default="", comment="摘要（从progress截取）")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AdminSettings(Base):
    """管理员设置 — 单行记录，存密码哈希"""
    __tablename__ = "admin_settings"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=False, default="admin")
    password_hash = Column(String(255), nullable=False)
