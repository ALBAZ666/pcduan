import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../utils/api'

export default function ReportNewPage() {
  const navigate = useNavigate()
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [progress, setProgress] = useState('')
  const [actual, setActual] = useState('')
  const [learning, setLearning] = useState('')
  const [plan, setPlan] = useState('')
  const [status, setStatus] = useState('draft')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!date) {
      setError('请选择日期')
      return
    }
    setSaving(true)
    setError('')
    try {
      await api.post('/reports', {
        date,
        progress,
        actual,
        learning,
        plan,
        status,
      })
      navigate('/reports')
    } catch (err) {
      setError(err.response?.data?.detail || '保存失败')
      setSaving(false)
    }
  }

  const formInputClass = "w-full px-4 py-3 rounded-xl text-sm outline-none resize-y transition-colors border"
  const formInputStyle = {
    backgroundColor: 'var(--color-warm-gray)',
    color: 'var(--color-text-50)',
    borderColor: 'var(--color-border-900)',
    minHeight: 120,
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
      <Sidebar />

      <main className="flex-1" style={{ marginLeft: 240 }}>
        <div className="p-8 max-w-4xl">
          {/* Page Title */}
          <h2 className="text-3xl font-bold mb-2 font-display text-text-50">新建日报</h2>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm mb-8 text-text-500">
            <button onClick={() => navigate('/reports')} className="bg-transparent border-none cursor-pointer text-text-500 hover:text-brand-500 p-0 text-sm">
              日报管理
            </button>
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
            <span className="text-text-200">新建日报</span>
          </nav>

          {/* Form Card */}
          <div className="rounded-xl p-8 bg-white border" style={{ borderColor: 'var(--color-border-900)' }}>
            {error && (
              <div className="mb-6 text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-lg">{error}</div>
            )}

            {/* 日期 */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-text-50">
                <span className="inline-block w-0.5 rounded bg-brand-500" style={{ height: 16 }} />
                日期
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full max-w-xs px-4 py-2.5 rounded-lg text-sm outline-none border"
                style={{ backgroundColor: 'var(--color-warm-gray)', color: 'var(--color-text-50)', borderColor: 'var(--color-border-900)' }}
              />
            </div>

            {/* 今日进度 */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-text-50">
                <span className="inline-block w-0.5 rounded bg-brand-500" style={{ height: 16 }} />
                今日进度
              </label>
              <textarea
                placeholder="请输入今日工作进度..."
                rows="5"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 实际情况 */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-text-50">
                <span className="inline-block w-0.5 rounded bg-brand-500" style={{ height: 16 }} />
                实际情况
              </label>
              <textarea
                placeholder="请描述实际情况..."
                rows="5"
                value={actual}
                onChange={(e) => setActual(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 学习内容 */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-text-50">
                <span className="inline-block w-0.5 rounded bg-brand-500" style={{ height: 16 }} />
                学习内容
              </label>
              <textarea
                placeholder="请记录今天的学习内容..."
                rows="5"
                value={learning}
                onChange={(e) => setLearning(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 下一日计划 */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-text-50">
                <span className="inline-block w-0.5 rounded bg-brand-500" style={{ height: 16 }} />
                下一日计划
              </label>
              <textarea
                placeholder="请规划明日工作计划..."
                rows="5"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 发布状态 */}
            <div className="mb-8">
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 rounded bg-brand-500" style={{ height: 16 }} />
                发布状态
              </label>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="draft"
                    checked={status === 'draft'}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-4 h-4 accent-brand-500"
                  />
                  <span className="text-sm text-text-200">草稿</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="published"
                    checked={status === 'published'}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-4 h-4 accent-brand-500"
                  />
                  <span className="text-sm text-text-200">发布</span>
                </label>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t mb-6" style={{ borderColor: 'var(--color-border-900)' }} />

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-brand-500 hover:bg-brand-400 transition-colors border-none cursor-pointer disabled:opacity-50"
              >
                {saving ? '保存中...' : '保存'}
              </button>
              <button
                onClick={() => navigate('/reports')}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-text-500 border border-color-border-900 bg-transparent hover:opacity-80 transition-colors cursor-pointer"
                style={{ borderColor: 'var(--color-border-900)' }}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
