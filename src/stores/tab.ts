import type { Tab } from '~/types'
import { cloneJson } from '~/utils/object'

export const useTabStore = defineStore(
  'tabStore',
  () => {
    const tabs = ref<Tab[]>([])
    const cachedTabNames = computed<string[]>(() => { // 记录访问过的缓存页面
      const names = tabs.value
        .filter(tab => !!tab.cached && !!tab.name)
        .map(tab => tab.name)
      return [...new Set(names).values()]
    })

    const addTab = (tab: Tab) => {
      return new Promise((resolve) => {
        if (tab.path && !tabs.value.map(item => item.path).includes(tab.path)) {
          tabs.value.push(cloneJson(tab))
        }
        resolve({ tabs })
      })
    }

    const removeOneTab = (tab: Tab) => {
      return new Promise((resolve) => {
        const index = tabs.value.findIndex(item => item.path === tab.path)
        if (~index) {
          tabs.value.splice(index, 1)
        }
        resolve({ tabs })
      })
    }

    const removeOtherTabs = (tab: Tab) => {
      return new Promise((resolve) => {
        tabs.value = [tab]
        resolve({ tabs })
      })
    }

    const removeListTabs = (list: Tab[]) => {
      return new Promise((resolve) => {
        const pathList = list.map(item => item.path) || []
        if (pathList.length) {
          tabs.value = [...tabs.value.filter(item => !pathList.includes(item.path))]
        }
        resolve({ tabs })
      })
    }

    const removeAllTabs = () => {
      return new Promise((resolve) => {
        tabs.value = []
        resolve({ tabs })
      })
    }

    return {
      tabs,
      cachedTabNames,
      addTab,
      removeOneTab,
      removeOtherTabs,
      removeListTabs,
      removeAllTabs,
    }
  },
  {
    persist: {
      storage: sessionStorage,
      afterHydrate({ store }) {
        // 页签跟随当前登录会话，禁用缓存时由当前路由重新创建。
        const { settings } = useUiStore()
        if (!settings.showTabs || !settings.cacheTabs) store.tabs = []
      },
    },
  },
)

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTabStore, import.meta.hot))
}
