<script setup lang="ts">
import BScroll from '@better-scroll/core'
import type { Options } from '@better-scroll/core'

defineOptions({ name: 'ScrollWrapper' })
defineSlots<{ default(): import('vue').VNode[] }>()

const {
  options = {},
} = defineProps<{
  options?: Options
}>()

const instance = shallowRef<BScroll>()

const wrapperRef = useTemplateRef('wrapperRef')
const contentRef = useTemplateRef('contentRef')

const isScrollY = computed(() => Boolean(options.scrollY))

const create = () => {
  if (!wrapperRef.value) return
  instance.value = new BScroll(wrapperRef.value, options)
}

const { width, height } = useElementSize(contentRef)
const { width: wrapperWidth } = useElementSize(wrapperRef)
watch(
  [
    width,
    height,
    wrapperWidth,
  ],
  () => instance.value?.refresh(),
)
onMounted(create)
onBeforeUnmount(() => instance.value?.destroy())

defineExpose({ instance })
</script>

<template>
  <div ref="wrapperRef" h-full text-left>
    <div
      ref="contentRef"
      inline-block
      :class="{ 'h-full': !isScrollY }"
    >
      <slot />
    </div>
  </div>
</template>
