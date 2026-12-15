<script setup lang="ts">
import { t } from '~/i18n'
import { roleLabel, userLabel } from '~/i18n/demo'
import { avatarUrl } from '~/utils/avatar'

defineOptions({ name: 'NavbarAvatar' })

const router = useRouter()
const authStore = useAuthStore()
const touch = useMediaQuery('(hover: none)')
const avatar = computed(() => avatarUrl(authStore.user))
const displayName = computed(() => userLabel(authStore.user?.name, authStore.user?.id) || authStore.user?.username || t('用户'))
const roleName = computed(() => roleLabel(authStore.user?.role?.name, authStore.user?.roleId) || '')

function logout() {
  ANotification.success({
    title: t('登出成功'),
    content: t('已安全退出当前会话'),
    duration: 1500,
  })
  authStore
    .logout()
    .then(() => router.replace('/login'))
}

function onSelect<T extends string | number | Record<string, unknown> | undefined>(value: T) {
  if (typeof value !== 'string') return
  ;[
    () => router.push('/profile'),
    logout,
  ][Number(value)]()
}
</script>

<template>
  <a-dropdown :trigger="isMobile || touch ? 'click' : 'hover'" :position="isMobile ? 'bl' : 'br'" @select="onSelect">
    <button
      type="button"
      :aria-label="t('账户菜单')"
      class="border-0 bg-transparent text-[var(--pf-text-1)] inline-flex items-center gap-2 px-1.5 py-1 rounded-6px cursor-pointer transition-colors hover:bg-[var(--pf-bg-hover)]"
    >
      <a-avatar :size="28" class="shrink-0 ring-1 ring-[var(--pf-border)]">
        <img :alt="t('头像')" :src="avatar">
      </a-avatar>
      <div class="hidden lg:flex flex-col text-left leading-tight max-w-110px">
        <span class="text-13px font-medium text-[var(--pf-text-1)] truncate">
          {{ displayName }}
        </span>
        <span v-if="roleName" class="text-11px text-[var(--pf-text-3)] truncate">
          {{ roleName }}
        </span>
      </div>
    </button>
    <template #content>
      <div class="px-3 py-2 border-b border-b-solid border-[var(--pf-border-subtle)] min-w-160px">
        <div class="text-13px font-medium text-[var(--pf-text-1)] truncate">
          {{ displayName }}
        </div>
        <div class="text-12px font-mono text-[var(--pf-text-3)] truncate">
          @{{ authStore.user?.username }}
        </div>
      </div>
      <a-doption value="0">
        <template #icon>
          <div class="i-carbon-user-profile" />
        </template>
        {{ t('个人资料') }}
      </a-doption>
      <a-doption value="1">
        <template #icon>
          <div class="i-ri-logout-box-r-line" />
        </template>
        {{ t('退出登录') }}
      </a-doption>
    </template>
  </a-dropdown>
</template>
