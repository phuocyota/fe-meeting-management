import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyRecordingMessage,
  defaultScheduleStart,
  formatBytes,
  formatDuration,
  isRecordingLive,
  parseScheduleInput,
  recordingTransitionMessage,
  toLocalInputValue,
} from '../src/utils/recording.js'

const M = 'm1'
const base = { enabled: true, canManage: true, recording: null, schedule: null }

test('realtime: chỉ nhận thông báo của đúng cuộc họp, bản ghi xong thì tắt chỉ báo', () => {
  const active = { id: 'r1', status: 'active' }
  let state = applyRecordingMessage(base, { type: 'recording_changed', meetingId: 'other', recording: active }, M)
  assert.equal(state, base)
  state = applyRecordingMessage(base, { type: 'recording_changed', meetingId: M, recording: active }, M)
  assert.deepEqual(state.recording, active)
  // thông báo muộn của bản ghi cũ không xoá bản ghi đang chạy
  const stale = applyRecordingMessage(state, { type: 'recording_changed', meetingId: M, recording: { id: 'r0', status: 'completed' } }, M)
  assert.deepEqual(stale.recording, active)
  const done = applyRecordingMessage(state, { type: 'recording_changed', meetingId: M, recording: { id: 'r1', status: 'completed' } }, M)
  assert.equal(done.recording, null)
  const scheduled = applyRecordingMessage(base, { type: 'recording_schedule_changed', meetingId: M, schedule: { id: 's1' } }, M)
  assert.deepEqual(scheduled.schedule, { id: 's1' })
  assert.equal(applyRecordingMessage(scheduled, { type: 'recording_schedule_changed', meetingId: M, schedule: null }, M).schedule, null)
  assert.equal(applyRecordingMessage(base, null, M), base)
})

test('thông báo khi bắt đầu/dừng ghi', () => {
  assert.equal(isRecordingLive({ status: 'stopping' }), true)
  assert.equal(isRecordingLive({ status: 'failed' }), false)
  assert.equal(recordingTransitionMessage(null, { status: 'starting' }), 'Cuộc họp đang được ghi hình.')
  assert.equal(recordingTransitionMessage({ status: 'active' }, null), 'Đã dừng ghi hình.')
  assert.equal(recordingTransitionMessage({ status: 'starting' }, { status: 'active' }), null)
  assert.equal(recordingTransitionMessage(null, null), null)
})

test('lên lịch: mặc định 8:00 sáng mai, kiểm tra giờ hẹn', () => {
  const now = new Date(2026, 11, 1, 21, 30)
  const start = defaultScheduleStart(now)
  assert.equal(toLocalInputValue(start), '2026-12-02T08:00')
  assert.equal(+parseScheduleInput('2026-12-02T08:00', now), +start)
  assert.throws(() => parseScheduleInput('', now), /hợp lệ/)
  assert.throws(() => parseScheduleInput('2026-12-01T09:00', now), /tương lai/)
  assert.throws(() => parseScheduleInput('2028-01-01T08:00', now), /1 năm/)
})

test('định dạng thời lượng và dung lượng', () => {
  assert.equal(formatDuration(65_000), '1:05')
  assert.equal(formatDuration(3_725_000), '1:02:05')
  assert.equal(formatDuration(null), '')
  assert.equal(formatBytes(512), '512 B')
  assert.equal(formatBytes(1536 * 1024), '1.5 MB')
})
