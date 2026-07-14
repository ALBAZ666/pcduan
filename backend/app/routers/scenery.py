import os
import uuid
from typing import List

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import SceneryImage
from app.schemas import SceneryImageResponse, SceneryReorderRequest
from app.auth import get_current_user

router = APIRouter()

UPLOAD_DIR = "uploads"


@router.get("", response_model=List[SceneryImageResponse])
def list_scenery(db: Session = Depends(get_db)):
    """获取所有风景图（按 sort_order 排序）"""
    images = db.query(SceneryImage).order_by(SceneryImage.sort_order).all()
    result = []
    for img in images:
        result.append(SceneryImageResponse(
            id=img.id,
            filename=img.filename,
            original_name=img.original_name,
            sort_order=img.sort_order,
            url=f"/uploads/{img.filename}",
            created_at=img.created_at,
        ))
    return result


@router.post("/upload", response_model=SceneryImageResponse)
async def upload_scenery(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """上传风景图"""
    # 验证文件类型
    allowed_types = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="仅支持 JPG、PNG、WebP 格式的图片"
        )

    # 生成唯一文件名
    ext = os.path.splitext(file.filename)[1] or ".jpg"
    unique_name = f"{uuid.uuid4().hex}{ext}"

    # 保存文件
    file_path = os.path.join(UPLOAD_DIR, unique_name)
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    # 确定排序号：放在最后
    max_order = db.query(SceneryImage).count()
    image = SceneryImage(
        filename=unique_name,
        original_name=file.filename,
        sort_order=max_order,
    )
    db.add(image)
    db.commit()
    db.refresh(image)

    return SceneryImageResponse(
        id=image.id,
        filename=image.filename,
        original_name=image.original_name,
        sort_order=image.sort_order,
        url=f"/uploads/{image.filename}",
        created_at=image.created_at,
    )


@router.delete("/{image_id}")
def delete_scenery(
    image_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """删除风景图"""
    image = db.query(SceneryImage).filter(SceneryImage.id == image_id).first()
    if image is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="风景图不存在")

    # 删除文件
    file_path = os.path.join(UPLOAD_DIR, image.filename)
    if os.path.exists(file_path):
        os.remove(file_path)

    db.delete(image)
    db.commit()
    return {"message": "删除成功"}


@router.put("/reorder")
def reorder_scenery(
    data: SceneryReorderRequest,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """拖拽排序：传入新的 ID 顺序列表"""
    for i, img_id in enumerate(data.ids):
        image = db.query(SceneryImage).filter(SceneryImage.id == img_id).first()
        if image:
            image.sort_order = i
    db.commit()
    return {"message": "排序已更新"}
