import type { Role } from './role'

export interface User {
  id?: number
  builtIn?: boolean
  username?: string
  name?: string
  avatar?: string
  roleId?: number
  role?: Role
  createTime?: string
  updateTime?: string
}

export interface UserForm extends Pick<User, 'id' | 'username' | 'name' | 'avatar' | 'roleId'> {
  password?: string
}

export interface UserRow extends User {
  id: number
  displayName?: string
  roleName?: string
}
