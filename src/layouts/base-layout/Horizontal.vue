<script setup lang="ts">
import { APP_LAYOUT_PARAMS } from '~/config'
import { scrollToTop } from '~/utils'

import {
  BackTop,
  TheFoot,
  TheMain,
  TheNav,
  TheSettings,
  TheTabs,
} from '../components'

defineOptions({ name: 'HorizontalLayout' })

const {
  navHeight,
  tabHeight,
  contentPadding,
  footHeight,
} = APP_LAYOUT_PARAMS

const route = useRoute()
const uiStore = useUiStore()

const backTopTarget = computed(() => {
  return uiStore.settings.fixNav
    ? '#content-wrapper'
    : '#main-wrapper'
})

const diffHeight = computed(() => {
  let height = navHeight
  if (uiStore.settings.showTabs) height += tabHeight
  return height + 1
})

const responsivePadding = computed(() => (isMobile.value ? 12 : contentPadding))

const mainWrapperRef = useTemplateRef('mainWrapperRef')
const contentWrapperRef = useTemplateRef('contentWrapperRef')

watch(() => route.path, (nextPath, prevPath) => {
  if (nextPath === prevPath) return
  const targetRef = uiStore.settings.fixNav
    ? contentWrapperRef
    : mainWrapperRef
  scrollToTop(targetRef.value?.$el)
})
</script>

<template>
  <a-layout
    id="main-wrapper"
    ref="mainWrapperRef"
    hw-screen
    bg-body
    of="x-hidden y-auto"
  >
    <a-layout-header
      bg-nav
      class="z-20"
      :class="uiStore.settings.fixNav ? 'fixed top-0 right-0 w-full' : ''"
    >
      <TheNav w-full :style="{ height: `${navHeight}px` }" />
      <TheTabs v-show="uiStore.settings.showTabs" w-full :style="{ height: `${tabHeight}px` }" />
    </a-layout-header>
    <a-layout
      id="content-wrapper"
      ref="contentWrapperRef"
      :style="{
        marginTop: `${
          !uiStore.settings.fixNav
            ? 0
            : uiStore.settings.showTabs
              ? navHeight + tabHeight
              : navHeight
        }px`,
        minHeight: `calc(100% - ${diffHeight}px)`,
        overflow: uiStore.settings.fixNav
          ? 'hidden auto'
          : undefined,
      }"
    >
      <a-layout-content>
        <TheMain
          ha
          :style="{
            padding: `${responsivePadding}px`,
            minHeight: `calc(100vh - ${diffHeight + (uiStore.settings.showFoot ? footHeight : 0)}px)`,
          }"
        >
          <PageHeader class="mb-3" />
        </TheMain>
      </a-layout-content>
      <a-layout-footer
        v-if="uiStore.settings.showFoot"
        :style="{ height: `${footHeight}px` }"
      >
        <TheFoot hw-full />
      </a-layout-footer>
    </a-layout>
    <TheSettings v-if="uiStore.settings.showAppSettings" />
  </a-layout>
  <BackTop :target-container="backTopTarget" />
</template>
