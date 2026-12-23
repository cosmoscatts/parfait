<script setup lang="ts">
import { t } from '~/i18n'
import { isDark, toggleDark } from '~/shared/display'

defineOptions({ name: 'DarkToggle' })
</script>

<template>
  <a-tooltip :content="isDark ? t('切换浅色模式') : t('切换深色模式')" position="bottom">
    <button
      type="button"
      class="icon-btn w-32px h-32px border-0 bg-transparent"
      :aria-label="isDark ? t('切换浅色模式') : t('切换深色模式')"
      @click="toggleDark()"
    >
      <span class="text-17px" i="carbon-sun dark:carbon-asleep" />
    </button>
  </a-tooltip>
</template>
