<script setup lang="ts">
import { IconInfoCircle, IconLock } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import UserPanel from './components/UserPanel.vue'
import BasicInformation from './components/BasicInformation.vue'
import SecuritySettings from './components/SecuritySettings.vue'

defineOptions({ name: 'ProfilePage' })

const activeTabIdx = ref(1)
const changeTabIdx = (key: string | number) => activeTabIdx.value = Number(key)
</script>

<template>
  <div class="max-w-1200px mx-auto grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 items-start">
    <UserPanel />

    <section class="pf-surface p-5 sm:p-6">
      <a-tabs :active-key="activeTabIdx" class="pf-profile-tabs" @change="changeTabIdx">
        <a-tab-pane :key="1">
          <template #title>
            <span class="inline-flex items-center gap-1.5">
              <IconInfoCircle />
              <span>{{ t('基础信息') }}</span>
            </span>
          </template>
          <div class="pt-4">
            <BasicInformation :tab-idx="activeTabIdx" />
          </div>
        </a-tab-pane>
        <a-tab-pane :key="2">
          <template #title>
            <span class="inline-flex items-center gap-1.5">
              <IconLock />
              <span>{{ t('安全设置') }}</span>
            </span>
          </template>
          <div class="pt-4">
            <SecuritySettings :tab-idx="activeTabIdx" />
          </div>
        </a-tab-pane>
      </a-tabs>
    </section>
  </div>
</template>

<style scoped>
.pf-profile-tabs :deep(.arco-tabs-nav::before) {
  background-color: var(--pf-border-subtle);
}
</style>
