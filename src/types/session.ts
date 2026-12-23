import type { Menu } from './menu'

export interface CurrentUser {
  displayName: string
  account?: string
  avatar?: string
  subtitle?: string
}

export interface Session {
  subject: string
  user: CurrentUser
  menus: Menu[]
  actions?: string[]
}
