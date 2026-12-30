export interface Role {
  id?: number
  name?: string
  description?: string
  createTime?: string
  updateTime?: string
  menuIdList?: number[]
  builtIn?: boolean
  current?: boolean
  editable?: boolean
}

export interface RoleRow extends Role {
  id: number
  displayName?: string
  displayDescription?: string
}
