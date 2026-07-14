import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../utils/api'

export default function ReportEditPage() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [date, setDate] = useState('')
  const [progress, setProgress] = useState('')
  const [actual, setActual] = useState('')
  const [learning, setLearning] = useState('')
  const [plan, setPlan] = useState('')
  const [status, setStatus] = useState('draft')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadReport = async () => {
      try {
        const res = await api.get(`/reports/${id}`)
        const r = res.data
        setDate(r.date)
        setProgress(r.progress)
        setActual(r.actual)
        setLearning(r.learning)
        setPlan(r.plan)
        setStatus(r.status)
      } catch {
        setError('加载日报数据失败')
      } finally {
        setLoading(false)
      }
    }
    loadReport()
  }, [id])

  const handleSave = async () => {
    if (!date) {
      setError('请选择日期')
      return
    }
    setSaving(true)
    setError('')
    try {
      await api.put(`/reports/${id}`, {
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

  const formInputClass = "w-full px-4 py-3 rounded-xl text-sm outline-none resize-y transition-colors border font-serif leading-relaxed"
  const formInputStyle = {
    backgroundColor: 'var(--color-warm-gray)',
    color: 'var(--color-text-50)',
    borderColor: 'var(--color-border-900)',
    minHeight: 120,
  }

  if (loading) {
    return (
      <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
        <Sidebar />
        <main className="flex-1 flex items-center justify-center" style={{ marginLeft: 240 }}>
          <p className="text-text-400">加载中...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
      <Sidebar />

      <main className="flex-1" style={{ marginLeft: 240 }}>
        <div className="p-8 max-w-4xl">
          {/* Page Header */}
          <h2 className="text-3xl font-bold mb-2 font-display text-text-50">编辑日报</h2>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-8 text-text-400">
            <button onClick={() => navigate('/reports')} className="bg-transparent border-none cursor-pointer text-text-400 hover:text-brand-500 p-0 text-sm">
              日报管理
            </button>
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7"/></svg>
            <span className="text-text-50">编辑日报</span>
          </nav>

          {/* Form Card */}
          <div className="rounded-xl p-8 bg-white border" style={{ borderColor: 'var(--color-border-900)' }}>
            {error && (
              <div className="mb-6 text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-lg">{error}</div>
            )}

            {/* 日期 */}
            <div className="mb-6">
              <label className="flex items-center text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 h-4 mr-2.5 rounded-full bg-brand-500" />
                日期
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-4 py-2.5 rounded-xl text-sm outline-none border"
                style={{ backgroundColor: 'var(--color-warm-gray)', color: 'var(--color-text-50)', borderColor: 'var(--color-border-900)' }}
              />
            </div>

            {/* 今日进度 */}
            <div className="mb-6">
              <label className="flex items-center text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 h-4 mr-2.5 rounded-full bg-brand-500" />
                今日进度
              </label>
              <textarea
                rows="5"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 实际情况 */}
            <div className="mb-6">
              <label className="flex items-center text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 h-4 mr-2.5 rounded-full bg-brand-500" />
                实际情况
              </label>
              <textarea
                rows="4"
                value={actual}
                onChange={(e) => setActual(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 学习内容 */}
            <div className="mb-6">
              <label className="flex items-center text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 h-4 mr-2.5 rounded-full bg-brand-500" />
                学习内容
              </label>
              <textarea
                rows="3"
                value={learning}
                onChange={(e) => setLearning(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 下一日计划 */}
            <div className="mb-6">
              <label className="flex items-center text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 h-4 mr-2.5 rounded-full bg-brand-500" />
                下一日计划
              </label>
              <textarea
                rows="5"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className={formInputClass}
                style={formInputStyle}
              />
            </div>

            {/* 状态 */}
            <div className="mb-8">
              <label className="flex items-center text-sm font-semibold mb-3 text-text-50">
                <span className="inline-block w-0.5 h-4 mr-2.5 rounded-full bg-brand-500" />
                状态
              </label>
              <div className="flex items-center gap-6">
                <label className={`flex items-center gap-2.5 cursor-pointer text-sm ${status === 'draft' ? 'text-brand-500 font-medium' : 'text-text-200'}`}>
                  <div className="radio-custom">
                    <input
                      type="radio"
                      name="status"
                      value="draft"
                      checked={status === 'draft'}
                      onChange={(e) => setStatus(e.target.value)}
                    />
                    <span className="radio-dot" />
                  </div>
                  草稿
                </label>
                <label className={`flex items-center gap-2.5 cursor-pointer text-sm ${status === 'published' ? 'text-brand-500 font-medium' : 'text-text-200'}`}>
                  <div className="radio-custom">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={status === 'published'}
                      onChange={(e) => setStatus(e.target.value)}
                    />
                    <span className="radio-dot" />
                  </div>
                  发布
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 pt-2 border-t" style={{ paddingTop: 24, borderColor: 'var(--color-border-900)' }}>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-brand-500 hover:bg-brand-400 transition-colors border-none cursor-pointer disabled:opacity-50"
              >
                {saving ? '保存中...' : '保存修改'}
              </button>
              <button
                onClick={() => navigate('/reports')}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-text-500 bg-transparent hover:opacity-80 transition-colors cursor-pointer border"
                style={{ borderColor: 'var(--color-border-900)' }}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Custom radio styles */}
      <style>{`
        .radio-custom {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .radio-custom input[type="radio"] {
          appearance: none;
          -webkit-appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2px solid var(--color-border-800);
          background-color: white;
          cursor: pointer;
          flex-shrink: 0;
        }
        .radio-custom input[type="radio"]:checked {
          border-color: var(--color-brand-500);
        }
        .radio-custom input[type="radio"]:checked::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--color-brand-500);
        }
      `}</style>
    </div>
  )
}
