from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models import DailyReport
from app.schemas import (
    DailyReportCreate,
    DailyReportUpdate,
    DailyReportResponse,
    DailyReportListResponse,
)
from app.auth import get_current_user

router = APIRouter()


def _generate_summary(text: str, max_len: int = 80) -> str:
    """从文本中生成摘要"""
    if not text:
        return ""
    text = text.strip().replace("\n", " ")
    return text[:max_len] + ("..." if len(text) > max_len else "")


@router.get("", response_model=DailyReportListResponse)
def list_reports(
    search: Optional[str] = Query(None, description="搜索关键词"),
    start_date: Optional[str] = Query(None, description="开始日期 YYYY-MM-DD"),
    end_date: Optional[str] = Query(None, description="结束日期 YYYY-MM-DD"),
    status_filter: Optional[str] = Query(None, alias="status", description="状态筛选"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """获取日报列表（分页 + 搜索 + 日期筛选）"""
    query = db.query(DailyReport)

    # 搜索：匹配日期或内容
    if search:
        keyword = f"%{search}%"
        query = query.filter(
            or_(
                DailyReport.date.like(keyword),
                DailyReport.progress.like(keyword),
                DailyReport.actual.like(keyword),
                DailyReport.learning.like(keyword),
                DailyReport.plan.like(keyword),
            )
        )

    # 日期范围筛选
    if start_date:
        query = query.filter(DailyReport.date >= start_date)
    if end_date:
        query = query.filter(DailyReport.date <= end_date)

    # 状态筛选
    if status_filter:
        query = query.filter(DailyReport.status == status_filter)

    # 总数
    total = query.count()

    # 分页 + 按日期倒序
    reports = (
        query.order_by(DailyReport.date.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = [
        DailyReportResponse(
            id=r.id,
            date=r.date,
            summary=r.summary or _generate_summary(r.progress),
            progress=r.progress,
            actual=r.actual,
            learning=r.learning,
            plan=r.plan,
            status=r.status,
            created_at=r.created_at,
            updated_at=r.updated_at,
        )
        for r in reports
    ]

    return DailyReportListResponse(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=DailyReportResponse)
def create_report(
    data: DailyReportCreate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """新建日报"""
    # 检查同日期是否已存在
    existing = db.query(DailyReport).filter(DailyReport.date == data.date).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"日期 {data.date} 的日报已存在"
        )

    report = DailyReport(
        date=data.date,
        progress=data.progress,
        actual=data.actual,
        learning=data.learning,
        plan=data.plan,
        status=data.status,
        summary=_generate_summary(data.progress),
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return DailyReportResponse(
        id=report.id,
        date=report.date,
        summary=report.summary,
        progress=report.progress,
        actual=report.actual,
        learning=report.learning,
        plan=report.plan,
        status=report.status,
        created_at=report.created_at,
        updated_at=report.updated_at,
    )


@router.get("/{report_id}", response_model=DailyReportResponse)
def get_report(report_id: int, db: Session = Depends(get_db)):
    """获取单条日报"""
    report = db.query(DailyReport).filter(DailyReport.id == report_id).first()
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="日报不存在")
    return DailyReportResponse(
        id=report.id,
        date=report.date,
        summary=report.summary,
        progress=report.progress,
        actual=report.actual,
        learning=report.learning,
        plan=report.plan,
        status=report.status,
        created_at=report.created_at,
        updated_at=report.updated_at,
    )


@router.put("/{report_id}", response_model=DailyReportResponse)
def update_report(
    report_id: int,
    data: DailyReportUpdate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """更新日报"""
    report = db.query(DailyReport).filter(DailyReport.id == report_id).first()
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="日报不存在")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(report, key, value)

    # 如果更新了 progress，同步更新 summary
    if "progress" in update_data:
        report.summary = _generate_summary(update_data["progress"])

    db.commit()
    db.refresh(report)

    return DailyReportResponse(
        id=report.id,
        date=report.date,
        summary=report.summary,
        progress=report.progress,
        actual=report.actual,
        learning=report.learning,
        plan=report.plan,
        status=report.status,
        created_at=report.created_at,
        updated_at=report.updated_at,
    )


@router.delete("/{report_id}")
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
):
    """删除日报"""
    report = db.query(DailyReport).filter(DailyReport.id == report_id).first()
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="日报不存在")
    db.delete(report)
    db.commit()
    return {"message": "删除成功"}
