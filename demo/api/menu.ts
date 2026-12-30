import { t } from '../i18n'
import { currentAccount, failure, hasAccess, menusFor, readDemo, ROLE_MENU, success } from './storage'

export const MenuApi = {
  async fetchMenuList() {
    const data = readDemo()
    if (!hasAccess(data, ROLE_MENU)) return failure(t('没有角色管理权限'))
    const account = currentAccount(data)
    const role = data.roles.find(item => item.id === account?.roleId)
    return success(menusFor(role?.menuIdList ?? []))
  },
} satisfies typeof import('~/server/api/menu').MenuApi
