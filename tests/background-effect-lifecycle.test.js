import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useBackgroundEffect } from '../src/hooks/useBackgroundEffect.js'

test('Bộ xử lý theo vòng đời camera và trả lại luồng gốc khi không bật được hiệu ứng', async () => {
  const dom = new JSDOM('<div id="root"></div>')
  const globals = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true }
  Object.assign(globalThis, globals)
  const root = createRoot(document.getElementById('root'))
  const calls = []
  const track = {
    mediaStreamTrack: { readyState: 'live' },
    processor: null,
    getProcessor() { return this.processor },
    async setProcessor(processor) {
      calls.push('gắn')
      if (this.fail) throw new Error('Không khởi tạo được bộ xử lý')
      this.processor = processor
    },
    async stopProcessor() {
      calls.push('tháo')
      await this.processor.destroy()
      this.processor = null
    },
  }
  const library = {
    BackgroundProcessor() {
      calls.push('tạo')
      return {
        async switchTo(options) { calls.push(options) },
        async destroy() { calls.push('dọn') },
      }
    },
  }
  const resetAfterError = () => calls.push('báo lỗi')
  let changeCamera

  function Camera({ currentTrack, value }) {
    const switchDevice = useBackgroundEffect(currentTrack, { library, value, resetAfterError })
    return createElement('button', {
      onClick: () => {
        changeCamera = switchDevice(async () => {
          assert.equal(track.processor, null)
          calls.push('đổi camera')
        })
      },
    })
  }

  function render(value, currentTrack = track) {
    return act(async () => {
      root.render(createElement(StrictMode, null, createElement(Camera, { currentTrack, value })))
    })
  }

  try {
    await render('off')
    assert.deepEqual(calls, [])

    await render('blur-light')
    assert.deepEqual(calls.splice(0), ['tạo', { mode: 'background-blur', blurRadius: 6 }, 'gắn'])

    await render('blur-strong')
    assert.deepEqual(calls.splice(0), [{ mode: 'background-blur', blurRadius: 16 }])

    await act(async () => {
      document.querySelector('button').click()
      await changeCamera
    })
    assert.deepEqual(calls.splice(0), [
      'tháo', 'dọn', 'đổi camera', 'tạo', { mode: 'background-blur', blurRadius: 16 }, 'gắn',
    ])

    await render('blur-strong', null)
    assert.deepEqual(calls.splice(0), ['tháo', 'dọn'])
    await render('blur-strong')
    assert.ok(track.processor)

    await render('off')
    assert.equal(track.processor, null)
    calls.length = 0
    track.fail = true
    await render('mountains')
    assert.deepEqual(calls.splice(0), [
      'tạo', { mode: 'virtual-background', imagePath: '/backgrounds/mountains.svg' }, 'gắn', 'dọn', 'báo lỗi',
    ])
    assert.equal(track.processor, null)

    track.fail = false
    await render('sunset')
    assert.ok(track.processor)
  } finally {
    await act(async () => root.unmount())
    dom.window.close()
    for (const name of Object.keys(globals)) delete globalThis[name]
  }
  assert.equal(track.processor, null)
})
