import { useEffect, useId, useRef, useState } from 'react'
import { BACKGROUND_OPTIONS, isBackgroundImage, NO_BACKGROUND } from '../utils/backgroundEffect'
import Icon from './Icon'

const availabilityMessages = {
  loading: 'Đang tải hiệu ứng nền…',
  unsupported: 'Trình duyệt này chưa hỗ trợ hiệu ứng nền. Hãy dùng Chrome, Edge hoặc Safari bản mới trên máy tính.',
  error: 'Chưa tải được hiệu ứng nền. Hãy tải lại trang để thử lại.',
}

export default function BackgroundEffectMenu({ background, disabled, toolbar = false }) {
  const dialog = useRef(null)
  const fileInput = useRef(null)
  const reader = useRef(null)
  const title = useId()
  const [error, setError] = useState('')
  const { value, library, availability, select } = background

  useEffect(() => () => reader.current?.abort(), [])
  useEffect(() => {
    if (disabled) dialog.current?.close()
  }, [disabled])

  function choose(next) {
    select(next)
    dialog.current.close()
  }

  function readImage(event) {
    const input = event.target
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    reader.current?.abort()
    setError('')
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn một tệp ảnh.')
      return
    }

    const current = new FileReader()
    reader.current = current
    current.onerror = () => setError('Không đọc được ảnh đã chọn.')
    current.onload = async () => {
      try {
        if (!isBackgroundImage(current.result)) throw new Error()
        const image = new Image()
        image.src = current.result
        await image.decode()
        if (reader.current === current && dialog.current?.open && !input.matches(':disabled')) {
          choose(current.result)
        }
      } catch {
        if (reader.current === current && dialog.current?.open) {
          setError('Không mở được ảnh đã chọn.')
        }
      }
    }
    current.readAsDataURL(file)
  }

  return (
    <>
      <button
        type="button"
        className={toolbar ? 'toolbar-button background-effect-trigger' : 'background-effect-trigger'}
        aria-label="Hiệu ứng nền"
        title={disabled ? 'Bạn chưa được phép bật camera' : 'Hiệu ứng nền'}
        aria-haspopup="dialog"
        aria-pressed={value !== NO_BACKGROUND}
        disabled={disabled}
        onClick={() => {
          setError('')
          dialog.current.showModal()
        }}
      >
        <Icon name="background" />
        {toolbar ? (
          <span className="toolbar-label">
            <span className="label-full">Hiệu ứng nền</span>
            <span className="label-compact" aria-hidden="true" data-label="Nền" />
          </span>
        ) : (
          <span>Hiệu ứng nền</span>
        )}
      </button>
      <dialog
        ref={dialog}
        className="background-effect-dialog"
        aria-labelledby={title}
        onClose={() => {
          reader.current?.abort()
          reader.current = null
        }}
      >
        <div className="background-effect-heading">
          <h2 id={title}>Hiệu ứng nền</h2>
          <button
            type="button"
            aria-label="Đóng hiệu ứng nền"
            onClick={() => dialog.current.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        {library ? (
          <fieldset disabled={disabled} aria-label="Chọn hiệu ứng nền">
            <div className="background-effect-options">
              {BACKGROUND_OPTIONS.map(({ id, label, imagePath }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={value === id}
                  onClick={() => choose(id)}
                >
                  {imagePath && <img src={imagePath} alt="" loading="lazy" />}
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="background-effect-file"
              onClick={() => fileInput.current.click()}
            >
              Tải ảnh của tôi lên{isBackgroundImage(value) && ' (đang dùng)'}
            </button>
            <input ref={fileInput} type="file" accept="image/*" onChange={readImage} hidden />
            {error && <p role="alert">{error}</p>}
          </fieldset>
        ) : (
          <p className="background-effect-status" role="status">
            {availabilityMessages[availability]}
          </p>
        )}
      </dialog>
    </>
  )
}
