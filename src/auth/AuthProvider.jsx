import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from './context'
import { request } from '../api/client'
import { meetingApi } from '../api/meetings'

const STORAGE_KEY = 'enterprise-meeting.session.v2'
function readSession() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return value?.accessToken && value?.user?.id ? value : null
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [session, setSession] = useState(readSession)
  const [expired, setExpired] = useState(false)
  const [verifiedToken, setVerifiedToken] = useState(null)
  const profileRequest = useRef(null)
  const token = session?.accessToken
  const logout = useCallback(() => {
    profileRequest.current?.abort()
    localStorage.removeItem(STORAGE_KEY)
    setSession(null)
    setVerifiedToken(null)
  }, [])
  useEffect(() => {
    const onExpired = (event) => {
      if (event.detail !== session?.accessToken) return
      logout()
      setExpired(true)
      navigate('/login', { state: { from: window.location.pathname }, replace: true })
    }
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null)
        setSession(readSession())
    }
    window.addEventListener('auth:expired', onExpired)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('auth:expired', onExpired)
      window.removeEventListener('storage', onStorage)
    }
  }, [logout, navigate, session?.accessToken])
  const updateUser = useCallback((user) => {
    profileRequest.current?.abort()
    setVerifiedToken(token)
    setSession((previous) => {
      if (!previous || previous.accessToken !== token) return previous
      const next = { ...previous, user }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [token])
  useEffect(() => {
    if (!token) return
    async function refreshUser() {
      profileRequest.current?.abort()
      const controller = new AbortController()
      profileRequest.current = controller
      try {
        const user = await request('/auth/me', { token, signal: controller.signal })
        if (!controller.signal.aborted) updateUser(user)
      } catch {
        if (!controller.signal.aborted) setVerifiedToken(token)
      }
    }
    if (token !== verifiedToken) refreshUser()
    window.addEventListener('focus', refreshUser)
    return () => {
      profileRequest.current?.abort()
      window.removeEventListener('focus', refreshUser)
    }
  }, [token, updateUser, verifiedToken])
  const saveSession = useCallback((data) => {
    if (!data?.accessToken || !data?.user?.id || !data?.expiresAt)
      throw new Error('Máy chủ không trả về thông tin phiên hợp lệ.')
    const next = { accessToken: data.accessToken, expiresAt: data.expiresAt, user: data.user }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
    setVerifiedToken(data.accessToken)
    setExpired(false)
  }, [])
  const login = useCallback(async ({ username, password }) => {
    saveSession(await request('/auth/login', {
      method: 'POST', body: { username, password },
    }))
  }, [saveSession])
  /** Link vào thẳng cuộc họp: đổi vé dùng một lần lấy phiên; trả meetingId của vé. */
  const loginWithTicket = useCallback(async (ticket) => {
    const result = await request('/auth/ticket', { method: 'POST', body: { ticket } })
    saveSession(result)
    return result.meetingId
  }, [saveSession])
  const register = useCallback(async ({ name, username, password }) => {
    saveSession(await request('/auth/register', {
      method: 'POST', body: { name, username, password },
    }))
  }, [saveSession])
  const api = useMemo(
    () => meetingApi(session?.accessToken),
    [session?.accessToken],
  )
  return (
    <AuthContext.Provider value={{ session, login, loginWithTicket, register, logout, api, expired, updateUser, checkingAccountRole: Boolean(token && token !== verifiedToken), identityId: session?.user.id }}>
      {children}
    </AuthContext.Provider>
  )
}
