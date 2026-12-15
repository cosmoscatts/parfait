<script setup lang="ts">
import BaseLayoutHorizontal from './Horizontal.vue'
import BaseLayoutVertical from './Vertical.vue'

defineOptions({ name: 'BaseLayout' })

const uiStore = useUiStore()
const component = computed(() => {
  return uiStore.settings.layout === 'vertical'
    ? BaseLayoutVertical
    : BaseLayoutHorizontal
})
</script>

<template>
  <Component :is="component" />
</template>
