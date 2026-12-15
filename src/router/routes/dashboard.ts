import { BASE_LAYOUT } from '~/router/constants'

export default {
  path: '/dashboard',
  component: BASE_LAYOUT,
  children: [
    {
      path: '',
      name: 'Dashboard',
      component: () => import('~/views/dashboard/index.vue'),
      meta: {
        title: '首页',
        requiresAuth: true,
        cached: true,
      },
    },
  ],
}
