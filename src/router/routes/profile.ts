import { BASE_LAYOUT } from '~/router/constants'

export default {
  path: '/profile',
  component: BASE_LAYOUT,
  children: [
    {
      path: '',
      name: 'ProfilePage',
      component: () => import('~/views/profile/index.vue'),
      meta: {
        title: '个人资料',
        requiresAuth: true,
        cached: false,
      },
    },
  ],
}
