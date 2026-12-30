import { t } from '~/i18n'

// 列表数据来自后端，缺少有效主键时禁止发出更新或删除请求。
export function recordPath(collection: string, id: number) {
  if (!Number.isSafeInteger(id)) throw new Error(t('记录编号无效'))
  return `${collection}/${id}`
}
