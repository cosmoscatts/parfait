import { BLANK_LAYOUT } from '../constants'

export default {
  path: '/login',
  component: BLANK_LAYOUT,
  children: [
    {
      path: '',
      name: 'Login',
      component: () => import('~/views/login/index.vue'),
      meta: {
        title: '登录',
        requiresAuth: false,
      },
    },
  ],
}
