import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  BACKGROUND_OPTIONS,
  MAX_SAVED_BACKGROUND_SIZE,
  NO_BACKGROUND,
  readBackgroundEffect,
  saveBackgroundEffect,
} from '../utils/backgroundEffect.js'

export function useBackgroundPreference(enabled) {
  const [value, setValue] = useState(() => readBackgroundEffect())
  const [{ library, availability }, setSupport] = useState({
    library: null,
    availability: 'loading',
  })
  const [message, setMessage] = useState('')

  const select = useCallback((next) => {
    const saved = saveBackgroundEffect(next)
    setValue(next)
    setMessage(
      next.length >= MAX_SAVED_BACKGROUND_SIZE
        ? 'Ảnh nền vượt giới hạn lưu 2 MB, chỉ dùng trong phiên này.'
        : !saved && next !== NO_BACKGROUND
          ? 'Không lưu được hiệu ứng nền. Lựa chọn chỉ dùng trong phiên này.'
          : '',
    )
  }, [])

  const resetAfterError = useCallback(() => {
    saveBackgroundEffect(NO_BACKGROUND)
    setValue(NO_BACKGROUND)
    setMessage('Không bật được hiệu ứng nền. Camera vẫn hoạt động bình thường.')
  }, [])

  useEffect(() => {
    if (!enabled || availability !== 'loading') return
    let active = true
    import('@livekit/track-processors')
      .then((module) => {
        if (!active) return
        const supported = module.supportsBackgroundProcessors()
        setSupport({
          library: supported ? module : null,
          availability: supported ? 'ready' : 'unsupported',
        })
      })
      .catch(() => {
        if (active) setSupport({ library: null, availability: 'error' })
      })
    return () => {
      active = false
    }
  }, [enabled, availability])

  return { value, library, availability, message, select, resetAfterError }
}

async function removeProcessor(state) {
  const { track, processor } = state
  state.track = null
  state.processor = null
  if (processor && track.getProcessor() === processor) {
    await track.stopProcessor(false)
  }
}

function enqueue(state, action) {
  const pending = state.pending.then(action)
  state.pending = pending.catch(() => {})
  return pending
}

export function useBackgroundEffect(track, { library, value, resetAfterError }) {
  const processorName = `meeting-background-${useId()}`
  const queue = useRef({ pending: Promise.resolve(), track: null, processor: null })
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const state = queue.current
    return () => {
      enqueue(state, () => removeProcessor(state)).catch(() => {})
    }
  }, [])

  useEffect(() => {
    let active = true
    const state = queue.current
    enqueue(state, async () => {
      if (!active) return
      if (state.track !== track || value === NO_BACKGROUND) await removeProcessor(state)
      if (
        !active || !library || !track ||
        value === NO_BACKGROUND || track.isMuted || track.mediaStreamTrack.readyState !== 'live'
      ) return

      const preset = BACKGROUND_OPTIONS.find(({ id }) => id === value)
      const options = preset?.blurRadius
        ? { mode: 'background-blur', blurRadius: preset.blurRadius }
        : { mode: 'virtual-background', imagePath: preset?.imagePath ?? value }

      if (state.processor && track.getProcessor() === state.processor) {
        await state.processor.switchTo(options)
        return
      }

      // Cấu hình ảnh trước khi gắn để bắt được lỗi tải ảnh và giữ luồng camera gốc.
      const processor = library.BackgroundProcessor(
        { mode: 'disabled', maxFps: 24 },
        processorName,
      )
      try {
        await processor.switchTo(options)
        if (!active || track.isMuted || track.mediaStreamTrack.readyState !== 'live') {
          await processor.destroy()
          return
        }
        await track.setProcessor(processor)
        state.track = track
        state.processor = processor
      } catch (error) {
        if (track.getProcessor() === processor) {
          await track.stopProcessor(false).catch(() => {})
        } else {
          await processor.destroy().catch(() => {})
        }
        throw error
      }
    }).catch(() => {
      if (active && track?.mediaStreamTrack.readyState === 'live') resetAfterError()
    })
    return () => {
      active = false
    }
  }, [track, library, value, resetAfterError, revision, processorName])

  return function changeCamera(switchDevice) {
    if (!library || value === NO_BACKGROUND) return switchDevice()
    const state = queue.current
    // Đổi thiết bị trên luồng gốc để lỗi của bộ xử lý không làm gián đoạn việc đổi camera.
    return enqueue(state, async () => {
      try {
        await removeProcessor(state)
        return await switchDevice()
      } finally {
        setRevision((previous) => previous + 1)
      }
    })
  }
}
