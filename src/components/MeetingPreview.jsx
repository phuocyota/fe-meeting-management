import { useRef, useState } from 'react'
import { useAuth } from '../auth/context'
import { usePreviewCapture } from '../hooks/usePreviewCapture'
import { previewMediaPermissions } from '../utils/meeting'
import { Brand, Notice, ThemeToggle } from './Common'
import CameraPreview from './CameraPreview'
import DevicePicker from './DevicePicker'
import Icon from './Icon'

export default function MeetingPreview({
  admission,
  background,
  onEnter,
  onLeave,
  statusNotice,
}) {
  const { session, identityId } = useAuth()
  const [choices, setChoices] = useState({
    audio: false,
    video: false,
    audioDevice: '',
    videoDevice: '',
  })
  const [micMessage, setMicMessage] = useState('')
  const cameraPreview = useRef(null)
  const { person, micAllowed, cameraAllowed } = previewMediaPermissions(admission, identityId)
  const name =
    session?.user.name ||
    admission.guest?.name ||
    (() => {
      try {
        return JSON.parse(
          sessionStorage.getItem(`guest:${admission.meeting.id}`),
        )?.name
      } catch {
        return ''
      }
    })() ||
    person?.name ||
    'Bạn'
  const audio = choices.audio && micAllowed
  const camera = choices.video && cameraAllowed
  const mic = usePreviewCapture({
    kind: 'audio',
    enabled: audio,
    deviceId: choices.audioDevice,
    onResult: (error) => {
      setMicMessage(error)
      if (error) setChoices((previous) => ({ ...previous, audio: false }))
    },
  })

  function enter() {
    onEnter({
      ...choices,
      audio: mic.stop(),
      video: cameraPreview.current.stop(),
    })
  }
  return (
    <main className="preview-page">
      <Brand />
      <ThemeToggle className="floating-theme-toggle" />
      <section className="preview-content">
        <h1>{admission.meeting.title}</h1>
        <p>Kiểm tra âm thanh và video trước khi vào</p>
        <CameraPreview
          ref={cameraPreview}
          camera={camera}
          cameraAllowed={cameraAllowed}
          deviceId={choices.videoDevice}
          onToggle={(video) => setChoices((previous) => ({ ...previous, video }))}
          background={background}
          name={name}
        >
          <button
            type="button"
            aria-pressed={audio}
            disabled={!micAllowed}
            title={!micAllowed ? 'Chủ trì đã khóa quyền bật micro' : undefined}
            onClick={() => setChoices({ ...choices, audio: !audio })}
          >
            <Icon name="mic" off={!audio} />
            {audio ? 'Tắt tiếng' : 'Bật tiếng'}
          </button>
        </CameraPreview>
        {(!micAllowed || !cameraAllowed) && (
          <p className="small">
            Chủ trì đã khóa{' '}
            {!micAllowed && !cameraAllowed
              ? 'micro và camera'
              : !micAllowed
              ? 'micro'
              : 'camera'}{' '}
            của bạn.
          </p>
        )}
        <div className="preview-devices">
          <DevicePicker
            kind="audioinput"
            value={choices.audioDevice}
            disabled={!micAllowed}
            onChange={(audioDevice) => setChoices({ ...choices, audioDevice })}
          />
          <DevicePicker
            kind="videoinput"
            value={choices.videoDevice}
            disabled={!cameraAllowed}
            onChange={(videoDevice) => setChoices({ ...choices, videoDevice })}
          />
        </div>
        <label className="preview-display-name">
          Tên hiển thị
          <input value={name} readOnly />
        </label>
        <Notice kind="info">{micMessage}</Notice>
        <Notice kind="info">{background.message}</Notice>
        {statusNotice}
        <div className="button-row">
          <button onClick={onLeave}>Hủy</button>
          <button className="primary" onClick={enter}>
            Vào cuộc họp
          </button>
        </div>
      </section>
    </main>
  )
}
