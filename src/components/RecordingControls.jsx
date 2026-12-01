import { formatSchedule } from '../utils/meeting'
import { isRecordingLive, recordingStatusLabels } from '../utils/recording'

/** Chỉ báo cho mọi người trong phòng: đang ghi hình, hoặc lịch tự ghi sắp tới. */
export function RecordingIndicator({ recording, schedule }) {
  if (isRecordingLive(recording))
    return (
      <span className="recording-badge" role="status" aria-live="polite">
        <span className="recording-dot" aria-hidden="true" />
        {recordingStatusLabels[recording.status]}
      </span>
    )
  if (schedule)
    return (
      <span className="recording-badge scheduled" title="Lịch tự ghi hình">
        Tự ghi hình lúc {formatSchedule(schedule.startAt)}
      </span>
    )
  return null
}

/** Nút ghi/dừng: chỉ hiện cho chủ trì/đồng chủ trì khi máy chủ cho phép (canManage). */
export function RecordingButton({ canManage, recording, busy, onStart, onStop }) {
  if (!canManage) return null
  const live = isRecordingLive(recording)
  const stopping = recording?.status === 'stopping'
  const label = busy
    ? 'Đang xử lý…'
    : stopping
      ? 'Đang dừng…'
      : live
        ? 'Dừng ghi'
        : 'Ghi hình'
  return (
    <button
      className={`toolbar-button recording-toggle${live ? ' is-recording' : ''}`}
      aria-pressed={live}
      disabled={busy || stopping}
      title={live ? 'Dừng ghi hình' : 'Ghi hình cuộc họp (mọi người sẽ được thông báo)'}
      onClick={live ? onStop : onStart}
    >
      <span className="recording-dot" aria-hidden="true" />
      <span className="toolbar-label">{label}</span>
    </button>
  )
}
