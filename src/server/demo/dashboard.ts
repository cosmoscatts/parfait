import { hasAccess, publicUser, readDemo, ROLE_MENU, USER_MENU } from './storage'

export const DashboardApi = {
  async fetchWorkspace() {
    const data = readDemo()
    const showUsers = hasAccess(data, USER_MENU)
    if (!showUsers && !hasAccess(data, ROLE_MENU)) return { users: [], roles: [] }
    return {
      roles: data.roles,
      users: data.users.map(account => showUsers
        ? publicUser(account, data.roles)
        : { roleId: account.roleId }),
    }
  },
}
