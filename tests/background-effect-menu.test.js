import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('Nút hiệu ứng nền hiển thị ở màn xem trước và toolbar khi thư viện chưa khả dụng', async () => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  try {
    const { default: Menu } = await vite.ssrLoadModule('/src/components/BackgroundEffectMenu.jsx')
    for (const toolbar of [false, true]) {
      for (const [availability, message] of [
        ['loading', /Đang tải hiệu ứng nền…/],
        ['unsupported', /Trình duyệt này chưa hỗ trợ hiệu ứng nền/],
        ['error', /Chưa tải được hiệu ứng nền/],
      ]) {
        const markup = renderToStaticMarkup(createElement(Menu, {
          toolbar,
          background: { value: 'off', library: null, availability },
        }))
        const { window } = new JSDOM(markup)
        try {
          const trigger = window.document.querySelector('button[aria-label="Hiệu ứng nền"]')
          assert.ok(trigger)
          assert.equal(trigger.disabled, false)
          assert.equal(trigger.classList.contains('toolbar-button'), toolbar)
          assert.match(window.document.querySelector('dialog [role="status"]').textContent, message)
          assert.equal(window.document.querySelector('dialog fieldset'), null)
        } finally {
          window.close()
        }
      }
    }
  } finally {
    await vite.close()
  }
})
