import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const session = {
  subject: '00021',
  user: { displayName: '李华', account: 'worker21', avatar: null, subtitle: null },
  actions: null,
  menus: [
    { id: 1, title: '首页', path: '/dashboard', icon: null, children: [] },
    { id: 2, title: '用户管理', path: '/system/user', children: null },
    { id: 3, title: '角色管理', path: '/system/role' },
  ],
}

// 只允许本地页面和静态资源直连。即使构建时配置了其他后端，也不能把测试凭据发出去。
test.beforeEach(async ({ context, baseURL }) => {
  await context.route('**/*', (route) => {
    const request = route.request()
    const local = new URL(request.url()).origin === baseURL
    if (local && request.method() === 'GET' && !['xhr', 'fetch'].includes(request.resourceType())) {
      return route.continue()
    }
    return route.abort()
  })
})

async function openLogin(page: Page) {
  await page.goto('/#/login')
  const username = page.getByPlaceholder('请输入你的账号...')
  const password = page.getByPlaceholder('请输入你的密码...')
  await expect(username).toHaveValue('')
  await expect(password).toHaveValue('')
  await expect(page.getByText('演示账号')).toHaveCount(0)
}

async function login(page: Page, account = 'worker21') {
  await page.getByPlaceholder('请输入你的账号...').fill(account)
  await page.getByPlaceholder('请输入你的密码...').fill('test-password')
  await page.getByRole('button', { name: '登录', exact: true }).click()
}

test('取得身份失败时不保存临时凭据，刷新仍需登录', async ({ page }) => {
  await page.route('/api/auth/login', route => route.fulfill({ json: { code: 0, data: { token: 'pending' } } }))
  await page.route('/api/auth/me', route => route.fulfill({ json: { code: 1, message: '身份不可用', data: null } }))
  await openLogin(page)
  await login(page)
  await expect(page.getByText('身份不可用')).toBeVisible()
  await expect(page).toHaveURL(/#\/login$/)
  expect(await page.evaluate(() => sessionStorage.getItem('PARFAIT_TOKEN'))).toBeNull()
  await page.reload()
  await expect(page.getByPlaceholder('请输入你的账号...')).toHaveValue('')
})

test('两个标签页分别登录后，刷新和退出只使用各自的凭据', async ({ context, page }) => {
  const other = await context.newPage()
  const logouts: string[] = []
  await context.route('/api/auth/**', (route) => {
    const request = route.request()
    const ok = (data: unknown) => route.fulfill({ json: { code: 0, data } })
    const authorization = request.headers().authorization
    switch (new URL(request.url()).pathname) {
      case '/api/auth/login':
        return ok({ token: request.postDataJSON().username })
      case '/api/auth/me': {
        const account = authorization?.slice('Bearer '.length)
        return ok({ ...session, subject: account, user: { displayName: account } })
      }
      case '/api/auth/logout':
        logouts.push(authorization)
        return ok(null)
      default:
        return route.abort()
    }
  })
  await Promise.all([openLogin(page), openLogin(other)])
  await login(page)
  const firstHeading = page.getByRole('heading', { name: /worker21/ })
  await expect(firstHeading).toBeVisible()
  await login(other, 'worker22')
  const secondHeading = other.getByRole('heading', { name: /worker22/ })
  await expect(secondHeading).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('PARFAIT_TOKEN'))).toBeNull()
  await page.reload()
  await expect(firstHeading).toBeVisible()
  await page.getByAltText('头像').hover()
  await page.getByText('退出登录', { exact: true }).click()
  await expect(page).toHaveURL(/#\/login$/)
  expect(logouts).toEqual(['Bearer worker21'])
  await other.reload()
  await expect(secondHeading).toBeVisible()
})

