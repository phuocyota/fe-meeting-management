import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/context'
import { apiUrl } from '../api/client'
import { ConfirmDialog, Header, Notice } from '../components/Common'
import FormDialog from '../components/FormDialog'
import {
  formatBytes,
  formatDuration,
  recordingStatusLabels,
} from '../utils/recording'

/** Thư viện bản ghi: chủ sở hữu (và admin hệ thống) xem, tải, xoá. Link phát có token ngắn hạn. */
export default function RecordingsPage() {
  const { api } = useAuth()
  const [items, setItems] = useState([])
  const [cursor, setCursor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [busy, setBusy] = useState(false)
  const [removeError, setRemoveError] = useState('')

  const load = useCallback(
    async (next, signal) => {
      setLoading(true)
      try {
        const page = await api.myRecordings({ limit: 20, cursor: next || undefined }, signal)
        setItems((previous) => (next ? [...previous, ...page.items] : page.items))
        setCursor(page.nextCursor || null)
        setError('')
      } catch (error) {
        if (error.name !== 'AbortError') setError(error.message)
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [api],
  )
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => load(null, controller.signal), 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [load])

  async function open(item, purpose) {
    setError('')
    try {
      const { url } = await api.playbackUrl(item.meetingId, item.id, purpose)
      if (purpose === 'download') window.location.assign(apiUrl(url))
      else setPlaying({ item, src: apiUrl(url) })
    } catch (error) {
      setError(error.message)
    }
  }
  async function remove() {
    setBusy(true)
    setRemoveError('')
    try {
      await api.removeRecording(removing.meetingId, removing.id)
      setItems((previous) => previous.filter((item) => item.id !== removing.id))
      setRemoving(null)
    } catch (error) {
      setRemoveError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Header />
      <main className="dashboard recordings-page">
        <div className="section-heading">
          <h1>Bản ghi cuộc họp</h1>
          <button onClick={() => load(null)} disabled={loading}>
            {loading ? 'Đang tải…' : '↻ Làm mới'}
          </button>
        </div>
        <Notice>{error}</Notice>
        {!loading && !items.length && !error && (
          <div className="empty card">
            <h3>Chưa có bản ghi nào</h3>
            <p>Chủ trì bấm "Ghi hình" trong phòng họp để ghi lại cuộc họp.</p>
          </div>
        )}
        <div className="recording-list">
          {items.map((item) => (
            <article className="recording-item card" key={item.id}>
              <div>
                <h3>{item.meetingTitle || 'Cuộc họp'}</h3>
                <p className="muted">
                  {new Date(item.startedAt || item.requestedAt).toLocaleString('vi-VN')}
                  {item.durationMs ? ' · ' + formatDuration(item.durationMs) : ''}
                  {item.sizeBytes ? ' · ' + formatBytes(item.sizeBytes) : ''}
                </p>
                <span className={`role-badge recording-status-${item.status}`}>
                  {recordingStatusLabels[item.status] || item.status}
                </span>
              </div>
              <div className="button-row">
                <button className="primary" disabled={!item.canPlay} onClick={() => open(item, 'playback')}>
                  Xem
                </button>
                <button disabled={!item.canPlay} onClick={() => open(item, 'download')}>
                  Tải về
                </button>
                {item.canDelete && (
                  <button className="danger" onClick={() => setRemoving(item)}>
                    Xoá
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
        {cursor && (
          <button onClick={() => load(cursor)} disabled={loading}>
            Xem thêm
          </button>
        )}
        {playing && (
          <FormDialog title={playing.item.meetingTitle || 'Bản ghi'} onClose={() => setPlaying(null)}>
            <video className="recording-player" src={playing.src} controls autoPlay playsInline />
          </FormDialog>
        )}
        {removing && (
          <ConfirmDialog
            title="Xoá bản ghi?"
            description="File video sẽ bị xoá vĩnh viễn khỏi máy chủ."
            busy={busy}
            error={removeError}
            onConfirm={remove}
            onClose={() => setRemoving(null)}
          />
        )}
      </main>
    </>
  )
}
