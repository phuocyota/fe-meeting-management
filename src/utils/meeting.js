export const roleLabels = {
  host: 'Chủ trì',
  cohost: 'Đồng chủ trì',
  participant: 'Người tham gia',
}
export const isAdmin = (role) => role === 'host' || role === 'cohost'

export function previewMediaPermissions(admission, identityId) {
  const person =
    admission?.participants?.find((item) => item.userId === identityId) ||
    admission?.participant
  const admin = isAdmin(admission?.role || admission?.meeting?.myRole)
  // Token chỉ dùng để khóa nút ở màn xem trước; quyền publish thật do server và SDK kiểm soát.
  let grants = {}
  if (admission?.token) {
    try {
      const payload = admission.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      grants = JSON.parse(atob(payload)).video || {}
    } catch {
      /* Token không giải mã được thì bỏ qua. */
    }
  }
  const allowed = (setting, source) =>
    person?.canPublish !== false &&
    grants.canPublish !== false &&
    (admin || admission?.meeting?.settings?.[setting] !== false) &&
    (!grants.canPublishSources?.length || grants.canPublishSources.includes(source))
  return {
    person,
    micAllowed: allowed('allowMicrophone', 'microphone'),
    cameraAllowed: allowed('allowCamera', 'camera'),
  }
}

export const memberPath = (userId, action) =>
  `/members/${encodeURIComponent(userId)}/${action}`

export function participantActions(myRole, myId, participant) {
  if (
    !isAdmin(myRole) ||
    participant.userId === myId ||
    participant.role === 'host'
  )
    return []
  const actions = ['mute', 'camera']
  actions.push('cohost')
  if (participant.handRaisedAt) actions.push('hand')
  if (participant.role !== 'cohost') actions.push('publish', 'kick')
  if (myRole === 'host' && !participant.isGuest) actions.push('host')
  return actions
}

export function meetingIdFromInput(input) {
  const value = input.trim()
  if (!value) throw new Error('Vui lòng nhập mã hoặc link cuộc họp.')
  let id = value
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) {
    let url
    try {
      url = value.startsWith('/')
        ? new URL(value, window.location.origin)
        : new URL(value)
    } catch {
      throw new Error('Link cuộc họp không hợp lệ.')
    }
    const match = url.pathname.match(/^\/meeting\/([^/]+)\/?$/)
    if (!match) throw new Error('Link phải có dạng /meeting/:id.')
    id = decodeURIComponent(match[1])
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id))
    throw new Error('Mã cuộc họp không hợp lệ.')
  return id
}

export function metadataRole(metadata) {
  try {
    const role = JSON.parse(metadata || '{}').role
    return Object.hasOwn(roleLabels, role) ? role : null
  } catch {
    return null
  }
}

export function meetingErrorStatus(error) {
  if (error.status !== 404) return 'error'
  return /không tồn tại/i.test(error.message) ? 'missing' : 'ended'
}

/** Thời điểm hiển thị cho cuộc họp đã lên lịch. */
export function formatSchedule(value) {
  const date = new Date(value)
  return Number.isNaN(+date)
    ? ''
    : date.toLocaleString('vi-VN', { dateStyle: 'full', timeStyle: 'short' })
}

/** Chờ tới giờ hẹn (thêm 1 giây cho lệch đồng hồ), ít nhất 3 giây, tối đa 5 phút mỗi lần. */
export function untilStart(scheduledAt) {
  const delay = Date.parse(scheduledAt) - Date.now() + 1000
  return Math.min(Math.max(Number.isFinite(delay) ? delay : 0, 3000), 300000)
}
