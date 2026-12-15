import { APP_MENU } from '~/config'

import { menusFor, readDemo, success } from '../demo'

export const MenuApi = {
  async fetchMenuList() {
    return success(APP_MENU.defaultMenus)
  },
  async fetchMenuListByRoleId({ roleId }: { roleId: number }) {
    const role = readDemo().roles.find(item => item.id === roleId)
    return success(menusFor(role?.menuIdList ?? []))
  },
}
