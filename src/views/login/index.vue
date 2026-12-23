<script setup lang="ts">
import { IconCheckCircle, IconLock } from '@arco-design/web-vue/es/icon'

import { APP_META, defaultThemeColors } from '~/config'
import { t } from '~/i18n'
import { type DemoLoginOption, preview } from '~/server/api/preview'

import LoginForm from './LoginForm.vue'

defineOptions({ name: 'LoginPage' })

const username = ref(preview && import.meta.env.DEV ? 'admin' : '')
const accounts = shallowRef<DemoLoginOption[]>([])
function refreshAccounts() {
  try {
    accounts.value = preview?.demoLogins() ?? []
  } catch (error) {
    accounts.value = []
    Message.error(error instanceof Error && !(error instanceof DOMException)
      ? error.message
      : t('无法读取本地演示数据，请检查浏览器存储权限。'))
  }
}
refreshAccounts()
preview?.watchChanges(refreshAccounts)

const selected = computed(() => {
  const name = username.value.trim()
  return name ? accounts.value.find(item => item.username === name) : accounts.value[0]
})
const previewModules = computed(() => preview?.pageAccess(selected.value?.menuIds ?? []) ?? [])
const allowedCount = computed(() => previewModules.value.filter(item => item.allowed).length)
</script>

<template>
  <div class="h-screen w-screen overflow-y-auto bg-[var(--pf-bg-surface)] grid grid-cols-1 lg:grid-cols-[1.06fr_1fr]">
    <section class="hidden lg:flex flex-col justify-between min-h-screen px-10 py-8 xl:px-14 xl:py-10 pf-stage relative overflow-hidden select-none">
      <div class="relative z-1 flex items-center justify-between">
        <div class="inline-flex items-center gap-2.5">
          <BrandLogo :size="28" :show-text="false" />
          <span class="text-17px font-semibold tracking-tight text-white">
            {{ APP_META.name }}
          </span>
        </div>
        <span v-if="preview" class="text-11.5px font-mono px-2.5 py-1 rounded-full border border-solid border-white/12 bg-white/5 text-white/65">
          Vue 3.5 · Vite 7 · TS 5.9
        </span>
      </div>

      <div class="relative z-1 max-w-476px my-auto py-5">
        <div v-if="preview" class="inline-flex items-center gap-2 text-12px font-mono text-white/60 mb-3">
          <span class="w-6px h-6px rounded-full bg-primary" />
          <span>OPEN SOURCE ADMIN TEMPLATE</span>
        </div>

        <h1 class="text-28px xl:text-32px font-semibold tracking-tight text-white leading-tight m-0">
          {{ preview ? t('轻量的 Vue 3 管理后台模板') : APP_META.name }}
        </h1>
        <p class="mt-2.5 text-13.5px text-white/62 leading-relaxed m-0">
          {{ preview ? t('选择右侧的演示账号，预览不同角色可以访问的页面。以管理员身份登录后，你可以编辑用户、分配角色和调整权限。') : APP_META.description }}
        </p>

        <div v-if="preview" class="mt-6 rounded-12px border border-solid border-white/10 bg-[#151922]/90 overflow-hidden shadow-2xl">
          <div class="flex items-center justify-between px-3.5 py-2.5 border-b border-b-solid border-white/8 bg-white/[0.02]">
            <div class="flex items-center gap-1.5">
              <span class="w-7px h-7px rounded-full bg-white/18" />
              <span class="w-7px h-7px rounded-full bg-white/18" />
              <span class="w-7px h-7px rounded-full bg-white/18" />
            </div>
            <span class="text-11px font-mono text-white/65">
              parfait / permission-preview
            </span>
            <span class="text-12px font-mono px-2 py-1 rounded bg-white/8 text-white/90">
              {{ selected ? t('{count} / {total} 个页面', { count: allowedCount, total: previewModules.length }) : t('登录后查看') }}
            </span>
          </div>

          <div class="p-4">
            <div class="flex items-center justify-between pb-3 mb-3 border-b border-b-solid border-white/8">
              <div class="min-w-0 mr-3">
                <div class="text-13px font-medium text-white truncate">
                  {{ preview.roleLabel(selected?.role, selected?.roleId) || t('账号权限') }}
                </div>
                <div class="text-11.5px text-white/65 mt-0.5">
                  {{ selected ? t('当前角色的页面访问权限') : t('仅提供演示账号的权限预览') }}
                </div>
              </div>
              <span v-if="selected" class="text-11.5px font-mono px-2 py-0.5 rounded-6px border border-solid border-white/10 bg-white/[0.04] text-white/75">
                @{{ selected.username }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div
                v-for="item in previewModules"
                :key="item.path"
                class="flex items-center justify-between px-3 py-2 rounded-7px border border-solid transition-all duration-200"
                :class="!selected || item.allowed
                  ? 'border-white/12 bg-white/[0.05] text-white'
                  : 'border-white/5 bg-white/[0.015] text-white/55'"
              >
                <div class="min-w-0">
                  <div class="text-12.5px font-medium truncate">
                    {{ item.title }}
                  </div>
                  <div class="text-11px font-mono opacity-70 truncate">
                    {{ item.path }}
                  </div>
                </div>
                <IconCheckCircle
                  v-if="selected && item.allowed"
                  class="text-success text-14px shrink-0 ml-2"
                />
                <IconLock
                  v-else-if="selected"
                  class="text-white/55 text-13px shrink-0 ml-2"
                />
              </div>
            </div>

            <div class="mt-3 pt-3 border-t border-t-solid border-white/8 grid grid-cols-3 gap-2 text-center">
              <div class="py-1.5 rounded-6px bg-white/[0.03]">
                <div class="text-12px font-semibold font-mono text-white/90">{{ t('{count} 色', { count: defaultThemeColors.length }) }}</div>
                <div class="text-11px text-white/65 mt-0.5">{{ t('浅色 / 深色') }}</div>
              </div>
              <div class="py-1.5 rounded-6px bg-white/[0.03]">
                <div class="text-12px font-semibold font-mono text-white/90">{{ t('双布局') }}</div>
                <div class="text-11px text-white/65 mt-0.5">{{ t('垂直侧栏 / 水平顶栏') }}</div>
              </div>
              <div class="py-1.5 rounded-6px bg-white/[0.03]">
                <div class="text-12px font-semibold font-mono text-white/90">{{ t('纯前端') }}</div>
                <div class="text-11px text-white/65 mt-0.5">{{ t('无需后端服务') }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="relative z-1 flex items-center justify-between text-12px text-white/65">
        <span>{{ APP_META.copyRight }}</span>
        <a
          v-if="APP_META.github"
          :href="APP_META.github"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-white/55 no-underline hover:text-white transition-colors"
        >
          <span class="i-ri-github-line text-15px" />
          <span>{{ APP_META.github.replace('https://github.com/', '') }}</span>
        </a>
      </div>
    </section>

    <section class="relative flex flex-col justify-between min-h-screen px-6 py-5 sm:px-10 lg:px-12 bg-[var(--pf-bg-surface)]">
      <div class="flex items-center justify-between shrink-0">
        <div class="lg:hidden">
          <BrandLogo :size="26" />
        </div>
        <div v-if="preview" class="hidden lg:inline-flex items-center gap-1.5 text-12px text-[var(--pf-text-3)]">
          <span class="w-6px h-6px rounded-full bg-success" />
          <span>{{ t('本地演示') }}</span>
        </div>
        <div class="flex items-center gap-1 ml-auto">
          <LanguageToggle />
          <DarkToggle />
        </div>
      </div>

      <div class="w-full max-w-396px mx-auto my-auto py-4">
        <LoginForm v-model:username="username" :accounts="accounts" />
      </div>

      <div class="flex items-center justify-between text-12px text-[var(--pf-text-4)] shrink-0">
        <span class="lg:hidden">{{ APP_META.copyRight }}</span>
        <span v-if="preview" class="hidden lg:inline">{{ t('演示数据仅保存在当前浏览器') }}</span>
        <a
          v-if="APP_META.github"
          :href="APP_META.github"
          target="_blank"
          rel="noopener noreferrer"
          class="lg:hidden text-[var(--pf-text-3)] no-underline hover:text-primary"
        >GitHub ↗</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pf-stage {
  background-color: #0e1218;
  background-image:
    radial-gradient(
      640px 420px at 14% 12%,
      color-mix(in srgb, rgb(var(--primary-6)) 18%, transparent),
      transparent 68%
    ),
    linear-gradient(rgb(255 255 255 / 3%) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 3%) 1px, transparent 1px);
  background-size:
    100% 100%,
    32px 32px,
    32px 32px;
  border-right: 1px solid rgb(255 255 255 / 8%);
}
</style>
