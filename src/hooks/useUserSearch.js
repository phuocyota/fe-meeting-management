import { useEffect, useState } from 'react'
import { request } from '../api/client'

export function useUserSearch(query, token, revision = 0) {
  const term = query.trim()
  const [result, setResult] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const users = await request(`/users?q=${encodeURIComponent(term)}`, {
          token,
          signal: controller.signal,
        })
        if (!controller.signal.aborted)
          setResult({ term, token, revision, users, error: '' })
      } catch (error) {
        if (!controller.signal.aborted)
          setResult({ term, token, revision, users: [], error: error.message })
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [term, token, revision])
  const current = result?.term === term && result.token === token && result.revision === revision
  return {
    users: current ? result.users : [],
    error: current ? result.error : '',
    loading: !current,
  }
}
