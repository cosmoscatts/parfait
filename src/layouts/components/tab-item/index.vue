<script setup lang="ts">
import { t } from '~/i18n'
import type { Tab } from '~/types'

import TabButton from './TabButton.vue'
import TabChrome from './TabChrome.vue'
import TabContextMenu from './TabContextMenu.vue'

defineOptions({ name: 'TabItem' })

const {
  index,
  title,
  path,
  tabs,
  chrome,
  active,
} = defineProps<{
  index: number
  title: string
  path: string
  tabs: Tab[]
  chrome: boolean
  active: boolean
}>()

const route = useRoute()
const router = useRouter()
const tabStore = useTabStore()

function handleCloseTab() {
  if (tabs.length === 1) {
    Message.warning(t('已经是最后一个标签了'))
    return
  }
  const currentTab = tabs[index]
  if (!currentTab) return
  tabStore
    .removeOneTab(currentTab)
    .then(() => {
      if (currentTab.path === route.path) {
        const latest = tabs.slice(-1)[0]
        router.push(latest?.path ?? '/')
      }
    })
}

function handleAuxClick(event: MouseEvent) {
  if (event.button === 1) {
    event.preventDefault()
    handleCloseTab()
  }
}
</script>

<template>
  <a-dropdown trigger="contextMenu" position="br">
    <RouterLink
      :to="{ path }"
      class="no-underline"
      @auxclick="handleAuxClick"
    >
      <TabButton v-if="!chrome" v-bind="{ title, active }">
        <template #close>
          <span
            i-ri-close-fill
            class="ml-1.5 text-13px opacity-55 transition-opacity hover:opacity-100"
            @click.prevent.stop="handleCloseTab"
          />
        </template>
      </TabButton>

      <TabChrome v-else v-bind="{ title, active, last: index === tabs.length - 1 }">
        <template #close>
          <span
            i-ri-close-fill
            class="ml-1.5 z-2 text-13px opacity-55 transition-opacity hover:opacity-100"
            :class="{ '!text-primary opacity-80': active }"
            @click.prevent.stop="handleCloseTab"
          />
        </template>
      </TabChrome>
    </RouterLink>

    <template #content>
      <TabContextMenu
        v-bind="{
          index,
          tabs,
          hasLeftTabs: tabs.length > 1 && index > 0,
          hasRightTabs: tabs.length > 1 && index < tabs.length - 1,
        }"
      />
    </template>
  </a-dropdown>
</template>
