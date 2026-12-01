import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { Brand, Notice, ThemeToggle } from '../components/Common'
import InstallAppButton from '../components/InstallApp'
import { accountCredentials } from '../utils/account'

export default function LoginPage({ create = false }) {
  const { login, register, session, expired } = useAuth()
  const location = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (session) return <Navigate to={location.state?.from || '/'} replace />
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      if (create) {
        const credentials = accountCredentials(form)
        if (credentials.password !== form.get('confirmPassword'))
          throw new Error('Hai mật khẩu không khớp.')
        await register(credentials)
      } else {
        await login({
          username: form.get('username').trim(),
          password: form.get('password'),
        })
      }
    } catch (error) {
      setError(create && error.status === 409 ? 'Tên đăng nhập đã tồn tại' : error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="login-layout">
      <div className="login-top-actions">
        <InstallAppButton />
        <ThemeToggle />
      </div>
      <section className="login-form-wrap">
        <form className="card login-form" onSubmit={submit}>
          <Brand />
          {!create && <span className="eyebrow">CHÀO MỪNG BẠN TRỞ LẠI</span>}
          <h2>{create ? 'Tạo tài khoản' : 'Đăng nhập'}</h2>
          {!create && <p>Sử dụng tài khoản của bạn để bắt đầu cuộc họp.</p>}
          <Notice kind="info">
            {!create && expired && 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'}
          </Notice>
          <Notice>{error}</Notice>
          {create && (
            <label>
              Tên hiển thị
              <input name="name" autoComplete="name" required />
            </label>
          )}
          <label>
            Tên đăng nhập
            <input
              name="username"
              autoComplete="username"
              placeholder="Nhập tên đăng nhập"
              required
            />
          </label>
          <label>
            Mật khẩu
            <input
              name="password"
              type="password"
              autoComplete={create ? 'new-password' : 'current-password'}
              placeholder="Nhập mật khẩu của bạn"
              required
            />
          </label>
          {create && (
            <label>
              Nhập lại mật khẩu
              <input name="confirmPassword" type="password" autoComplete="new-password" required />
            </label>
          )}
          <button className="primary full" disabled={busy}>
            {create
              ? (busy ? 'Đang tạo…' : 'Tạo tài khoản')
              : (busy ? 'Đang đăng nhập…' : 'Đăng nhập →')}
          </button>
          <Link className="button" to={create ? '/login' : '/register'} state={location.state}>
            {create ? 'Đăng nhập' : 'Tạo tài khoản'}
          </Link>
          <Link className="login-help" to="/huong-dan">
            Hướng dẫn sử dụng
          </Link>
        </form>
      </section>
    </main>
  )
}
