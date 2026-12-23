<script setup lang="ts">
import { IconIdcard, IconSafe, IconUser } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import { avatarUrl } from '~/utils/avatar'
import { menuPaths } from '~/utils/permission'

import Workspace from './Workspace.vue'

defineOptions({ name: 'Dashboard' })

const router = useRouter()
const authStore = useAuthStore()
const paths = computed(() => menuPaths(authStore.menus))
const hasUserAccess = computed(() => paths.value.includes('/system/user'))
const hasRoleAccess = computed(() => paths.value.includes('/system/role'))

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return t('夜深了')
  if (hour < 12) return t('上午好')
  if (hour < 14) return t('中午好')
  if (hour < 18) return t('下午好')
  return t('晚上好')
})
</script>

<template>
  <div class="flex flex-col gap-4 max-w-1440px mx-auto">
    <!-- 顶部欢迎与快捷操作条 -->
    <section class="pf-surface px-5 py-4 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex items-center gap-3.5 min-w-0">
        <a-avatar :size="46" class="shrink-0 ring-1 ring-[var(--pf-border)]">
          <img :alt="authStore.user?.displayName || t('用户')" :src="avatarUrl(authStore.user)">
        </a-avatar>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-18px font-semibold text-[var(--pf-text-1)] m-0 truncate">
              {{ t('{greeting}，{name}', { greeting, name: authStore.user?.displayName || authStore.user?.account || '' }) }}
            </h1>
            <a-tag color="arcoblue" size="small">
              {{ authStore.user?.subtitle || t('成员') }}
            </a-tag>
          </div>
          <p class="mt-1 text-13px text-[var(--pf-text-3)] m-0 truncate">
            <span v-if="authStore.user?.account">@{{ authStore.user.account }}</span>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-1.5 sm:shrink-0">
        <a-button
          v-if="hasUserAccess"
          class="!px-2 sm:!px-3"
          type="primary"
          size="small"
          @click="router.push('/system/user')"
        >
          <template #icon>
            <IconUser />
          </template>
          {{ t('用户管理') }}
        </a-button>
        <a-button v-if="hasRoleAccess" class="!px-2 sm:!px-3" size="small" @click="router.push('/system/role')">
          <template #icon>
            <IconIdcard />
          </template>
          {{ t('角色管理') }}
        </a-button>
        <a-button class="!px-2 sm:!px-3" size="small" @click="router.push('/profile')">
          <template #icon>
            <IconSafe />
          </template>
          {{ t('个人资料') }}
        </a-button>
      </div>
    </section>

    <Workspace :has-user-access="hasUserAccess" :has-role-access="hasRoleAccess" />
  </div>
</template>
