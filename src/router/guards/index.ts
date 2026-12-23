import NProgress from 'nprogress'
import type { Router } from 'vue-router'

import createPermissionGuard from './permission-guard'

export default function createRouterGuard(router: Router) {
  router.beforeEach((to) => {
    NProgress.start()
    return createPermissionGuard(to)
  })
  router.onError(() => NProgress.done())
  router.afterEach(() => {
    NProgress.done()
  })
}
