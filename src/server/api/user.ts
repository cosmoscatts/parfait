import { t } from '~/i18n'
import { recordPath } from '~/server/recordPath'
import type { ListQuery, PageData, UserForm, UserRow } from '~/types'
import { http } from '~/utils/request'

export interface UserQuery extends ListQuery {
  username?: string
  roleId?: number
}

interface RoleOption {
  value: number
  label: string
  disabled?: boolean
}

export const UserApi = {
  fetchUserList: (query: UserQuery = {}) => http.get<PageData<UserRow> | null>('/users', query),

  async fetchRoleOptions() {
    const result = await http.get<RoleOption[] | null>('/roles/options')
    if (result.code !== 0 || !result.data) throw new Error(result.message || t('角色列表加载失败'))
    return result.data
  },

  addUser: (body: UserForm) => http.post('/users', body),
  updateUser: (body: UserForm & { id: number }) => http.put(recordPath('/users', body.id), body),
  deleteUser: (id: number) => http.delete(recordPath('/users', id)),
}
