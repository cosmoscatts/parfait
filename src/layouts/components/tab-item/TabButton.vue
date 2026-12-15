<script setup lang="ts">
import type { StyleValue } from 'vue'

import { hexThemeColorValueMap } from '~/config'
import { addColorAlpha } from '~/utils'

defineOptions({ name: 'TabButton' })
defineSlots<{ close(): import('vue').VNode[] }>()

const {
  title = '',
  active = false,
} = defineProps<{
  title?: string
  active?: boolean
}>()

const tabRef = useTemplateRef('tabRef')
const hover = useElementHover(tabRef)

const uiStore = useUiStore()

const tabStyle = computed(() => {
  const style: StyleValue = {}
  const color = hexThemeColorValueMap[uiStore.settings.primaryColor] ?? '#165DFF'
  if (active) {
    style.backgroundColor = addColorAlpha(color, isDark.value ? 0.16 : 0.08)
    style.borderColor = addColorAlpha(color, isDark.value ? 0.42 : 0.32)
  } else if (hover.value) {
    style.borderColor = addColorAlpha(color, 0.25)
  }
  return style
})
</script>

<template>
  <span
    ref="tabRef"
    class="inline-flex items-center flex-nowrap h-26px px-2.5 rounded-6px text-12.5px leading-none whitespace-nowrap border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-surface)] text-[var(--pf-text-2)] transition-all duration-150"
    :style="tabStyle"
    :class="{
      'font-medium !text-primary': active,
      'hover:text-[var(--pf-text-1)]': !active,
    }"
  >
    <span
      class="w-6px h-6px rounded-full mr-1.5 shrink-0 transition-colors"
      :class="active ? 'bg-primary' : 'bg-[var(--pf-border-strong)]'"
    />
    <span>{{ title }}</span>
    <slot name="close" />
  </span>
</template>
