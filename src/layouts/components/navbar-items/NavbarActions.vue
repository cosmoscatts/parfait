<script setup lang="ts">
import { APP_META } from '~/config'
import { t } from '~/i18n'
import { isPC } from '~/shared/display'

import FullScreen from './FullScreen.vue'

defineOptions({ name: 'NavbarActions' })
defineSlots<{ default?(): unknown }>()
</script>

<template>
  <a-tooltip v-if="APP_META.github" :content="t('GitHub 仓库')" position="bottom">
    <a
      class="icon-btn"
      :class="isPC ? 'w-32px h-32px' : 'w-30px h-30px'"
      :href="APP_META.github"
      target="_blank"
      rel="noopener noreferrer"
      title="GitHub"
      aria-label="GitHub"
    >
      <span class="i-ri-github-line" :class="isPC ? 'text-18px' : 'text-17px'" />
    </a>
  </a-tooltip>
  <slot />
  <FullScreen />
  <LanguageToggle />
  <DarkToggle />
</template>
