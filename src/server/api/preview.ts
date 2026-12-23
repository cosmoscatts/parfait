import type { Menu } from '~/types'

export interface PageAccess {
  title: string
  path: string
  allowed: boolean
}

export interface DemoLoginOption {
  username: string
  role: string
  roleId: number
  menuIds: number[]
  useDefaultPassword: boolean
}

export interface Preview {
  password: string
  demoLogins: () => DemoLoginOption[]
  roleLabel: (name?: string, id?: number) => string
  pageAccess: (ids: number[]) => PageAccess[]
  menuKeys: (menus: Menu[]) => number[]
  watchChanges: (listener: (reset: boolean) => void) => void
}

// 移除演示目录后，登录页和顶栏自动隐藏演示内容。
const modules = import.meta.glob<Preview>('../demo/preview.ts', { eager: true, import: 'preview' })
export const preview: Preview | undefined = modules['../demo/preview.ts']
