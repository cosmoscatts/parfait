import { t } from '~/i18n'

import type { Account } from '../demo'
import { ADMIN_ID, currentAccount, failure, publicUser, readDemo, saveDemo, success } from '../demo'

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

export interface DemoLoginOption {
  username: string
  role: string
  roleId: number
  menuIds: number[]
  useDefaultPassword: boolean
}

export const AuthApi = {
  // 只展示预设演示账号。删除、改名后不再推荐，也不展示后来创建的同名账号。
  demoLogins(): DemoLoginOption[] {
    const { users, roles } = readDemo()
    const presets = [
      { id: ADMIN_ID, username: 'admin' },
      { id: 3, username: 'test2' },
      { id: 2, username: 'test1' },
    ]
    return presets.flatMap(({ id, username }) => {
      const user = users.find(item => item.id === id && item.username === username)
      if (!user) return []
      const role = roles.find(item => item.id === user.roleId)
      if (!role) return []
      return [{ username, role: role.name, roleId: role.id, menuIds: role.menuIdList, useDefaultPassword: !user.credential }]
    })
  },

  async login(username: string, password: string) {
    const data = readDemo()
    const account = data.users.find(item => item.username === username.trim())
    if (!account || !await matches(account, password)) return failure(t('账号或密码错误'))
    return success({ user: publicUser(account, data.roles), version: account.version })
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
    return saveDemo(data)
  },
}
