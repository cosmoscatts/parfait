// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { createApp } from 'vue'

import { install } from '../src/modules/pinia'
import { useAuthStore } from '../src/stores/auth'
import { avatarUrl } from '../src/utils/avatar'

afterEach(() => {
  sessionStorage.removeItem('authStore')
})

it.each([
  ['旧版默认头像', new URL('./assets/default-avatar-85ff2b27.jpg', document.baseURI).href, undefined],
  ['自定义头像', 'data:image/png;base64,AA==', 'data:image/png;base64,AA=='],
  ['外站同名头像', 'https://example.com/assets/default-avatar-1234.jpg', 'https://example.com/assets/default-avatar-1234.jpg'],
])('恢复会话时正确处理%s', (_label, avatar, expected) => {
  sessionStorage.setItem('authStore', JSON.stringify({ user: { id: 1, avatar }, hasLogin: true }))
  const app = createApp({})
  install(app)
  const auth = app.runWithContext(() => useAuthStore())
  expect(auth.hasLogin).toBe(true)
  expect(auth.user?.avatar).toBe(expected)
  auth.$dispose()
})

it('账号头像稳定且可区分，优先使用上传的图片', () => {
  const user = { username: 'test1' }
  expect(avatarUrl(user)).toBe(avatarUrl({ ...user }))
  expect(avatarUrl(user)).not.toBe(avatarUrl({ username: 'test2' }))
  expect(avatarUrl({ ...user, avatar: 'custom.png' })).toBe('custom.png')
  expect(decodeURIComponent(avatarUrl({ username: '<test>' }))).not.toContain('<test>')
})
