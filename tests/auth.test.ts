// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, expect, it, vi } from 'vitest'

import { AuthApi } from '../src/server/api/auth'
import { useAuthStore } from '../src/stores/auth'
import { avatarUrl } from '../src/utils/avatar'

afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

it('并发初始化只恢复一次，退出后迟到的会话失效', async () => {
  setActivePinia(createPinia())
  const auth = useAuthStore()
  const restore = vi.spyOn(AuthApi, 'restore').mockResolvedValue({
    subject: 'E001',
    user: { displayName: '工号一' },
    menus: [{ id: 1, title: '首页', path: '/dashboard' }],
  })
  const first = auth.restoreSession()
  const second = auth.restoreSession()
  await auth.logout()
  expect(await Promise.all([first, second])).toEqual([false, false])
  expect(restore).toHaveBeenCalledTimes(1)
  expect(auth.hasLogin).toBe(false)
})

it('账号头像稳定且可区分，优先使用上传的图片', () => {
  const user = { username: 'test1' }
  expect(avatarUrl(user)).toBe(avatarUrl({ ...user }))
  expect(avatarUrl(user)).not.toBe(avatarUrl({ username: 'test2' }))
  expect(avatarUrl({ ...user, avatar: 'custom.png' })).toBe('custom.png')
  expect(decodeURIComponent(avatarUrl({ username: '<test>' }))).not.toContain('<test>')
})
