<script setup lang="ts">
import { IconSkin } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import { APP_LAYOUT_PARAMS as PARAMS } from '~/config'

import SettingsDrawer from './settings-drawer/index.vue'

defineOptions({ name: 'TheSettings' })

const uiStore = useUiStore()
const refButton = useTemplateRef('refButton')
const hover = useElementHover(() => refButton.value?.$el)
const showSettingsDrawer = ref(false)

function saveCurrentSettings() {
  uiStore.applyCopySettings()
  showSettingsDrawer.value = false
  Message.success(t('应用成功'))
}
</script>

<template>
  <div
    class="fixed z-900"
    :style="{
      right: `${PARAMS.settingsDrawerRight}px`,
      bottom: `${PARAMS.settingsDrawerBottom}px`,
    }"
  >
    <a-button
      v-if="!showSettingsDrawer"
      ref="refButton"
      size="large"
      :shape="hover ? 'round' : 'circle'"
      :aria-label="t('页面风格设置')"
      class="pf-settings-trigger"
      @click="showSettingsDrawer = true; hover = false"
    >
      <IconSkin />
      <span v-if="hover" class="ml-1.5 text-13px font-medium">{{ t('页面风格') }}</span>
    </a-button>
  </div>

  <a-drawer
    v-model:visible="showSettingsDrawer"
    :width="PARAMS.settingsDrawerWidth"
    unmount-on-close
  >
    <template #title>
      <div class="flex flex-col">
        <span class="text-15px font-semibold text-[var(--pf-text-1)]">{{ t('页面风格设置') }}</span>
        <span class="text-12px font-normal text-[var(--pf-text-3)] mt-0.5">{{ t('调整布局、主题色与交互偏好') }}</span>
      </div>
    </template>

    <SettingsDrawer v-if="showSettingsDrawer" />

    <template #footer>
      <div class="grid grid-cols-2 gap-2.5 w-full">
        <a-button long @click="uiStore.resetCopySettings">
          {{ t('重置当前配置') }}
        </a-button>
        <a-button type="primary" long @click="saveCurrentSettings">
          {{ t('应用当前配置') }}
        </a-button>
      </div>
    </template>
  </a-drawer>
</template>

<style scoped>
.pf-settings-trigger {
  box-shadow: var(--pf-shadow-sm);
  background: var(--pf-bg-elevated) !important;
  border: 1px solid var(--pf-border) !important;
  color: var(--pf-text-1) !important;
}

.pf-settings-trigger:hover {
  border-color: var(--pf-primary-border) !important;
  color: rgb(var(--primary-6)) !important;
}
</style>
