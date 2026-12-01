import { useCallback, useEffect, useRef, useState } from 'react'
import { useRoomContext } from '@livekit/components-react'
import { RoomEvent } from 'livekit-client'
import { useAuth } from '../auth/context'
import {
  applyRecordingMessage,
  recordingTransitionMessage,
} from '../utils/recording'

const EMPTY = { enabled: false, canManage: false, recording: null, schedule: null }

/**
 * Trạng thái ghi hình của phòng: hỏi API khi vào/kết nối lại (người vào sau thấy ngay),
 * cập nhật realtime qua topic meeting.recording; RecordingStatusChanged của LiveKit và
 * đồng bộ 30 giây là lớp dự phòng khi mất gói dữ liệu.
 */
export function useRecording(id, report) {
  const { api } = useAuth()
  const room = useRoomContext()
  const [state, setState] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const previous = useRef(null)

  const load = useCallback(
    async (signal) => {
      try {
        setState(await api.recordingCurrent(id, signal))
      } catch {
        // Lỗi API ghi hình không được làm gián đoạn cuộc họp; lần đồng bộ sau thử lại.
      }
    },
    [api, id],
  )

  useEffect(() => {
    const controller = new AbortController()
    const refresh = () => load(controller.signal)
    function dataReceived(payload, _participant, _kind, topic) {
      if (topic !== 'meeting.recording') return
      let data
      try {
        data = JSON.parse(new TextDecoder().decode(payload))
      } catch {
        return
      }
      setState((current) => applyRecordingMessage(current, data, id))
    }
    const handlers = [
      [RoomEvent.Connected, refresh],
      [RoomEvent.Reconnected, refresh],
      [RoomEvent.RecordingStatusChanged, refresh],
      [RoomEvent.DataReceived, dataReceived],
    ]
    handlers.forEach(([event, handler]) => room.on(event, handler))
    refresh()
    const interval = setInterval(refresh, 30000)
    return () => {
      controller.abort()
      clearInterval(interval)
      handlers.forEach(([event, handler]) => room.off(event, handler))
    }
  }, [id, load, room])

  useEffect(() => {
    const message = recordingTransitionMessage(previous.current, state.recording)
    previous.current = state.recording
    if (message) report(message, 'info')
  }, [state.recording, report])

  const run = useCallback(
    async (action) => {
      setBusy(true)
      try {
        await action()
      } catch (error) {
        report(error.message, 'error')
      } finally {
        await load()
        setBusy(false)
      }
    },
    [load, report],
  )
  const recordingId = state.recording?.id
  const start = useCallback(() => run(() => api.startRecording(id)), [api, id, run])
  const stop = useCallback(
    () => recordingId && run(() => api.stopRecording(id, recordingId)),
    [api, id, run, recordingId],
  )
  return { ...state, busy, start, stop }
}
