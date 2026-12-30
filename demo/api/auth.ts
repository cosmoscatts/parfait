import type { Session } from '~/types'

import { t } from '../i18n'
import { roleLabel, userLabel } from './labels'
import type { Account, DemoData } from './storage'
import { currentAccount, DEMO_KEY, failure, menusFor, readDemo, saveDemo, success } from './storage'

function hex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

// 仅用于浏览器演示。内置账号使用公开的示例密码，自定义密码不写入明文。
export async function makeCredential(password: string, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    hash: 'SHA-256',
    iterations: 100000,
    salt: encoder.encode(salt),
  }, key, 256)
  return { salt, hash: hex(new Uint8Array(bits)) }
}

async function matches(account: Account, password: string) {
  if (!account.credential) return password === DEMO_PASSWORD
  const credential = await makeCredential(password, account.credential.salt)
  return credential.hash === account.credential.hash
}

export const DEMO_PASSWORD = '123456'

function toSession(account: Account, data: DemoData): Session {
  const role = data.roles.find(item => item.id === account.roleId)
  return {
    subject: String(account.id),
    user: {
      account: account.username,
      avatar: account.avatar,
      get displayName() {
        return userLabel(account.name, account.id) || account.username
      },
      get subtitle() {
        return roleLabel(role?.name, role?.id)
      },
    },
    menus: menusFor(role?.menuIdList ?? []),
  }
}

export const AuthApi = {
  async restore(): Promise<Session | null> {
    if (!sessionStorage.getItem('authStore') || !localStorage.getItem(DEMO_KEY)) return null
    const data = readDemo()
    const account = currentAccount(data)
    return account ? toSession(account, data) : null
  },

  async logout() {
    sessionStorage.removeItem('authStore')
  },

  async login(username: string, password: string) {
    const data = readDemo()
    const account = data.users.find(item => item.username === username.trim())
    if (!account || !await matches(account, password)) return failure(t('账号或密码错误'))
    const latest = readDemo()
    const current = latest.users.find(item => item.id === account.id && item.version === account.version)
    if (!current) return failure(t('登录状态已失效'))
    const session = toSession(current, latest)
    if (!session.menus.length) return failure(t('当前角色没有可访问的页面'))
    // 兼容 1.0 的登录凭据，恢复时重新读取资料和权限。
    sessionStorage.setItem('authStore', JSON.stringify({
      user: { id: current.id },
      hasLogin: true,
      version: current.version,
    }))
    return success(session)
  },

  async changePassword(password: string, newPass: string) {
    const account = currentAccount(readDemo())
    if (!account || !await matches(account, password)) return failure(t('旧密码错误'))
    if (newPass.length < 6 || !newPass.trim()) return failure(t('新密码至少需要 6 位'))
    if (newPass === password) return failure(t('新密码不能与旧密码相同'))
    const credential = await makeCredential(newPass)
    const data = readDemo()
    const current = currentAccount(data)
    if (!current || current.id !== account.id) return failure(t('登录状态已失效'))
    current.credential = credential
    current.version++
    current.updateTime = new Date().toISOString()
    return saveDemo(data, false)
  },
} satisfies typeof import('~/server/api/auth').AuthApi
