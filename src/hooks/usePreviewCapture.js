import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { LocalVideoTrack } from 'livekit-client'

export function usePreviewCapture({ kind, enabled, deviceId, video, onResult }) {
  const [track, setTrack] = useState(null)
  const release = useRef(null)
  const report = useEffectEvent(onResult)

  useEffect(() => {
    if (!enabled) return
    let active = true
    let stream
    let camera
    const element = video?.current

    function stop() {
      active = false
      const ready = stream?.getTracks().some((item) => item.readyState === 'live') ?? false
      if (camera) {
        camera.detach(element)
        camera.stop()
        camera = null
      } else {
        stream?.getTracks().forEach((item) => item.stop())
      }
      stream = null
      return ready
    }

    release.current = stop
    async function capture() {
      try {
        const item = await navigator.mediaDevices.getUserMedia({
          [kind]: deviceId ? { deviceId: { exact: deviceId } } : true,
        })
        if (!active) {
          item.getTracks().forEach((mediaTrack) => mediaTrack.stop())
          return
        }
        stream = item
        if (element) {
          const raw = stream.getVideoTracks()[0]
          camera = new LocalVideoTrack(raw, raw.getConstraints(), true)
          camera.attach(element)
          setTrack(camera)
        }
        report('')
      } catch {
        if (active) {
          stop()
          report(kind === 'video' ? 'Chưa truy cập được camera. Hãy kiểm tra quyền camera.' :
            'Chưa truy cập được micro. Hãy kiểm tra quyền micro.')
        }
      }
    }

    // Defer capture so a discarded effect never opens a device prompt.
    Promise.resolve().then(() => {
      if (active) return capture()
    })
    return () => {
      stop()
      release.current = null
    }
  }, [kind, enabled, deviceId, video])

  return { track: enabled ? track : null, stop: () => release.current?.() ?? false }
}
