import type { Menu } from '~/types'

// 模拟后端随版本交付的菜单表，已发布的菜单 ID 必须保持稳定。
export const defaultMenus: Menu[] = [
  {
    id: 101,
    title: '首页',
    icon: 'home',
    path: '/dashboard',
  },
  {
    id: 102,
    title: '系统管理',
    icon: 'system',
    children: [
      {
        id: 10201,
        title: '用户管理',
        icon: 'user',
        path: '/system/user',
      },
      {
        id: 10202,
        title: '角色管理',
        icon: 'role',
        path: '/system/role',
      },
    ],
  },
]
