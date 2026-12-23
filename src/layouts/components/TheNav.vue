<script setup lang="ts">
import { IconSearch } from '@arco-design/web-vue/es/icon'

import { APP_META, APP_LAYOUT_PARAMS as PARAMS } from '~/config'
import { t } from '~/i18n'
import { preview } from '~/server/api/preview'
import { isMobile, isPC } from '~/shared/display'

import {
  Avatar,
  Bell,
  FullScreen,
  ResponsivePanel,
} from './navbar-items'

import Logo from './Logo.vue'
import Menu from './Menu.vue'

defineOptions({ name: 'TheNav' })

const uiStore = useUiStore()
const searchOpen = ref(false)
const isVertical = computed(() => uiStore.settings.layout === 'vertical')
const logoWidth = computed(() => (isPC.value && !isVertical.value)
  ? Math.min(PARAMS.sideWidth, 180)
  : PARAMS.sideCollapsedWidth,
)
</script>

<template>
  <div class="flex items-center h-full px-4 border-b border-b-solid border-[var(--pf-border)] bg-[var(--pf-bg-surface)]">
    <Logo v-if="!isVertical || isMobile" :style="{ width: `${logoWidth}px` }" />
    <Menu v-if="!isVertical && isPC" class="flex-1 min-w-0 mx-3" />
    <PageHeader v-if="isVertical && isPC" class="min-w-0" />
    <div v-if="isVertical || isMobile" class="flex-auto" />

    <div v-if="isPC" class="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        class="hidden md:inline-flex items-center gap-2 h-30px px-2.5 mr-1 rounded-6px border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-subtle)] text-12px text-[var(--pf-text-3)] cursor-pointer transition-colors hover:border-[var(--pf-border-strong)] hover:text-[var(--pf-text-2)]"
        @click="searchOpen = true"
      >
        <IconSearch class="text-13px" />
        <span>{{ t('快速导航') }}</span>
        <kbd class="text-11px font-mono px-1 py-0.5 rounded bg-[var(--pf-bg-surface)] border border-solid border-[var(--pf-border)] text-[var(--pf-text-3)] leading-none">
          ⌘K
        </kbd>
      </button>

      <a-tooltip v-if="APP_META.github" :content="t('GitHub 仓库')" position="bottom">
        <a
          class="icon-btn w-32px h-32px"
          :href="APP_META.github"
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub"
          aria-label="GitHub"
        >
          <span class="i-ri-github-line text-18px" />
        </a>
      </a-tooltip>
      <Bell v-if="preview" />
      <FullScreen />
      <LanguageToggle />
      <DarkToggle />
      <div class="w-1px h-18px bg-[var(--pf-border)] mx-1.5" />
      <Avatar />
    </div>

    <div v-else class="flex items-center gap-1">
      <ResponsivePanel />
    </div>

    <MenuSearchModal v-model:visible="searchOpen" />
  </div>
</template>
