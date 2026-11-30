import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { request } from '../api/client'
import { useAuth } from '../auth/context'
import AccountRoleSelect from '../components/AccountRoleSelect'
import { Header, Notice } from '../components/Common'
import { useUserSearch } from '../hooks/useUserSearch'
import { accountRoleLabels } from '../utils/account'

export default function AdminUsersPage() {
  const { session, updateUser } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [message, setMessage] = useState('')
  const { users, error, loading } = useUserSearch(query, session.accessToken, revision)

  async function changeRole(user, role) {
    if (busy || role === user.role) return
    setBusy(true)
    setSaveError('')
    setMessage('')
    try {
      const updated = await request(`/users/${encodeURIComponent(user.id)}/role`, {
        token: session.accessToken,
        method: 'PATCH',
        body: { role },
      })
      const success = `Đã đổi hạng của ${updated.name} thành ${accountRoleLabels[updated.role]}.`
      if (updated.id === session.user.id) {
        updateUser(updated)
        if (updated.role !== 'admin') {
          navigate('/', { replace: true, state: { accountMessage: success } })
          return
        }
      }
      setMessage(success)
      setRevision((previous) => previous + 1)
    } catch (error) {
      setSaveError(error.status === 409 ? 'Phải còn ít nhất một quản trị viên' : error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Header />
      <main className="dashboard">
        <section className="card account-admin">
          <div className="section-heading">
            <h1>Quản lý tài khoản</h1>
            <Link className="button" to="/">Về trang chủ</Link>
          </div>
          <label>
            Tìm tài khoản
            <input
              type="search"
              value={query}
              maxLength={100}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nhập tên hoặc tên đăng nhập"
            />
          </label>
          <Notice>{error || saveError}</Notice>
          <Notice kind="info">{message}</Notice>
          {loading && <p role="status">Đang tìm tài khoản…</p>}
          {error && <button onClick={() => setRevision((previous) => previous + 1)}>Thử lại</button>}
          {!loading && !error && !users.length && <p>Không tìm thấy tài khoản.</p>}
          {users.length > 0 && (
            <div className="account-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Tên hiển thị</th>
                    <th scope="col">Tên đăng nhập</th>
                    <th scope="col">Hạng</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.username}</td>
                      <td>
                        <AccountRoleSelect
                          aria-label={`Hạng của ${user.username}`}
                          value={user.role}
                          onChange={(event) => changeRole(user, event.target.value)}
                          disabled={busy}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  )
}
