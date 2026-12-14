import type { RouteRecordRaw } from 'vue-router'

const modules = import.meta.glob<RouteRecordRaw | RouteRecordRaw[]>('./routes/*.ts', {
  eager: true,
  import: 'default',
})

const appRoutes: RouteRecordRaw[] = Object.values(modules).flat()

export default appRoutes
