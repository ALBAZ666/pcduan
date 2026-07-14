import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../utils/api'

export default function ReportsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [reports, setReports] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  // 筛选状态
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [startDate, setStartDate] = useState(searchParams.get('start_date') || '')
  const [endDate, setEndDate] = useState(searchParams.get('end_date') || '')
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1)
  const pageSize = 10

  const loadReports = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, page_size: pageSize }
      if (search) params.search = search
      if (startDate) params.start_date = startDate
      if (endDate) params.end_date = endDate

      const res = await api.get('/reports', { params })
      setReports(res.data.items)
      setTotal(res.data.total)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, startDate, endDate])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  const handleSearch = () => {
    setPage(1)
    setSearchParams({ page: '1', ...(search && { search }), ...(startDate && { start_date: startDate }), ...(endDate && { end_date: endDate }) })
    loadReports()
  }

  const handleReset = () => {
    setSearch('')
    setStartDate('')
    setEndDate('')
    setPage(1)
    setSearchParams({})
  }

  const handleDelete = async (id) => {
    if (!window.confirm('确定要删除这条日报吗？')) return
    try {
      await api.delete(`/reports/${id}`)
      await loadReports()
    } catch (err) {
      alert('删除失败: ' + (err.response?.data?.detail || '未知错误'))
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const statusBadge = (status) => {
    if (status === 'published') {
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-success bg-success-bg whitespace-nowrap">已发布</span>
    }
    return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-warning bg-warning-bg whitespace-nowrap">草稿</span>
  }

  // 生成摘要
  const getSummary = (report) => {
    if (report.summary) return report.summary
    const text = report.progress || ''
    return text.length > 80 ? text.slice(0, 80) + '...' : text
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
      <Sidebar />

      <main className="flex-1" style={{ marginLeft: 240 }}>
        <div className="p-8 max-w-6xl">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold font-display text-text-50">日报管理</h2>
            <button
              onClick={() => navigate('/reports/new')}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-white bg-brand-500 hover:bg-brand-400 transition-colors border-none cursor-pointer"
            >
              + 新建日报
            </button>
          </div>

          {/* Search / Filter Bar */}
          <div className="rounded-xl p-5 mb-6 flex flex-wrap items-end gap-4 bg-white border" style={{ borderColor: 'var(--color-border-900)' }}>
            {/* Search Input */}
            <div className="flex-1 min-w-[240px]">
              <label className="block text-xs font-medium mb-1.5 text-text-300">搜索</label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <input
                  type="text"
                  placeholder="搜索日报内容..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
                  className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none border"
                  style={{ backgroundColor: 'var(--color-warm-gray)', color: 'var(--color-text-50)', borderColor: 'var(--color-border-900)' }}
                />
              </div>
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-text-300">开始日期</label>
              <div className="relative inline-block">
                {!startDate && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-400 pointer-events-none">年/月/日</span>
                )}
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm outline-none border"
                  style={{ backgroundColor: 'var(--color-warm-gray)', color: startDate ? 'var(--color-text-50)' : 'transparent', borderColor: 'var(--color-border-900)' }}
                />
              </div>
            </div>

            {/* End Date */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-text-300">结束日期</label>
              <div className="relative inline-block">
                {!endDate && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-400 pointer-events-none">年/月/日</span>
                )}
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm outline-none border"
                  style={{ backgroundColor: 'var(--color-warm-gray)', color: endDate ? 'var(--color-text-50)' : 'transparent', borderColor: 'var(--color-border-900)' }}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <button onClick={handleSearch} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-brand-500 hover:bg-brand-400 transition-colors border-none cursor-pointer">
                搜索
              </button>
              <button onClick={handleReset} className="px-4 py-2 rounded-lg text-sm font-medium text-text-300 hover:opacity-80 transition-colors border-none cursor-pointer" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
                重置
              </button>
            </div>
          </div>

          {/* Report Table */}
          <div className="rounded-xl overflow-hidden bg-white border" style={{ borderColor: 'var(--color-border-900)' }}>
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: 'var(--color-warm-gray)' }}>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-text-300">日期</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-text-300">摘要</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-text-300">状态</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-text-300">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-12 text-text-400">加载中...</td>
                  </tr>
                ) : reports.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-12 text-text-400">暂无日报数据</td>
                  </tr>
                ) : (
                  reports.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-gray-50 transition-colors" style={{ borderColor: 'var(--color-border-900)' }}>
                      <td className="px-5 py-4 text-sm font-medium text-text-50 whitespace-nowrap">{r.date}</td>
                      <td className="px-5 py-4 text-sm text-text-400 max-w-[300px] truncate">{getSummary(r)}</td>
                      <td className="px-5 py-4">{statusBadge(r.status)}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/reports/${r.id}/edit`)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-brand-500 border border-brand-500 bg-transparent hover:opacity-80 transition-colors cursor-pointer"
                          >
                            编辑
                          </button>
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-destructive border border-destructive-border bg-transparent hover:opacity-80 transition-colors cursor-pointer"
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-4 border-t" style={{ borderColor: 'var(--color-border-900)' }}>
              <span className="text-sm text-text-400">共 {total} 条记录</span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-3 py-1.5 rounded-lg text-sm text-text-400 hover:opacity-80 transition-colors border-none bg-transparent cursor-pointer disabled:opacity-30"
                >
                  上一页
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  // 简单分页显示
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (page <= 3) {
                    pageNum = i + 1
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = page - 2 + i
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors border-none cursor-pointer ${
                        pageNum === page
                          ? 'bg-brand-500 text-white font-medium'
                          : 'text-text-200 hover:opacity-80 bg-transparent'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1.5 rounded-lg text-sm text-text-400 hover:opacity-80 transition-colors border-none bg-transparent cursor-pointer disabled:opacity-30"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
