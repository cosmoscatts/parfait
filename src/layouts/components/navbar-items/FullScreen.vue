<script setup lang="ts">
import { t } from '~/i18n'

defineOptions({ name: 'FullScreen' })

const { isFullscreen, toggle } = useFullscreen()
</script>

<template>
  <a-tooltip :content="isFullscreen ? t('退出全屏') : t('进入全屏')" position="bottom">
    <button
      type="button"
      class="icon-btn w-32px h-32px border-0 bg-transparent"
      :aria-label="isFullscreen ? t('退出全屏') : t('进入全屏')"
      @click="toggle"
    >
      <span
        class="text-16px"
        :class="isFullscreen
          ? 'i-bytesize-fullscreen-exit'
          : 'i-bytesize-fullscreen'"
      />
    </button>
  </a-tooltip>
</template>
