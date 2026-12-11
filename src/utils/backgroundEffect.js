export const BACKGROUND_STORAGE_KEY = 'meeting:camera-background'
export const MAX_SAVED_BACKGROUND_SIZE = 2 * 1024 * 1024
export const NO_BACKGROUND = 'off'

export const BACKGROUND_OPTIONS = [
  { id: NO_BACKGROUND, label: 'Tắt' },
  { id: 'blur-light', label: 'Làm mờ nhẹ', blurRadius: 6 },
  { id: 'blur-strong', label: 'Làm mờ mạnh', blurRadius: 16 },
  { id: 'mountains', label: 'Núi xanh', imagePath: '/backgrounds/mountains.svg' },
  { id: 'sunset', label: 'Hoàng hôn', imagePath: '/backgrounds/sunset.svg' },
  { id: 'studio', label: 'Phòng làm việc', imagePath: '/backgrounds/studio.svg' },
]

export function isBackgroundImage(value) {
  return typeof value === 'string' && /^data:image\/[\w.+-]+;base64,/i.test(value)
}

export function readBackgroundEffect(storage) {
  try {
    const value = (storage ?? globalThis.localStorage).getItem(BACKGROUND_STORAGE_KEY)
    if (BACKGROUND_OPTIONS.some(({ id }) => id === value)) return value
    if (isBackgroundImage(value) && value.length < MAX_SAVED_BACKGROUND_SIZE)
      return value
  } catch {
    // Có thể trình duyệt đã chặn quyền lưu trữ.
  }
  return NO_BACKGROUND
}

export function saveBackgroundEffect(value, storage) {
  try {
    storage ??= globalThis.localStorage
    if (value.length < MAX_SAVED_BACKGROUND_SIZE) {
      storage.setItem(BACKGROUND_STORAGE_KEY, value)
      return true
    }
    storage.removeItem(BACKGROUND_STORAGE_KEY)
  } catch {
    // Cố gắng xóa lựa chọn cũ để tránh khôi phục nhầm sau khi hết phiên.
    try {
      storage?.removeItem(BACKGROUND_STORAGE_KEY)
    } catch {
      // Trình duyệt không cho phép thay đổi lựa chọn đã lưu.
    }
  }
  return false
}
