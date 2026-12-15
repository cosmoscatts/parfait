import NProgress from 'nprogress'
import type { Router } from 'vue-router'

import createPermissionGuard from './permission-guard'

export default function createRouterGuard(router: Router) {
  router.beforeEach((to, from, next) => {
    NProgress.start()
    createPermissionGuard(to, from, next)
  })
  router.afterEach(() => {
    NProgress.done()
  })
}
