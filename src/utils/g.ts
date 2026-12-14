import { cloneDeep } from 'lodash-es'

interface AbsG {
  // Is

  isString: (p: unknown) => p is string
  isNumber: (p: unknown) => p is number
  isBoolean: (p: unknown) => p is boolean
  isObject: (p: unknown) => boolean
  isArray: (p?: unknown) => p is unknown[]
  isUndefined: (p: unknown) => p is undefined
  isNull: (p: unknown) => p is null

  // Clone

  clone: <T>(obj: T) => T
  deepClone: <T>(obj: T) => T

  // Number

  randomNumber: (arr: [number | undefined, number | undefined]) => number

  // String

  blankStr: (str?: string | null) => boolean

  // Object

  emptyObj: <T>(obj?: T | null) => boolean
  assignObj: <S extends object, T extends object>(source: S, target: T) => void

  // Array

  emptyArray: <T>(list?: T[] | null) => boolean
}

export const G: AbsG = {
  isString(p: unknown): p is string {
    return typeof p === 'string'
  },

  isNumber(p: unknown): p is number {
    return typeof p === 'number'
  },

  isBoolean(p: unknown): p is boolean {
    return typeof p === 'boolean'
  },

  isObject(p: unknown) {
    if (!p) return false
    return typeof p === 'object' && Array.isArray(p) === false
  },

  isArray(p?: unknown): p is unknown[] {
    return Array.isArray(p)
  },

  isUndefined(p: unknown): p is undefined {
    return typeof p === 'undefined'
  },

  isNull(p: unknown): p is null {
    return p === null
  },

  clone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj)) as T
  },

  deepClone<T>(obj: T): T {
    return cloneDeep<T>(obj)
  },

  randomNumber([min = 0, max = 1]: [number | undefined, number | undefined]) {
    let ans = 0
    while (ans <= min) ans = ~~(Math.random() * max)
    return ans
  },

  blankStr(str?: string | null): boolean { // 判断字符串是否为空
    return (str ?? '') === ''
  },

  emptyObj<T>(obj?: T | null): boolean { // 判断对象属性是否为空
    return obj == null || Object.keys(obj).length === 0
  },

  assignObj<S extends object, T extends object>(
    source: S,
    target: T,
  ): void { // 将 source 中属性的值赋给 target, 排除 target 中不存在的属性
    Object.entries(source).forEach(([key, value]) => {
      if (Object.prototype.hasOwnProperty.call(target, key)) {
        target[key as keyof T] = value
      }
    })
  },

  emptyArray<T>(list?: T[] | null) { // 判断集合是否为空
    return !list?.length
  },
}
