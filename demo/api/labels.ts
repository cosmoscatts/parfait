import { isEnglish } from '~/i18n'

import { labelOf, t } from '../i18n'

// 只翻译预置示例值，编辑表单和存储始终使用原始数据。
const DEMO_ROLES: Record<number, string[]> = {
  1: ['系统管理员', '管理全部用户和角色'],
  2: ['用户管理员', '维护用户信息'],
  3: ['访客', '访问首页和个人资料'],
}

export function roleLabel(value?: string, id?: number) {
  if (!value) return ''
  return id && DEMO_ROLES[id]?.includes(value) ? labelOf(value) : value
}

export function userLabel(name?: string, id?: number) {
  if (isEnglish.value && id && id >= 2 && id <= 16 && name === '测试' + (id - 1)) {
    return t('测试') + ' ' + (id - 1)
  }
  return name
}
