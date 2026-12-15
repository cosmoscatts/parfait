import { APP_SETTINGS, type Settings } from '~/config'
import {
  applyCachedSettings,
  assignExisting,
  cacheSettings,
  cloneJson,
  createPrimaryColor,
} from '~/utils'

export const useUiStore = defineStore(
  'uiStore',
  () => {
    const init = () => {
      const data = APP_SETTINGS.cacheAppSettings
        ? applyCachedSettings(APP_SETTINGS)
        : APP_SETTINGS
      return Array.from({ length: 2 })
        .map(() => reactive<Settings>({ ...cloneJson(data) }))
    }
    const [settings, settingsCopy] = init()
    createPrimaryColor(settings.primaryColor)

    const collapse = useBool(false)

    return {
      settings,
      settingsCopy,
      collaspeSide: {
        get: () => collapse.bool.value,
        collapse: collapse.setTrue,
        unCollapse: collapse.setFalse,
        toggle: collapse.toggle,
      },
      applyCopySettings() { // 保存暂存的副本设置
        // 如果主题主要色调发生改变，替换主色调
        if (settings.primaryColor !== settingsCopy.primaryColor) {
          createPrimaryColor(settingsCopy.primaryColor)
        }

        assignExisting(settingsCopy, settings)

        if (settings.cacheAppSettings) cacheSettings({ ...settings })
      },
      resetCopySettings() { // 重置副本
        assignExisting(settings, settingsCopy)
      },
    }
  },
  { persist: { storage: sessionStorage } },
)

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUiStore, import.meta.hot))
}
