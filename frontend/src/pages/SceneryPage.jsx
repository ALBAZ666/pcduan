import { useState, useEffect, useCallback, useRef } from 'react'
import Sidebar from '../components/Sidebar'
import api from '../utils/api'

export default function SceneryPage() {
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [dragIdx, setDragIdx] = useState(null)
  const fileInputRef = useRef(null)

  const loadImages = useCallback(async () => {
    try {
      const res = await api.get('/scenery')
      setImages(res.data)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    loadImages()
  }, [loadImages])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // 验证类型
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('仅支持 JPG、PNG、WebP 格式')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      await api.post('/scenery/upload', formData)
      await loadImages()
    } catch (err) {
      alert('上传失败: ' + (err.response?.data?.detail || '未知错误'))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('确定要删除这张风景图吗？')) return
    try {
      await api.delete(`/scenery/${id}`)
      await loadImages()
    } catch (err) {
      alert('删除失败: ' + (err.response?.data?.detail || '未知错误'))
    }
  }

  // 拖拽排序
  const handleDragStart = (idx) => {
    setDragIdx(idx)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = async (dropIdx) => {
    if (dragIdx === null || dragIdx === dropIdx) {
      setDragIdx(null)
      return
    }

    const newImages = [...images]
    const [moved] = newImages.splice(dragIdx, 1)
    newImages.splice(dropIdx, 0, moved)
    setImages(newImages)
    setDragIdx(null)

    // 同步到服务端
    try {
      await api.put('/scenery/reorder', { ids: newImages.map((img) => img.id) })
    } catch {
      await loadImages() // 回滚
    }
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
      <Sidebar />

      <main className="flex-1 p-8" style={{ marginLeft: 240, maxWidth: 960 + 240 }}>
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2 font-display text-text-50">风景图管理</h1>
          <p className="text-sm text-text-500">管理首页轮播图，支持拖拽排序</p>
        </div>

        {/* Upload Area */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-xl cursor-pointer mb-10 border-2 border-dashed border-brand-500 transition-opacity hover:opacity-80"
          style={{ height: 300, backgroundColor: 'var(--color-warm-gray)' }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-brand-500">
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
            <path d="M12 12v9"/>
            <path d="m8 17 4 4 4-4"/>
          </svg>
          <p className="text-base font-medium mb-1 text-text-50">
            {uploading ? '上传中...' : '点击或拖拽上传风景图'}
          </p>
          <p className="text-xs text-text-500">支持 JPG、PNG 格式</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
        </div>

        {/* Current Images */}
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-4 text-text-50">当前风景图 ({images.length})</h2>

          <div className="grid grid-cols-3 gap-5">
            {images.map((img, idx) => (
              <div
                key={img.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(idx)}
                className={`rounded-xl overflow-hidden bg-white shadow-sm transition-shadow hover:shadow-md ${dragIdx === idx ? 'opacity-50' : ''}`}
              >
                {/* Image */}
                <div className="relative" style={{ height: 180 }}>
                  <img
                    src={img.url}
                    alt={img.original_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.parentNode.style.background = 'linear-gradient(135deg, var(--color-brand-800), var(--color-brand-600))'
                    }}
                  />
                </div>
                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-3 border-t" style={{ borderColor: 'var(--color-border-900)' }}>
                  <span className="text-sm font-medium truncate flex-1 mr-2 text-text-50">{img.original_name}</span>
                  <div className="flex items-center gap-2">
                    {/* Drag Handle */}
                    <button className="cursor-grab p-1 rounded text-text-500 hover:bg-gray-100 border-none bg-transparent" title="拖拽排序">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/>
                        <circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>
                      </svg>
                    </button>
                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(img.id)}
                      className="p-1 rounded text-text-400 hover:text-red-500 border-none bg-transparent cursor-pointer"
                      title="删除"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                        <line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {images.length === 0 && (
            <p className="text-center py-16 text-text-400">暂无风景图，请上传</p>
          )}

          <p className="mt-4 text-xs text-text-500">提示：风景图将按此顺序在小程序首页轮播展示</p>
        </div>
      </main>
    </div>
  )
}
