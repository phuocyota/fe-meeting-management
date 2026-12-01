import { useEffect, useState } from 'react'
import {
  canPromptInstall,
  isStandalone,
  platformInfo,
  promptInstall,
  subscribeInstall,
} from '../utils/install'

const downloadIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v12m-5-5 5 5 5-5M4 19h16" />
  </svg>
)

function guideFor({ ios, android, inApp }) {
  if (inApp)
    return {
      title: 'Mở bằng trình duyệt để cài app',
      steps: [
        'Bấm nút ••• (góc trên bên phải).',
        ios ? 'Chọn "Mở trong trình duyệt" / "Mở bằng Safari".' : 'Chọn "Mở trong trình duyệt" / "Mở bằng Chrome".',
        'Ở trang vừa mở, bấm lại nút "Cài app".',
      ],
    }
  if (ios)
    return {
      title: 'Cài Ichi Meeting lên iPhone/iPad',
      steps: [
        'Mở trang này bằng Safari.',
        'Bấm nút Chia sẻ (ô vuông có mũi tên ↑) ở thanh dưới.',
        'Chọn "Thêm vào MH chính" (Add to Home Screen) rồi bấm "Thêm".',
        'Mở Ichi Meeting từ biểu tượng ngoài màn hình chính: app chạy toàn màn hình, không còn thanh điều hướng.',
      ],
    }
  return {
    title: 'Cài Ichi Meeting',
    steps: android
      ? [
          'Bấm nút ⋮ của Chrome (góc trên bên phải).',
          'Chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".',
        ]
      : [
          'Bấm biểu tượng cài đặt (màn hình có mũi tên ↓) ở cuối thanh địa chỉ,',
          'hoặc mở menu trình duyệt và chọn "Cài đặt Ichi Meeting".',
        ],
  }
}

export default function InstallAppButton() {
  const [standalone] = useState(isStandalone)
  const [platform] = useState(platformInfo)
  const [canPrompt, setCanPrompt] = useState(canPromptInstall)
  const [guide, setGuide] = useState(null)

  useEffect(() => subscribeInstall(() => setCanPrompt(canPromptInstall())), [])

  // Đã chạy dưới dạng app thì không cần nút. Máy tính chỉ hiện khi trình duyệt cho cài.
  const mobile = platform.ios || platform.android || platform.inApp
  if (standalone || (!canPrompt && !mobile)) return null

  async function install() {
    if (canPrompt && !platform.inApp) {
      await promptInstall()
      return
    }
    setGuide(guideFor(platform))
  }

  return (
    <>
      <button
        type="button"
        className="install-app"
        onClick={install}
        aria-label="Cài app Ichi Meeting"
        title="Cài app"
      >
        {downloadIcon}
        <span>Cài app</span>
      </button>
      {guide && (
        <div className="modal-backdrop" onClick={() => setGuide(null)}>
          <section
            className="modal card install-guide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setGuide(null)
            }}
          >
            <h2 id="install-guide-title">{guide.title}</h2>
            <ol>
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="button-row">
              <button autoFocus onClick={() => setGuide(null)}>
                Đã hiểu
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
