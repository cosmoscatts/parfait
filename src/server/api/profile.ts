import { t } from '~/i18n'
import type { User } from '~/types'
import { http } from '~/utils/request'

interface Profile {
  name: string
  createTime?: string
  updateTime?: string
}

export const ProfileApi = {
  async fetchProfile() {
    const result = await http.get<Profile | null>('/profile')
    if (result.code !== 0 || !result.data) throw new Error(result.message || t('查询失败'))
    return result.data
  },

  updateProfile: (body: Pick<User, 'name' | 'avatar'>) => http.put('/profile', body),
}
