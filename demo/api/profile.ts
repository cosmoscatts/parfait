import type { User } from '~/types'

import { t } from '../i18n'
import { currentAccount, failure, readDemo, saveDemo } from './storage'

export const ProfileApi = {
  async fetchProfile() {
    const user = currentAccount(readDemo())
    if (!user) throw new Error(t('登录状态已失效'))
    const { name, createTime, updateTime } = user
    return { name, createTime, updateTime }
  },

  async updateProfile(body: Pick<User, 'name' | 'avatar'>) {
    const data = readDemo()
    const user = currentAccount(data)
    if (!user) return failure(t('登录状态已失效'))
    if (body.name !== undefined) {
      if (!body.name.trim()) return failure(t('名称不能为空'))
      user.name = body.name.trim()
    }
    if (body.avatar !== undefined) user.avatar = body.avatar
    user.updateTime = new Date().toISOString()
    return saveDemo(data, false)
  },
} satisfies typeof import('~/server/api/profile').ProfileApi
