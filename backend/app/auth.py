import os
from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminSettings

# ---------- 配置 ----------
SECRET_KEY = os.getenv("BLOG_ADMIN_SECRET", "wangtianqi-blog-secret-key-2025")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 小时

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

DEFAULT_USERNAME = "admin"
DEFAULT_PASSWORD = "admin123"


def get_password_hash(db: Session) -> str:
    """从数据库获取密码哈希，如果没有则创建一个默认的"""
    settings = db.query(AdminSettings).first()
    if settings is None:
        settings = AdminSettings(
            username=DEFAULT_USERNAME,
            password_hash=pwd_context.hash(DEFAULT_PASSWORD)
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings.password_hash


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    """验证 JWT token 并返回用户名"""
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="无效的认证令牌")
        return username
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="无效的认证令牌")


def authenticate_user(username: str, password: str, db: Session) -> bool:
    """验证用户名和密码"""
    if username != DEFAULT_USERNAME:
        return False
    password_hash = get_password_hash(db)
    return verify_password(password, password_hash)


def change_password(username: str, old_password: str, new_password: str, db: Session) -> bool:
    """修改密码，返回是否成功"""
    if not authenticate_user(username, old_password, db):
        return False

    settings = db.query(AdminSettings).first()
    if settings is None:
        return False

    settings.password_hash = pwd_context.hash(new_password)
    db.commit()
    return True
