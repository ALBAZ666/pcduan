from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.schemas import LoginRequest, TokenResponse
from app.auth import (
    authenticate_user,
    change_password,
    create_access_token,
    get_current_user,
)

router = APIRouter()


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """管理员登录"""
    if not authenticate_user(req.username, req.password, db):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误"
        )

    token = create_access_token(data={"sub": req.username})
    return TokenResponse(access_token=token, token_type="bearer")


@router.post("/change-password")
def change_admin_password(
    req: ChangePasswordRequest,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_user),
):
    """修改管理员密码（需已登录）"""
    if len(req.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="新密码长度不能少于6位"
        )

    if not change_password(username, req.old_password, req.new_password, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="旧密码错误"
        )

    return {"message": "密码修改成功"}
