<script setup lang="ts">
import { labelOf } from '~/i18n'

import TabItem from './tab-item/index.vue'

defineOptions({ name: 'TheTabs' })

const route = useRoute()
const uiStore = useUiStore()
const tabStore = useTabStore()

const tabs = computed(() => tabStore.tabs)
const chrome = computed(() => uiStore.settings.tabShapeStyle === 'chrome')

const isActive = (path?: string) => {
  if (!path) return false
  if (route.path.startsWith('/redirect')) path = `/redirect${path}`
  return path === route.path
}

function addTab() {
  const { name, path, meta: { title, cached } } = route
  if (!path || typeof name !== 'string' || typeof title !== 'string' || !title) return
  tabStore.addTab({
    path,
    name,
    title,
    cached: cached === true,
  })
}
addTab()
watch(() => route.path, addTab)

const refTab = useTemplateRef('refTab')
const refContainer = useTemplateRef('refContainer')
const refScrollWrapper = useTemplateRef('refScrollWrapper')

const activeTabIndex = computed(() => {
  const redirectPrefix = '/redirect'
  const activePath = route.path.startsWith(redirectPrefix)
    ? route.path.substring(redirectPrefix.length)
    : route.path
  return tabs.value.findIndex(i => i.path === activePath)
})

function getActiveTabClientX() {
  nextTick()
    .then(() => {
      if (refTab.value?.children?.length
        && refTab.value.children[activeTabIndex.value]) {
        const activeTabEl = refTab.value.children[activeTabIndex.value]
        const { x, width } = activeTabEl.getBoundingClientRect()
        const clientX = x + width / 2
        useTimeoutFn(() => {
          handleScroll(clientX)
        }, 50)
      }
    })
}

const { width: refContainerWidth, left: refContainerLeft } = useElementBounding(refContainer)
function handleScroll(clientX: number) {
  const scroll = refScrollWrapper.value?.instance
  if (!scroll) return
  const currentX = clientX - refContainerLeft.value
  const deltaX = currentX - refContainerWidth.value / 2
  const { maxScrollX, x: leftX } = scroll
  const rightX = maxScrollX - leftX
  const update = deltaX > 0 ? Math.max(-deltaX, rightX) : Math.min(-deltaX, -leftX)
  scroll.scrollBy(update, 0, 300)
}
watch(activeTabIndex, getActiveTabClientX, { immediate: true })
</script>

<template>
  <div
    ref="refContainer"
    class="of-hidden w-full px-3 bg-[var(--pf-bg-surface)] border-b border-b-solid border-[var(--pf-border)]"
  >
    <ScrollWrapper ref="refScrollWrapper" :options="{ scrollX: true, scrollY: false, click: true }">
      <div
        ref="refTab"
        class="h-full"
        :class="chrome
          ? 'flex items-end pr-6'
          : 'flex items-center gap-x-2'"
      >
        <div
          v-for="({ title, path }, index) in tabs"
          :key="path"
          class="inline-flex items-center cursor-pointer"
          :class="chrome ? 'h-full items-end' : 'h-26px'"
        >
          <TabItem
            v-bind="{
              index,
              title: labelOf(title),
              path,
              tabs,
              chrome,
              active: isActive(path),
            }"
          />
        </div>
      </div>
    </ScrollWrapper>
  </div>
</template>
