import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BACKGROUND_OPTIONS,
  BACKGROUND_STORAGE_KEY,
  MAX_SAVED_BACKGROUND_SIZE,
  NO_BACKGROUND,
  isBackgroundImage,
  readBackgroundEffect,
  saveBackgroundEffect,
} from '../src/utils/backgroundEffect.js'

const imagePrefix = 'data:image/png;base64,'
const smallImage = `${imagePrefix}AA==`

function createStorage(value) {
  const values = new Map([[BACKGROUND_STORAGE_KEY, value]])
  return {
    getItem: (key) => values.get(key),
    setItem: (key, next) => values.set(key, next),
    removeItem: (key) => values.delete(key),
  }
}

test('Khôi phục các hiệu ứng có sẵn và ảnh nền đã lưu', () => {
  const storage = createStorage()
  assert.equal(readBackgroundEffect(storage), NO_BACKGROUND)
  for (const value of [...BACKGROUND_OPTIONS.map(({ id }) => id), smallImage]) {
    assert.equal(saveBackgroundEffect(value, storage), true)
    assert.equal(readBackgroundEffect(storage), value)
  }
})

test('Chỉ chấp nhận lựa chọn hợp lệ và URL dữ liệu ảnh', () => {
  assert.equal(isBackgroundImage(smallImage), true)
  for (const value of ['https://example.com/image.jpg', 'blob:ảnh', 'data:text/html;base64,AA==', 'lỗi']) {
    assert.equal(isBackgroundImage(value), false)
    assert.equal(readBackgroundEffect(createStorage(value)), NO_BACKGROUND)
  }
})

test('Ảnh đạt ngưỡng 2 MB chỉ dùng trong phiên và xóa lựa chọn đã lưu trước đó', () => {
  const belowLimit = imagePrefix.padEnd(MAX_SAVED_BACKGROUND_SIZE - 1, 'A')
  const atLimit = `${belowLimit}A`
  const storage = createStorage()
  assert.equal(saveBackgroundEffect(belowLimit, storage), true)
  assert.equal(readBackgroundEffect(storage), belowLimit)
  assert.equal(saveBackgroundEffect(atLimit, storage), false)
  assert.equal(storage.getItem(BACKGROUND_STORAGE_KEY), undefined)
  assert.equal(readBackgroundEffect(createStorage(atLimit)), NO_BACKGROUND)
})

test('Quyền lưu trữ bị chặn hoặc hết dung lượng không làm hỏng lựa chọn', () => {
  const blocked = {
    getItem() { throw new Error('Lưu trữ bị chặn') },
    setItem() { throw new Error('Lưu trữ bị chặn') },
    removeItem() { throw new Error('Lưu trữ bị chặn') },
  }
  assert.equal(readBackgroundEffect(blocked), NO_BACKGROUND)
  assert.equal(saveBackgroundEffect(smallImage, blocked), false)

  const full = createStorage('blur-light')
  full.setItem = () => { throw new Error('Hết dung lượng') }
  assert.equal(saveBackgroundEffect(smallImage, full), false)
  assert.equal(readBackgroundEffect(full), NO_BACKGROUND)
})
