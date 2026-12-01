// Cài web thành app (PWA). Chrome/Edge/Android bắn sự kiện beforeinstallprompt rất sớm,
// nên phải bắt ngay khi tải trang rồi giữ lại cho nút "Cài app" dùng.
let deferredPrompt = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })
}

export function subscribeInstall(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const canPromptInstall = () => Boolean(deferredPrompt)

export async function promptInstall() {
  const event = deferredPrompt
  if (!event) return false
  deferredPrompt = null
  notify()
  await event.prompt()
  const { outcome } = await event.userChoice
  return outcome === 'accepted'
}

export function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

export function platformInfo() {
  const ua = window.navigator.userAgent || ''
  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes('Macintosh') && window.navigator.maxTouchPoints > 1)
  // Trình duyệt nhúng trong app (Facebook, Messenger, Instagram, Zalo, TikTok...) không cài được PWA.
  const inApp = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Zalo|Line\/|TikTok|musical_ly/i.test(ua)
  const android = /Android/i.test(ua)
  return { ios, android, inApp }
}
