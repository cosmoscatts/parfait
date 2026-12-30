<script setup lang="ts">
import { APP_LAYOUT_PARAMS as PARAMS } from '~/config'
import { t } from '~/i18n'

import { Avatar, NavbarActions } from '.'

import Menu from '../Menu.vue'

defineOptions({ name: 'ResponsivePanel' })

const route = useRoute()
const show = ref(false)

// 移动端切换页面后自动收起导航抽屉。
watch(() => route.path, () => {
  show.value = false
})
</script>

<template>
  <button
    type="button"
    class="icon-btn w-34px h-34px border-0 bg-transparent"
    :aria-label="t('打开导航菜单')"
    @click="show = !show"
  >
    <span class="i-carbon-menu text-19px" />
  </button>

  <a-drawer
    v-model:visible="show"
    :width="Math.min(PARAMS.sideWidth + 40, 280)"
    :header="false"
    :footer="false"
    :body-style="{ padding: '0' }"
    unmount-on-close
  >
    <div class="flex flex-col h-full bg-[var(--pf-bg-surface)]">
      <div class="flex items-center justify-between px-4 py-3 border-b border-b-solid border-[var(--pf-border)]">
        <Avatar />
        <div class="flex items-center gap-1">
          <NavbarActions />
        </div>
      </div>
      <div class="flex-1 overflow-y-auto py-2">
        <Menu
          mode="vertical"
          :show-collapse-button="false"
          class="w-full"
        />
      </div>
    </div>
  </a-drawer>
</template>
