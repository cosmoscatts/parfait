import { BASE_LAYOUT } from '~/router/constants'

export default {
  path: '/system',
  component: BASE_LAYOUT,
  meta: {
    title: '系统管理',
    menuGroup: true,
    requiresAuth: true,
  },
  children: [
    {
      path: 'user',
      name: 'UserPage',
      component: () => import('~/views/user/index.vue'),
      meta: {
        title: '用户管理',
        requiresAuth: true,
        cached: false,
      },
    },
    {
      path: 'role',
      name: 'RolePage',
      component: () => import('~/views/role/index.vue'),
      meta: {
        title: '角色管理',
        requiresAuth: true,
        cached: false,
      },
    },
  ],
}
