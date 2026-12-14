<script setup lang="ts">
import { APP_LAYOUT_PARAMS } from '~/config'

import Logo from './Logo.vue'
import Menu from './Menu.vue'

defineOptions({ name: 'TheSide' })
</script>

<template>
  <div class="flex flex-col h-full bg-[var(--pf-bg-surface)]">
    <Logo class="border-b border-b-solid border-[var(--pf-border-subtle)]" />
    <div
      class="flex-1 min-h-0 overflow-hidden"
      :style="{
        height: `calc(100% - ${APP_LAYOUT_PARAMS.navHeight}px)`,
      }"
    >
      <Menu />
    </div>
  </div>
</template>
