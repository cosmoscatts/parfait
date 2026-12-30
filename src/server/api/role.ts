import { recordPath } from '~/server/recordPath'
import type { ListQuery, PageData, Role, RoleRow } from '~/types'
import { http } from '~/utils/request'

export type RoleQuery = ListQuery

export const RoleApi = {
  fetchRoleList: (query: RoleQuery = {}) => http.get<PageData<RoleRow> | null>('/roles', query),
  addRole: (body: Role) => http.post('/roles', body),
  updateRole: (body: Role & { id: number }) => http.put(recordPath('/roles', body.id), body),
  deleteRole: (id: number) => http.delete(recordPath('/roles', id)),
}
