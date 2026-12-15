// 仅复制可序列化的数据，兼容 Vue 响应式对象。
export function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

// 只更新目标对象已有的字段。
export function assignExisting<T extends object>(source: T, target: T) {
  for (const key of Object.keys(source) as (keyof T)[]) {
    if (Object.hasOwn(target, key)) target[key] = source[key]
  }
}
