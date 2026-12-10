import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/context'
import FormDialog from '../components/FormDialog'
import CoHostPicker from '../components/CoHostPicker'
import Icon from '../components/Icon'
import { ConfirmDialog, CopyInvite, Header, Notice } from '../components/Common'
import { formatSchedule, meetingIdFromInput, roleLabels } from '../utils/meeting'
import {
  defaultScheduleStart,
  parseScheduleInput,
  toLocalInputValue,
} from '../utils/recording'

export default function HomePage({ onCreated }) {
  const { api, session } = useAuth()
  const location = useLocation()
  const [showSchedule, setShowSchedule] = useState(false)
  const [scheduleNotice, setScheduleNotice] = useState(null)
  const [coHosts, setCoHosts] = useState([])
  const navigate = useNavigate()
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [joinError, setJoinError] = useState('')
  const [meetingToRemove, setMeetingToRemove] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [removeError, setRemoveError] = useState('')
  const [creating, setCreating] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [showJoin, setShowJoin] = useState(false)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const load = useCallback(
    async (signal) => {
      setLoading(true)
      try {
        setMeetings(await api.list(signal))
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
    const timer = setTimeout(() => load(controller.signal), 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [load])
  async function create(event) {
    event.preventDefault()
    setCreating(true)
    setFormError('')
    const form = new FormData(event.currentTarget)
    try {
      const result = await api.create({
        title: form.get('title').trim(),
        waitingRoom: form.get('waitingRoom') === 'on',
        maxParticipants: Number(form.get('maxParticipants')),
        coHostIds: coHosts.map((user) => user.id),
      })
      onCreated(result)
      navigate(`/meeting/${encodeURIComponent(result.meeting.id)}`)
    } catch (error) {
      setFormError(error.message)
    } finally {
      setCreating(false)
    }
  }
  async function schedule(event) {
    event.preventDefault()
    setCreating(true)
    setFormError('')
    const form = new FormData(event.currentTarget)
    let meeting
    try {
      const startAt = parseScheduleInput(form.get('scheduledAt'))
      meeting = await api.schedule({
        title: form.get('title').trim(),
        maxParticipants: Number(form.get('maxParticipants')),
        coHostIds: coHosts.map((user) => user.id),
        scheduledAt: startAt.toISOString(),
      })
    } catch (error) {
      setFormError(error.message)
      setCreating(false)
      return
    }
    let warning = ''
    if (form.get('autoRecord') === 'on') {
      const duration = Number(form.get('recordMinutes'))
      try {
        // Không gửi startAt: máy chủ dùng đúng giờ bắt đầu đã hẹn của cuộc họp.
        await api.createRecordingSchedule(meeting.id, duration > 0 ? { durationMinutes: duration } : {})
      } catch (error) {
        warning = 'Chưa hẹn được tự ghi hình: ' + error.message
      }
    }
    setCreating(false)
    setShowSchedule(false)
    setCoHosts([])
    setScheduleNotice({
      kind: warning ? 'error' : 'info',
      message:
        'Đã lên lịch "' + meeting.title + '" lúc ' + formatSchedule(meeting.scheduledAt) + '.' +
        (warning ? ' ' + warning : ''),
      id: meeting.id,
    })
    load()
  }
  function join(event) {
    event.preventDefault()
    setJoinError('')
    try {
      navigate(
        `/meeting/${encodeURIComponent(
          meetingIdFromInput(
            new FormData(event.currentTarget).get('invitation'),
          ),
        )}`,
      )
    } catch (error) {
      setJoinError(error.message)
    }
  }
  async function removeMeeting() {
    if (!meetingToRemove || removing) return

    const { id } = meetingToRemove
    setRemoving(true)
    setRemoveError('')
    try {
      await api.remove(id)
    } catch (error) {
      if (error.status !== 404) {
        setRemoveError(error.message)
        return
      }
      setError(error.message)
    } finally {
      setRemoving(false)
    }
    setMeetings((previous) => previous.filter((meeting) => meeting.id !== id))
    setMeetingToRemove(null)
  }
  return (
    <>
      <Header />
      <main className="dashboard">
        <Notice kind="info">{location.state?.accountMessage}</Notice>
        <Notice kind={scheduleNotice?.kind}>
          {scheduleNotice && (
            <>
              <span>{scheduleNotice.message}</span>{' '}
              <CopyInvite id={scheduleNotice.id} compact />
              <button
                className="notice-close"
                aria-label="Đóng thông báo"
                onClick={() => setScheduleNotice(null)}
              >
                ×
              </button>
            </>
          )}
        </Notice>
        <div className="home-workspace">
          <div className="home-start">
            <div className="home-greeting">
              <h1>Xin chào, {session?.user?.name}</h1>
              <p>Bắt đầu cuộc họp mới hoặc tham gia bằng link mời.</p>
            </div>
            <section className="home-launcher" aria-label="Bắt đầu cuộc họp">
              <button
                className="launch-action new-meeting"
                onClick={() => setShowCreate(true)}
              >
                <span>
                  <Icon name="camera" />
                </span>
                Cuộc họp mới
              </button>
              <button
                className="launch-action"
                onClick={() => setShowJoin(true)}
              >
                <span>
                  <Icon name="plus" />
                </span>
                Tham gia
              </button>
              <span title="Hẹn cuộc họp vào giờ khác, ví dụ sáng mai">
                <button
                  className="launch-action"
                  onClick={() => {
                    setFormError('')
                    setShowSchedule(true)
                  }}
                >
                  <span>
                    <Icon name="calendar" />
                  </span>
                  Lên lịch
                </button>
              </span>
              <span title="Sắp có">
                <button className="launch-action" disabled>
                  <span>
                    <Icon name="screen" />
                  </span>
                  Chia sẻ màn hình
                </button>
              </span>
            </section>
          </div>
          <section className="home-agenda card">
            <div className="home-clock">
              <time>
                {now.toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </time>
              <p>
                {now.toLocaleDateString('vi-VN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <section className="meetings-section">
              <div className="section-heading">
                <div>
                  <h2>
                    Cuộc họp đang diễn ra{' '}
                    <span className="count">{meetings.length}</span>
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setError('')
                    load()
                  }}
                  disabled={loading || Boolean(meetingToRemove)}
                >
                  {loading ? 'Đang tải…' : '↻ Làm mới'}
                </button>
              </div>
              <Notice>{error}</Notice>
              {loading ? (
                <div className="empty card" role="status">
                  Đang tải danh sách cuộc họp…
                </div>
              ) : meetings.length ? (
                <div className="meeting-cards">
                  {meetings.map((meeting) => (
                    <article className="meeting-card" key={meeting.id}>
                      <h3>{meeting.title}</h3>
                      <p>
                        {meeting.scheduledAt ? 'Hẹn lúc ' : 'Bắt đầu '}
                        {meeting.scheduledAt
                          ? formatSchedule(meeting.scheduledAt)
                          : new Date(meeting.createdAt).toLocaleString('vi-VN')}
                      </p>
                      <span className="role-badge">
                        {roleLabels[meeting.myRole] || 'Thành viên'}
                      </span>
                      <div className="meeting-card-actions">
                        <Link
                          className="button primary"
                          to={`/meeting/${encodeURIComponent(meeting.id)}`}
                        >
                          Vào
                        </Link>
                        {meeting.myRole === 'host' && (
                          <button
                            type="button"
                            className="meeting-remove-button"
                            aria-label="Xoá cuộc họp"
                            title="Xoá cuộc họp"
                            disabled={removing}
                            onClick={() => {
                              setRemoveError('')
                              setMeetingToRemove(meeting)
                            }}
                          >
                            <Icon name="trash" />
                          </button>
                        )}
                      </div>
                      <CopyInvite id={meeting.id} compact />
                    </article>
                  ))}
                </div>
              ) : (
                !error && (
                  <div className="empty card">
                    <div className="empty-icon">▧</div>
                    <h3>Không có cuộc họp đang diễn ra</h3>
                    <p>
                      Tạo cuộc họp mới hoặc tham gia bằng link mời để bắt đầu
                      kết nối.
                    </p>
                  </div>
                )
              )}
            </section>
          </section>
        </div>
        {meetingToRemove && (
          <ConfirmDialog
            title={`Xoá cuộc họp «${meetingToRemove.title}»?`}
            description="Cuộc họp sẽ bị gỡ khỏi danh sách; nếu đang diễn ra, mọi người sẽ bị ngắt. Bản ghi hình vẫn được giữ."
            busy={removing}
            error={removeError}
            onConfirm={removeMeeting}
            onClose={() => setMeetingToRemove(null)}
          />
        )}
        {showCreate && (
          <FormDialog
            title="Cuộc họp mới"
            busy={creating}
            onClose={() => setShowCreate(false)}
          >
            <form className="create-form" onSubmit={create}>
              <div className="section-heading">
                <h2>Cuộc họp mới</h2>
                <span className="muted">Bạn sẽ là chủ trì</span>
              </div>
              <Notice>{formError}</Notice>
              <div className="form-grid">
                <label>
                  Tiêu đề cuộc họp
                  <input
                    name="title"
                    autoFocus
                    placeholder="Ví dụ: Họp giao ban tuần"
                    required
                  />
                </label>
                <label>
                  Số người tối đa
                  <input
                    name="maxParticipants"
                    type="number"
                    defaultValue="100"
                    min="1"
                    required
                  />
                </label>
              </div>
              <CoHostPicker selected={coHosts} onChange={setCoHosts} />
              <div className="section-heading">
                <label className="check">
                  <input name="waitingRoom" type="checkbox" defaultChecked />{' '}
                  Bật phòng chờ, duyệt người tham gia trước khi vào
                </label>
                <button className="primary" disabled={creating}>
                  {creating ? 'Đang tạo…' : 'Tạo và vào phòng →'}
                </button>
              </div>
            </form>
          </FormDialog>
        )}
        {showSchedule && (
          <FormDialog
            title="Lên lịch cuộc họp"
            busy={creating}
            onClose={() => setShowSchedule(false)}
          >
            <form className="create-form" onSubmit={schedule}>
              <div className="section-heading">
                <h2>Lên lịch cuộc họp</h2>
                <span className="muted">Tới giờ hẹn mọi người vào thẳng phòng</span>
              </div>
              <Notice>{formError}</Notice>
              <div className="form-grid">
                <label>
                  Tiêu đề cuộc họp
                  <input
                    name="title"
                    autoFocus
                    placeholder="Ví dụ: Họp giao ban sáng mai"
                    required
                  />
                </label>
                <label>
                  Bắt đầu lúc
                  <input
                    name="scheduledAt"
                    type="datetime-local"
                    defaultValue={toLocalInputValue(defaultScheduleStart())}
                    min={toLocalInputValue(new Date())}
                    required
                  />
                </label>
                <label>
                  Số người tối đa
                  <input
                    name="maxParticipants"
                    type="number"
                    defaultValue="100"
                    min="1"
                    required
                  />
                </label>
                <label>
                  Tự dừng ghi sau (phút, để trống = tới khi dừng)
                  <input name="recordMinutes" type="number" min="1" max="1440" />
                </label>
              </div>
              <CoHostPicker selected={coHosts} onChange={setCoHosts} />
              <div className="section-heading">
                <label className="check">
                  <input name="autoRecord" type="checkbox" /> Tự động ghi hình
                  khi tới giờ (mọi người trong phòng sẽ được thông báo)
                </label>
                <button className="primary" disabled={creating}>
                  {creating ? 'Đang lên lịch…' : 'Lên lịch'}
                </button>
              </div>
            </form>
          </FormDialog>
        )}
        {showJoin && (
          <FormDialog
            title="Tham gia cuộc họp"
            onClose={() => setShowJoin(false)}
          >
            <form className="join-card" onSubmit={join}>
              <div>
                <h2>
                  <Icon name="plus" /> Tham gia cuộc họp
                </h2>
                <p>Có lời mời? Nhập link hoặc mã cuộc họp.</p>
              </div>
              <div className="input-action">
                <input
                  name="invitation"
                  aria-label="Link hoặc mã cuộc họp"
                  placeholder="Dán link hoặc nhập mã cuộc họp"
                  required
                />
                <button type="submit">Tham gia →</button>
              </div>
              <Notice>{joinError}</Notice>
            </form>
          </FormDialog>
        )}
      </main>
    </>
  )
}
