from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import HomeProfile, HomeTag
from app.schemas import HomeProfileResponse, HomeProfileUpdate, TagItem
from app.auth import get_current_user

router = APIRouter()


def _get_profile(db: Session) -> HomeProfile:
    """获取或创建唯一的首页记录"""
    profile = db.query(HomeProfile).first()
    if profile is None:
        profile = HomeProfile(name="王天棋", intro="")
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@router.get("", response_model=HomeProfileResponse)
def get_home(db: Session = Depends(get_db)):
    """获取首页信息（公开接口）"""
    profile = _get_profile(db)
    tags = db.query(HomeTag).order_by(HomeTag.sort_order).all()
    return HomeProfileResponse(
        id=profile.id,
        name=profile.name,
        intro=profile.intro,
        tags=[TagItem(id=t.id, name=t.name) for t in tags],
    )


@router.put("", response_model=HomeProfileResponse)
def update_home(
    data: HomeProfileUpdate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """更新首页信息（需登录）"""
    profile = _get_profile(db)

    # 更新基本信息
    profile.name = data.name
    profile.intro = data.intro

    # 更新标签：先删除旧的，再插入新的
    db.query(HomeTag).delete()
    for i, tag_name in enumerate(data.tags):
        tag = HomeTag(name=tag_name.strip(), sort_order=i)
        db.add(tag)

    db.commit()
    db.refresh(profile)

    tags = db.query(HomeTag).order_by(HomeTag.sort_order).all()
    return HomeProfileResponse(
        id=profile.id,
        name=profile.name,
        intro=profile.intro,
        tags=[TagItem(id=t.id, name=t.name) for t in tags],
    )
