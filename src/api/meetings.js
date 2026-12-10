import { request } from './client'

export function meetingApi(token) {
  const call = (path = '', options) =>
    request(`/meetings${path}`, { token, ...options })
  const roomPath = (id) => `/${encodeURIComponent(id)}`
  const recordingPath = (id, recordingId = '') =>
    `${roomPath(id)}/recordings${recordingId ? '/' + encodeURIComponent(recordingId) : ''}`
  return {
    guest: (id, name) => call(`${roomPath(id)}/guest`, { method: 'POST', body: { name } }),
    list: (signal) => call('', { signal }),
    create: (body) => call('', { method: 'POST', body }),
    schedule: (body) => call('/schedule', { method: 'POST', body }),
    detail: (id, signal) => call(roomPath(id), { signal }),
    remove: (id) => call(`${roomPath(id)}/delete`, { method: 'POST' }),
    join: (id, signal) =>
      call(`${roomPath(id)}/join`, { method: 'POST', signal }),
    room: (id, signal) => call(`${roomPath(id)}/room`, { signal }),
    lobby: (id, signal) =>
      call(`${roomPath(id)}/members?status=pending`, { signal }),
    action: (id, path, method = 'POST', body) =>
      call(`${roomPath(id)}${path}`, { method, body }),
    // Ghi hình
    recordingCurrent: (id, signal) =>
      call(`${recordingPath(id)}/current`, { signal }),
    startRecording: (id, layout) =>
      call(recordingPath(id), { method: 'POST', body: layout ? { layout } : {} }),
    stopRecording: (id, recordingId) =>
      call(`${recordingPath(id, recordingId)}/stop`, { method: 'POST' }),
    playbackUrl: (id, recordingId, purpose) =>
      call(`${recordingPath(id, recordingId)}/playback-url`, {
        method: 'POST',
        body: { purpose },
      }),
    removeRecording: (id, recordingId) =>
      call(recordingPath(id, recordingId), { method: 'DELETE' }),
    createRecordingSchedule: (id, body) =>
      call(`${roomPath(id)}/recording-schedules`, { method: 'POST', body }),
    cancelRecordingSchedule: (id, scheduleId) =>
      call(`${roomPath(id)}/recording-schedules/${encodeURIComponent(scheduleId)}`, {
        method: 'DELETE',
      }),
    myRecordings: (query = {}, signal) => {
      const params = new URLSearchParams(
        Object.entries(query).filter(([, value]) => value !== undefined && value !== ''),
      )
      const search = params.toString()
      return request('/recordings' + (search ? '?' + search : ''), { token, signal })
    },
  }
}
