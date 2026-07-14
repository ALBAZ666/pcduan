import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../utils/auth'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password) {
      setError('请输入用户名和密码')
      return
    }
    setLoading(true)
    setError('')
    try {
      await login(username, password)
      navigate('/home-edit')
    } catch (err) {
      setError(err.response?.data?.detail || '登录失败，请检查用户名和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--color-text-900)' }}>
      <main className="w-full max-w-[420px] mx-6">
        <div className="bg-white rounded-2xl shadow-lg p-10 border" style={{ borderColor: 'var(--color-border-900)' }}>
          {/* Logo / Brand */}
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-text-50 tracking-tight mb-2">
              博客后台管理
            </h1>
            <p className="text-sm text-text-400">
              王天棋的博客管理系统
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-text-100 mb-1.5">
                用户名
              </label>
              <input
                id="username"
                type="text"
                placeholder="请输入用户名"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none transition-colors"
                style={{
                  borderColor: 'var(--color-border-900)',
                  backgroundColor: 'var(--color-text-900)',
                  color: 'var(--color-text-50)',
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-100 mb-1.5">
                密码
              </label>
              <input
                id="password"
                type="password"
                placeholder="请输入密码"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none transition-colors"
                style={{
                  borderColor: 'var(--color-border-900)',
                  backgroundColor: 'var(--color-text-900)',
                  color: 'var(--color-text-50)',
                }}
              />
            </div>

            {/* Remember me / Forgot password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" className="w-4 h-4 rounded accent-brand-500" />
                <span className="text-sm text-text-300">记住我</span>
              </label>
              <a href="#" className="text-sm text-text-400 hover:text-brand-500 transition-colors">
                忘记密码?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-brand-500 text-white text-sm font-medium tracking-widest hover:bg-brand-400 transition-colors cursor-pointer border-none mt-2 disabled:opacity-50"
            >
              {loading ? '登录中...' : '登 录'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <footer className="text-center mt-8">
          <p className="text-xs text-text-400">
            &copy; 2025 王天棋博客
          </p>
        </footer>
      </main>
    </div>
  )
}
