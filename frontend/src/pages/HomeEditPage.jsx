import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/Sidebar'
import api from '../utils/api'

export default function HomeEditPage() {
  const [name, setName] = useState('王天棋')
  const [intro, setIntro] = useState('')
  const [tags, setTags] = useState([])
  const [newTagName, setNewTagName] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const loadData = useCallback(async () => {
    try {
      const res = await api.get('/home')
      setName(res.data.name)
      setIntro(res.data.intro)
      setTags(res.data.tags.map((t) => t.name))
    } catch {
      // 使用默认值
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const addTag = () => {
    const trimmed = newTagName.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
    }
    setNewTagName('')
    setShowTagInput(false)
  }

  const removeTag = (idx) => {
    setTags(tags.filter((_, i) => i !== idx))
  }

  const handleSave = async () => {
    setSaving(true)
    setMsg('')
    try {
      await api.put('/home', { name, intro, tags })
      setMsg('保存成功')
      setTimeout(() => setMsg(''), 2000)
    } catch (err) {
      setMsg('保存失败: ' + (err.response?.data?.detail || '未知错误'))
    } finally {
      setSaving(false)
    }
  }

  // 生成预览用的标签字符串
  const tagDisplay = tags.length > 0 ? tags.join(' / ') : '暂无标签'

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
      <Sidebar />

      <main className="flex-1 overflow-y-auto" style={{ marginLeft: 240 }}>
        <div className="max-w-[900px] mx-auto px-8 py-8">
          {/* Page Header */}
          <header className="mb-8">
            <h1 className="text-[28px] font-bold tracking-tight leading-tight font-display text-text-50">
              首页管理
            </h1>
            <nav className="mt-2 text-[13px] text-text-400">
              <span className="text-text-500">首页管理</span>
            </nav>
          </header>

          {/* ======== Section 1: 基本信息 ======== */}
          <section className="mb-10">
            <div className="rounded-2xl overflow-hidden bg-white shadow-sm">
              <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--color-border-900)' }}>
                <h2 className="text-[16px] font-semibold text-text-50">基本信息</h2>
              </div>

              <div className="px-6 py-5 space-y-5">
                {/* 姓名 */}
                <div>
                  <label htmlFor="input-name" className="block text-[13px] font-medium mb-1.5 text-text-200">姓名</label>
                  <input
                    type="text"
                    id="input-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="请输入姓名"
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-brand-500"
                    style={{ borderColor: 'var(--color-border-900)', backgroundColor: 'var(--color-text-900)', color: 'var(--color-text-50)' }}
                  />
                </div>

                {/* 标签 */}
                <div>
                  <label className="block text-[13px] font-medium mb-1.5 text-text-200">标签</label>
                  <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border min-h-[44px]" style={{ borderColor: 'var(--color-border-900)', backgroundColor: 'var(--color-text-900)' }}>
                    {tags.map((tag, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium bg-brand-900 text-brand-500">
                        {tag}
                        <button
                          onClick={() => removeTag(idx)}
                          className="inline-flex items-center justify-center w-4 h-4 rounded-full cursor-pointer border-none"
                          style={{ backgroundColor: 'var(--color-brand-700)' }}
                          title="移除标签"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-brand-400)' }}>
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      </span>
                    ))}
                    {showTagInput ? (
                      <span className="inline-flex items-center gap-1">
                        <input
                          autoFocus
                          value={newTagName}
                          onChange={(e) => setNewTagName(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') addTag(); if (e.key === 'Escape') setShowTagInput(false) }}
                          onBlur={addTag}
                          placeholder="输入标签名"
                          className="w-24 px-2 py-1 text-[13px] border rounded-full outline-none"
                          style={{ borderColor: 'var(--color-border-900)' }}
                        />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowTagInput(true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-medium cursor-pointer border-dashed"
                        style={{ backgroundColor: 'transparent', color: 'var(--color-text-400)', border: '1px dashed var(--color-border-800)' }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="12" y1="5" x2="12" y2="19"/>
                          <line x1="5" y1="12" x2="19" y2="12"/>
                        </svg>
                        添加标签
                      </button>
                    )}
                  </div>
                </div>

                {/* 个人介绍 */}
                <div>
                  <label htmlFor="input-intro" className="block text-[13px] font-medium mb-1.5 text-text-200">个人介绍</label>
                  <textarea
                    id="input-intro"
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                    rows="4"
                    placeholder="请输入个人介绍"
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none resize-y transition-colors focus:border-brand-500"
                    style={{ borderColor: 'var(--color-border-900)', backgroundColor: 'var(--color-text-900)', color: 'var(--color-text-50)', minHeight: 100 }}
                  />
                </div>

                {/* Save button */}
                <div className="flex justify-end items-center gap-3 pt-2">
                  {msg && (
                    <span className={`text-sm ${msg.includes('成功') ? 'text-green-600' : 'text-red-500'}`}>
                      {msg}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-[14px] font-medium cursor-pointer border-none text-white bg-brand-500 hover:bg-brand-400 transition-colors disabled:opacity-50"
                  >
                    {saving ? '保存中...' : '保存'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ======== Section 2: 首页预览 ======== */}
          <section>
            <div className="rounded-2xl overflow-hidden bg-white shadow-sm">
              <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--color-border-900)' }}>
                <h2 className="text-[16px] font-semibold text-text-50">首页预览</h2>
              </div>

              <div className="px-6 py-8">
                <p className="text-[13px] font-medium mb-5 text-text-400">移动端预览</p>

                {/* Phone mockup */}
                <div className="flex justify-center">
                  <div className="phone-frame" style={{
                    width: 375,
                    borderRadius: 40,
                    border: '8px solid var(--color-text-100)',
                    overflow: 'hidden',
                    boxShadow: '0 25px 60px -12px rgba(0,0,0,0.15)',
                    position: 'relative',
                  }}>
                    {/* Notch */}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 120,
                      height: 28,
                      backgroundColor: 'var(--color-text-100)',
                      borderRadius: '0 0 16px 16px',
                      zIndex: 10,
                    }} />

                    {/* Screen content */}
                    <div style={{ backgroundColor: 'var(--color-text-900)', padding: '40px 16px 16px', minHeight: 580 }}>
                      {/* Carousel placeholder */}
                      <div className="rounded-xl mb-4 flex items-center justify-center" style={{ height: 180, background: 'linear-gradient(135deg, var(--color-brand-700), var(--color-brand-400))' }}>
                        <span className="text-[13px] font-medium text-text-900">轮播图区域</span>
                      </div>
                      {/* Dots */}
                      <div className="flex items-center justify-center gap-[6px] mb-4">
                        <span className="block w-[6px] h-[6px] rounded-full bg-brand-500" />
                        <span className="block w-[6px] h-[6px] rounded-full" style={{ backgroundColor: 'var(--color-border-900)' }} />
                        <span className="block w-[6px] h-[6px] rounded-full" style={{ backgroundColor: 'var(--color-border-900)' }} />
                      </div>

                      {/* Profile card */}
                      <div className="rounded-xl p-4 bg-white mb-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex items-center justify-center rounded-full flex-shrink-0" style={{ width: 48, height: 48, backgroundColor: 'var(--color-brand-900)', color: 'var(--color-brand-500)', fontWeight: 600, fontSize: 13 }}>
                            {name.slice(0, 2) || '天棋'}
                          </div>
                          <div>
                            <p className="text-[16px] font-bold leading-tight text-text-50 m-0">{name || '王天棋'}</p>
                            <p className="text-[11px] leading-relaxed mt-0.5 text-text-300 m-0">{tagDisplay}</p>
                          </div>
                        </div>
                        <p className="text-[13px] leading-relaxed text-text-300 m-0 font-serif">
                          {intro || '暂无个人介绍'}
                        </p>
                      </div>

                      {/* Bottom tab bar */}
                      <div className="mt-4 rounded-b-lg flex items-center justify-center" style={{ height: 48, backgroundColor: 'white', borderTop: '1px solid #e9e6dc' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-brand-500)' }}>
                          <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
                          <path d="M9 21V12h6v9"/>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