for (const failure of ['401', '身份数据无效']) {
  test(`保存资料后刷新遇到${failure}，退出登录且不重复提示刷新失败`, async ({ page }) => {
    let saved = false
    await page.route('/api/auth/login', route => route.fulfill({ json: { code: 0, data: { token: 'access-21' } } }))
    await page.route('/api/auth/me', (route) => {
      if (!saved) return route.fulfill({ json: { code: 0, data: session } })
      if (failure === '401') return route.fulfill({ status: 401, json: { message: 'expired' } })
      return route.fulfill({ json: { code: 0, data: { ...session, menus: null } } })
    })
    await page.route('/api/auth/logout', route => route.fulfill({ json: { code: 0, data: null } }))
    await page.route('/api/profile', (route) => {
      if (route.request().method() === 'PUT') saved = true
      return route.fulfill({ json: { code: 0, data: { name: '李华' } } })
    })
    await openLogin(page)
    await login(page)
    await expect(page).toHaveURL(/#\/dashboard$/)
    await page.goto('/#/profile')
    await page.getByPlaceholder('请输入名称...').fill('小李')
    await page.getByText('更新信息', { exact: true }).click()
    await expect(page.getByPlaceholder('请输入你的账号...')).toBeVisible()
    await expect(page).toHaveURL(/#\/login$/)
    expect(await page.evaluate(() => sessionStorage.getItem('PARFAIT_TOKEN'))).toBeNull()
    if (failure === '401') expect(await page.getByText('登录状态已失效，请重新登录').count()).toBe(1)
    expect(await page.getByText('资料已保存，刷新失败，请重试').count()).toBe(0)
  })
}

test('通过 HTTP 登录、刷新、访问用户与角色授权，401 后退出', async ({ page }) => {
  const requests: string[] = []
  let expired = false
  await page.route('/api/**', (route) => {
    const request = route.request()
    const { pathname } = new URL(request.url())
    const key = request.method() + ' ' + pathname
    requests.push(key)
    const ok = (data: unknown) => route.fulfill({ json: { code: 0, data } })
    if (key === 'POST /api/auth/login') {
      expect(request.postDataJSON()).toEqual({ username: 'worker21', password: 'test-password' })
      return ok({ token: 'access-21' })
    }
    expect(request.headers().authorization).toBe('Bearer access-21')
    if (expired) return route.fulfill({ status: 401, json: { message: 'expired' } })
    switch (key) {
      case 'GET /api/auth/me':
        return ok(session)
      case 'GET /api/roles/options':
        return ok([{ value: 9, label: '采购员' }])
      case 'GET /api/users':
        return ok({ total: 1, records: [{ id: 21, username: 'worker21', name: '李华', roleId: 9, roleName: '采购员' }] })
      case 'GET /api/roles':
        return ok({ total: 1, records: [{ id: 9, name: '采购员', description: '采购管理', menuIdList: [1] }] })
      case 'GET /api/menus':
        return ok(session.menus)
      default:
        return route.fulfill({ status: 404 })
    }
  })

  await openLogin(page)
  await login(page)
  await expect(page.getByRole('heading', { name: /李华/ })).toBeVisible()
  await expect(page.getByRole('button', { name: '消息通知' })).toHaveCount(0)
  await page.goto('/#/system/user')
  await expect(page.getByRole('row').filter({ hasText: 'worker21' })).toContainText('采购员')
  await page.reload()
  await expect(page.getByRole('row').filter({ hasText: 'worker21' })).toBeVisible()
  expect(requests.filter(item => item === 'GET /api/auth/me')).toHaveLength(2)
  await page.goto('/#/system/role')
  await page.getByRole('row').filter({ hasText: '采购员' }).getByText('编辑').click()
  await expect(page.locator('.arco-modal').getByText('已选 1 / 3 个页面')).toBeVisible()
  await page.locator('.arco-modal').getByText('取消', { exact: true }).click()
  expired = true
  await page.getByRole('button', { name: '刷新列表' }).click()
  await expect(page).toHaveURL(/#\/login$/)
  expect(requests.filter(item => item === 'POST /api/auth/logout')).toHaveLength(1)
  expect(await page.evaluate(() => sessionStorage.getItem('PARFAIT_TOKEN'))).toBeNull()
})
