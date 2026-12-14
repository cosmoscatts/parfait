<script setup lang="ts">
import { hexThemeColorValueMap } from '~/config'

import TabChromeShape from './TabChromeShape.vue'

defineOptions({ name: 'TabChrome' })
defineSlots<{ close(): import('vue').VNode[] }>()

const {
  title = '',
  active = false,
  last = false,
} = defineProps<{
  title?: string
  active?: boolean
  last?: boolean
}>()

const refTab = useTemplateRef('refTab')
const hover = useElementHover(refTab)
const uiStore = useUiStore()
const primaryColor = computed(() => hexThemeColorValueMap[uiStore.settings.primaryColor] ?? '#165DFF')
</script>

<template>
  <div
    ref="refTab"
    class="relative inline-flex items-center h-32px px-20px mr-[-14px] cursor-pointer text-12.5px text-[var(--pf-text-2)] transition-colors duration-150 select-none"
    :class="{
      'z-10 font-medium !text-primary': active,
      'z-9 text-[var(--pf-text-1)]': hover && !active,
    }"
  >
    <div class="absolute left-0 bottom-0 hw-full of-hidden">
      <TabChromeShape
        v-bind="{
          hover,
          active,
          primaryColor,
        }"
      />
    </div>
    <span class="relative z-2 whitespace-nowrap inline-flex items-center gap-1.5">
      <span
        class="w-6px h-6px rounded-full shrink-0 transition-colors"
        :class="active ? 'bg-primary' : 'bg-[var(--pf-border-strong)]'"
      />
      <span>{{ title }}</span>
    </span>
    <slot name="close" />
    <div
      class="absolute right-[-1px] z-2 w-1px h-14px bg-[var(--pf-border-strong)] transition-opacity duration-150"
      :class="{ 'opacity-0': hover || active || last }"
    />
  </div>
</template>
