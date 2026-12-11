import { useImperativeHandle, useRef, useState } from 'react'
import { useBackgroundEffect } from '../hooks/useBackgroundEffect'
import { usePreviewCapture } from '../hooks/usePreviewCapture'
import BackgroundEffectMenu from './BackgroundEffectMenu'
import { Notice } from './Common'
import Icon from './Icon'

export default function CameraPreview({
  ref,
  camera,
  cameraAllowed,
  deviceId,
  onToggle,
  background,
  name,
  compact = false,
  children,
}) {
  const video = useRef(null)
  const [message, setMessage] = useState('')
  const { track, stop } = usePreviewCapture({
    kind: 'video',
    enabled: camera,
    deviceId,
    video,
    onResult: (error) => {
      setMessage(error)
      if (error) onToggle(false)
    },
  })
  useBackgroundEffect(track, background)
  useImperativeHandle(ref, () => ({ stop }))

  const controls = (
    <div className="preview-controls">
      {children}
      <button
        type="button"
        aria-pressed={camera}
        disabled={!cameraAllowed}
        title={!cameraAllowed ? 'Chủ trì đã khóa quyền bật camera' : undefined}
        onClick={() => onToggle(!camera)}
      >
        <Icon name="camera" off={!camera} />
        {camera ? 'Tắt video' : compact ? 'Xem trước camera' : 'Bật video'}
      </button>
      <BackgroundEffectMenu background={background} disabled={!cameraAllowed} />
    </div>
  )

  return (
    <>
      <div className={compact ? 'gate-camera-preview' : 'preview-video-space'}>
        <div className="preview-video" hidden={compact && !camera}>
          <video ref={video} autoPlay playsInline muted hidden={!camera} />
          {!camera && name && <strong>{name}</strong>}
          {name && <span className="preview-name">{name}</span>}
          {!compact && controls}
        </div>
        {compact && controls}
      </div>
      <Notice kind="info">{message}</Notice>
    </>
  )
}
