<script setup lang="ts">
import { APP_LAYOUT_PARAMS } from '~/config'
import type { Menu } from '~/types'

import MenuItems from './MenuItems.vue'

defineOptions({ name: 'LayoutMenu' })

const { mode, showCollapseButton = true } = defineProps<{
  mode?: 'vertical' | 'horizontal'
  showCollapseButton?: boolean
}>()

const route = useRoute()
const uiStore = useUiStore()
const authStore = useAuthStore()

function findMenu(menus: Menu[], path: string): Menu | undefined {
  for (const menu of menus) {
    if (menu.path === path) return menu
    if (menu.children) {
      const child = findMenu(menu.children, path)
      if (child) return child
    }
  }
}

const selectedKeys = computed(() => {
  const current = findMenu(authStore.menus, route.meta.activeMenu ?? route.path)
  return current ? [String(current.id)] : []
})
const isVerticalAuto = computed(() => uiStore.settings.layout === 'vertical' && !mode && showCollapseButton !== false)
const collapsed = computed(() => isVerticalAuto.value && uiStore.collapseSide.get())
</script>

<template>
  <div
    class="pf-menu-wrap hw-full bg-transparent of-hidden flex-x-center"
    :class="mode !== 'vertical' && uiStore.settings.layout === 'horizontal' ? 'items-center' : ''"
  >
    <a-menu
      wfull
      hfull
      :mode="mode ?? uiStore.settings.layout"
      :auto-open="true"
      :accordion="true"
      :selected-keys="selectedKeys"
      :collapsed="collapsed"
      :collapsed-width="APP_LAYOUT_PARAMS.sideMenuCollapsedWidth"
      auto-open-selected
      :breakpoint="isVerticalAuto ? 'lg' : undefined"
      :show-collapse-button="showCollapseButton"
      @collapse="uiStore.collapseSide.toggle"
    >
      <MenuItems :menus="authStore.menus" />
    </a-menu>
  </div>
</template>

<style scoped>
.pf-menu-wrap :deep(.arco-menu) {
  background-color: transparent;
}

.pf-menu-wrap :deep(.arco-menu-vertical .arco-menu-inner) {
  padding: 8px 10px;
  overflow-x: hidden;
}

.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-inner) {
  padding: 8px;
  overflow-x: hidden;
}

.pf-menu-wrap :deep(.arco-menu-item),
.pf-menu-wrap :deep(.arco-menu-inline-header),
.pf-menu-wrap :deep(.arco-menu-pop-header) {
  margin-bottom: 3px;
  font-size: 13.5px;
  color: var(--pf-text-2);
  background-color: transparent;
  border-radius: var(--pf-radius-sm);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.pf-menu-wrap :deep(.arco-menu-vertical .arco-menu-item),
.pf-menu-wrap :deep(.arco-menu-vertical .arco-menu-inline-header),
.pf-menu-wrap :deep(.arco-menu-vertical .arco-menu-pop-header) {
  line-height: 36px;
}

.pf-menu-wrap :deep(.arco-menu-item:hover),
.pf-menu-wrap :deep(.arco-menu-inline-header:hover),
.pf-menu-wrap :deep(.arco-menu-pop-header:hover) {
  color: var(--pf-text-1);
  background-color: var(--pf-bg-subtle);
}

/* 仅对叶子菜单选中态施加柔和主题色胶囊，父级分组保持克制不抢视觉 */
.pf-menu-wrap :deep(.arco-menu .arco-menu-inline-header.arco-menu-selected) {
  font-weight: 500;
  color: var(--pf-text-1);
  background-color: transparent !important;
}

.pf-menu-wrap :deep(.arco-menu .arco-menu-inline-header.arco-menu-selected .arco-icon) {
  color: rgb(var(--primary-6));
}

.pf-menu-wrap :deep(.arco-menu .arco-menu-item.arco-menu-selected),
.pf-menu-wrap :deep(.arco-menu .arco-menu-pop-header.arco-menu-selected) {
  font-weight: 500;
  color: rgb(var(--primary-6)) !important;
  background-color: var(--pf-primary-soft) !important;
}

.pf-menu-wrap :deep(.arco-menu .arco-menu-item.arco-menu-selected .arco-icon),
.pf-menu-wrap :deep(.arco-menu .arco-menu-pop-header.arco-menu-selected .arco-icon) {
  color: rgb(var(--primary-6)) !important;
}

/* 折叠态图标严格水平居中，避免 Arco 默认 margin-right: 100% 产生偏左或横向滚动 */
.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-item),
.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-pop-header) {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  height: 38px;
}

.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-item .arco-menu-icon),
.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-pop-header .arco-menu-icon),
.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-item .arco-icon),
.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-pop-header .arco-icon) {
  margin-right: 0;
}

.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-has-icon > *:not(.arco-menu-icon)) {
  display: none;
}

.pf-menu-wrap :deep(.arco-menu-horizontal .arco-menu-inner) {
  display: flex;
  align-items: center;
  padding: 0;
}

.pf-menu-wrap :deep(.arco-menu-horizontal .arco-menu-overflow-wrap) {
  display: flex;
  align-items: center;
}

.pf-menu-wrap :deep(.arco-menu-horizontal .arco-menu-item),
.pf-menu-wrap :deep(.arco-menu-horizontal .arco-menu-pop-header) {
  margin-bottom: 0;
  line-height: 32px;
}

.pf-menu-wrap :deep(.arco-menu-collapse-button) {
  color: var(--pf-text-2);
  background-color: var(--pf-bg-subtle);
  border: 1px solid var(--pf-border);
  border-radius: var(--pf-radius-sm);
}

.pf-menu-wrap :deep(.arco-menu-collapse-button:hover) {
  color: var(--pf-text-1);
  background-color: var(--pf-bg-hover);
}

.pf-menu-wrap :deep(.arco-menu-collapsed .arco-menu-collapse-button) {
  left: 50%;
  right: auto;
  transform: translateX(-50%);
}
</style>
