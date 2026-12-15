import type { RemovableRef } from '@vueuse/core'

import { SETTINGS_KEY } from '~/config'
import type { Settings } from '~/config'

import { cloneJson } from './object'

const settingsStorage: RemovableRef<Partial<Settings>> = useStorage(SETTINGS_KEY, {}, localStorage)

export const cacheSettings = (settings: Partial<Settings> = {}) => { // 将 settings 写入 storage
  if (!settingsStorage.value) return
  settingsStorage.value = cloneJson(settings)
}

export const applyCachedSettings = (source: Settings) => ({ // 应用缓存的 settings
  ...cloneJson(source),
  ...(settingsStorage.value ?? {}),
})
