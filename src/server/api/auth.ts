import { t } from '~/i18n'
import type { Result, Session } from '~/types'
import { http } from '~/utils/request'
import { Token } from '~/utils/token'

import { normalizeMenus } from './menu'

interface LoginResponse {
  token: string
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function normalizeSession(data: Session | null): Session | null {
  if (!data || !hasText(data.subject) || !hasText(data.user?.displayName)) return null
  const { account, avatar, subtitle } = data.user
  if ([account, avatar, subtitle].some(value => value != null && typeof value !== 'string')) return null
  const actions = data.actions ?? []
  if (!Array.isArray(actions) || !actions.every(hasText)) return null
  const menus = normalizeMenus(data.menus)
  if (!menus) return null
  return {
    subject: data.subject,
    user: {
      displayName: data.user.displayName,
      account: account ?? undefined,
      avatar: avatar ?? undefined,
      subtitle: subtitle ?? undefined,
    },
    menus,
    actions,
  }
}

async function fetchSession(token: string) {
  const result = await http.get<Session | null>('/auth/me', undefined, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return { ...result, data: result.code === 0 ? normalizeSession(result.data) : null }
}

export const AuthApi = {
  async login(username: string, password: string): Promise<Result<Session | null>> {
    const result = await http.post<LoginResponse | null>('/auth/login', { username, password }, {
      headers: { Authorization: null },
    })
    const token = result.data?.token
    if (result.code !== 0 || !hasText(token)) {
      return { code: result.code || -1, message: result.message || t('登录失败'), data: null }
    }
    // 先取得身份和授权，避免资料请求失败时留下半个会话。
    const session = await fetchSession(token)
    if (session.code !== 0) return session
    if (!session.data) throw new Error(t('会话数据格式错误'))
    Token.set(token)
    return session
  },

  async restore(): Promise<Session | null> {
    const token = Token.get()
    if (!token) return null
    const result = await fetchSession(token)
    if (result.code !== 0) throw new Error(result.message || t('会话恢复失败，请重试'))
    // 身份无效时交给 Store 统一退出，避免仅清除凭据却保留登录状态。
    return result.data
  },

  async logout() {
    const token = Token.get()
    Token.remove()
    if (!token) return
    try {
      await http.post('/auth/logout', undefined, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 3000,
      })
    } catch {
      // 服务端注销失败不阻塞返回登录页。
    }
  },

  changePassword(oldPassword: string, newPassword: string) {
    return http.put('/auth/password', { oldPassword, newPassword })
  },
}
