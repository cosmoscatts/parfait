// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, expect, it, vi } from 'vitest'

import { AuthApi } from '../src/server/api/auth'
import { DEMO_KEY, readDemo } from '../src/server/demo/storage'
import { useAuthStore } from '../src/stores/auth'
import { avatarUrl } from '../src/utils/avatar'

afterEach(() => {
  sessionStorage.clear()
  localStorage.removeItem(DEMO_KEY)
  vi.restoreAllMocks()
})

it('从旧会话恢复时只使用有效身份，菜单和头像从最新资料重建', async () => {
  setActivePinia(createPinia())
  const data = readDemo()
  sessionStorage.setItem('authStore', JSON.stringify({
    user: { id: 2, avatar: './assets/default-avatar-85ff2b27.jpg' },
    hasLogin: true,
    version: 0,
    menus: [{ path: '/system/user' }],
  }))
  const auth = useAuthStore()
  expect(await auth.restoreSession()).toBe(true)
  expect(auth.menus.map(item => item.path)).toEqual(['/dashboard'])
  expect(auth.user?.avatar).toBeUndefined()
  const account = data.users.find(item => item.id === 2)
  if (!account) throw new Error('缺少测试账号')
  account.avatar = 'data:image/png;base64,AA=='
  localStorage.setItem(DEMO_KEY, JSON.stringify(data))
  await auth.refreshSession()
  expect(auth.user?.avatar).toBe(account.avatar)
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
