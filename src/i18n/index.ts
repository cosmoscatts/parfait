import { useStorage } from '@vueuse/core'
import { computed } from 'vue'

import { en } from './en'

type Locale = 'zh-CN' | 'en-US'

export const language = useStorage<Locale>('PARFAIT_LANGUAGE', 'zh-CN')
export const isEnglish = computed(() => language.value === 'en-US')

// 路由、页签和选项保留原标识，仅在渲染时翻译。未知标题原样显示。
export function createTranslator<T extends Record<string, string>>(messages: T) {
  function labelOf(key = ''): string {
    return isEnglish.value && Object.hasOwn(messages, key) ? messages[key] : key
  }

  function t(key: keyof T & string, params?: Record<string, string | number>): string {
    const text = labelOf(key)
    return params ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? '')) : text
  }

  return { labelOf, t }
}

export const { labelOf, t } = createTranslator(en)
