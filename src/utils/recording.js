/** Trạng thái còn đang ghi (hiện chỉ báo cho mọi người). */
export const LIVE_RECORDING_STATUSES = ['starting', 'active', 'stopping']

export const isRecordingLive = (recording) =>
  Boolean(recording) && LIVE_RECORDING_STATUSES.includes(recording.status)

export const recordingStatusLabels = {
  starting: 'Đang chuẩn bị ghi hình',
  active: 'Đang ghi hình',
  stopping: 'Đang dừng ghi hình',
  completed: 'Đã ghi xong',
  failed: 'Ghi hình lỗi',
  deleted: 'Đã xoá',
}

/**
 * Áp thông báo realtime (topic meeting.recording) lên trạng thái ghi hình của phòng.
 * Bỏ qua thông báo của cuộc họp khác hoặc không đúng định dạng.
 */
export function applyRecordingMessage(state, data, meetingId) {
  if (!data || data.meetingId !== meetingId) return state
  if (data.type === 'recording_changed' && data.recording) {
    const recording = isRecordingLive(data.recording) ? data.recording : null
    // Thông báo cũ của bản ghi khác không được xoá bản ghi đang chạy.
    if (!recording && state.recording && state.recording.id !== data.recording.id)
      return state
    return { ...state, recording }
  }
  if (data.type === 'recording_schedule_changed')
    return { ...state, schedule: data.schedule || null }
  return state
}

/** Thông báo ngắn khi trạng thái ghi hình đổi; null nếu không cần báo. */
export function recordingTransitionMessage(previous, next) {
  const was = isRecordingLive(previous)
  const now = isRecordingLive(next)
  if (!was && now) return 'Cuộc họp đang được ghi hình.'
  if (was && !now) return 'Đã dừng ghi hình.'
  return null
}

const pad = (n) => String(n).padStart(2, '0')

/** Giá trị cho input datetime-local (giờ máy người dùng). */
export function toLocalInputValue(date) {
  return (
    date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
    'T' + pad(date.getHours()) + ':' + pad(date.getMinutes())
  )
}

/** Mặc định lên lịch: 8:00 sáng mai. */
export function defaultScheduleStart(now = new Date()) {
  const date = new Date(now)
  date.setDate(date.getDate() + 1)
  date.setHours(8, 0, 0, 0)
  return date
}

/** Đọc input datetime-local; trả Date hoặc ném lỗi tiếng Việt. */
export function parseScheduleInput(value, now = new Date()) {
  const date = new Date(value)
  if (!value || Number.isNaN(+date)) throw new Error('Chọn ngày giờ bắt đầu hợp lệ.')
  if (+date <= +now) throw new Error('Giờ bắt đầu phải ở tương lai.')
  if (+date > +now + 365 * 24 * 3600 * 1000)
    throw new Error('Chỉ lên lịch trước tối đa 1 năm.')
  return date
}

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return ''
  const total = Math.round(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s)
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return (unit ? value.toFixed(1) : value) + ' ' + units[unit]
}
