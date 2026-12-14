<script setup lang="ts">
import { APP_META } from '~/config'

defineOptions({ name: 'TheFoot' })
</script>

<template>
  <footer class="flex-center h-full text-12px text-[var(--pf-text-3)] select-none">
    <span>{{ APP_META.copyRight }}</span>
  </footer>
</template>
