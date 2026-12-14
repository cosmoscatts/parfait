<script setup lang="ts">
import { IconUp } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import { APP_LAYOUT_PARAMS as PARAMS } from '~/config'

defineOptions({ name: 'BackTop' })

defineProps<{ targetContainer: string }>()
</script>

<template>
  <a-back-top
    :target-container="targetContainer"
    :visible-height="PARAMS.backTopvisibilityHeight"
  >
    <button
      type="button"
      :aria-label="t('返回顶部')"
      class="fixed z-900 w-38px h-38px rounded-full flex-center cursor-pointer transition-all duration-150 bg-[var(--pf-bg-elevated)] text-[var(--pf-text-2)] border border-solid border-[var(--pf-border)] hover:text-primary hover:border-primary_border"
      :style="{
        boxShadow: 'var(--pf-shadow-sm)',
        right: `${PARAMS.backTopRight}px`,
        bottom: `${PARAMS.backTopBottom}px`,
      }"
    >
      <IconUp :size="16" />
    </button>
  </a-back-top>
</template>
