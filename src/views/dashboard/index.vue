<script setup lang="ts">
import {
  IconCheckCircle,
  IconIdcard,
  IconLock,
  IconRight,
  IconSafe,
  IconUser,
} from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import { roleLabel, userLabel } from '~/i18n/demo'
import { DEMO_KEY, menuKeys, publicUser, readDemo, ROLE_MENU, USER_MENU } from '~/server/demo'
import type { DemoRole } from '~/server/demo'
import type { User } from '~/types'
import { avatarUrl } from '~/utils/avatar'
import { pageAccess } from '~/utils/permission'

defineOptions({
  name: 'Dashboard',
})

interface RoleDistribution {
  id: number
  name: string
  description: string
  count: number
  percent: number
}

const router = useRouter()
const authStore = useAuthStore()

const users = shallowRef<User[]>([])
const roles = shallowRef<DemoRole[]>([])
const loadError = ref(false)

const grantedMenuIds = computed(() => menuKeys(authStore.menus))
const hasUserAccess = computed(() => grantedMenuIds.value.includes(USER_MENU))
const hasRoleAccess = computed(() => grantedMenuIds.value.includes(ROLE_MENU))
const isManager = computed(() => hasUserAccess.value || hasRoleAccess.value)

function loadWorkspaceData() {
  if (!isManager.value) return
  try {
    const data = readDemo()
    roles.value = data.roles
    users.value = data.users.map(account => hasUserAccess.value
      ? publicUser(account, data.roles)
      : { roleId: account.roleId },
    )
    loadError.value = false
  } catch {
    roles.value = []
    users.value = []
    loadError.value = true
  }
}

loadWorkspaceData()
onActivated(loadWorkspaceData)
useEventListener(window, 'storage', (event: StorageEvent) => {
  if (event.key === DEMO_KEY || event.key === null) loadWorkspaceData()
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return t('夜深了')
  if (hour < 12) return t('上午好')
  if (hour < 14) return t('中午好')
  if (hour < 18) return t('下午好')
  return t('晚上好')
})

const recentUsers = computed(() => {
  return [...users.value]
    .sort((a, b) => (b.updateTime ?? '').localeCompare(a.updateTime ?? ''))
    .slice(0, 5)
})

const recentRoles = computed(() => {
  return [...roles.value]
    .sort((a, b) => b.updateTime.localeCompare(a.updateTime))
    .slice(0, 4)
})

const roleDistribution = computed<RoleDistribution[]>(() => {
  const total = users.value.length || 1
  return roles.value
    .map((role) => {
      const count = users.value.filter(item => item.roleId === role.id).length
      return {
        id: role.id,
        name: roleLabel(role.name, role.id),
        description: roleLabel(role.description, role.id),
        count,
        percent: Math.round((count / total) * 100),
      }
    })
    .sort((a, b) => b.count - a.count)
})

const permissionMatrix = computed(() => pageAccess(grantedMenuIds.value))
const accessibleCount = computed(() => permissionMatrix.value.filter(item => item.allowed).length)
</script>

<template>
  <div class="flex flex-col gap-4 max-w-1440px mx-auto">
    <!-- 顶部欢迎与快捷操作条 -->
    <section class="pf-surface px-5 py-4 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex items-center gap-3.5 min-w-0">
        <a-avatar :size="46" class="shrink-0 ring-1 ring-[var(--pf-border)]">
          <img :alt="userLabel(authStore.user?.name, authStore.user?.id) || t('用户')" :src="avatarUrl(authStore.user)">
        </a-avatar>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-18px font-semibold text-[var(--pf-text-1)] m-0 truncate">
              {{ t('{greeting}，{name}', { greeting, name: userLabel(authStore.user?.name, authStore.user?.id) || authStore.user?.username || '' }) }}
            </h1>
            <a-tag color="arcoblue" size="small">
              {{ roleLabel(authStore.user?.role?.name, authStore.user?.roleId) || t('成员') }}
            </a-tag>
          </div>
          <p class="mt-1 text-13px text-[var(--pf-text-3)] m-0 truncate">
            @{{ authStore.user?.username }} · {{ t('资料更新于 {date}', { date: formatDate(authStore.user?.updateTime, 'YYYY-MM-DD') }) }}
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

    <a-alert v-if="loadError" type="warning" closable>
      {{ t('无法读取本地演示数据，请检查浏览器存储权限。') }}
    </a-alert>

    <!-- 主内容双栏区 -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <!-- 左侧核心数据区 -->
      <div class="lg:col-span-8 flex flex-col gap-4 min-w-0">
        <!-- 仅有角色权限时只显示成员统计。 -->
        <template v-if="isManager">
          <div v-if="!loadError" class="pf-surface p-5">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h2 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
                  {{ t('角色成员分布') }}
                </h2>
                <p class="text-12px text-[var(--pf-text-3)] mt-0.5 m-0">
                  {{ t('共 {count} 个角色', { count: roles.length }) }}
                </p>
              </div>
              <span class="pf-tabular text-12px text-[var(--pf-text-3)]">
                {{ t('{count} 位用户', { count: users.length }) }}
              </span>
            </div>

            <div class="flex flex-col gap-3.5">
              <div v-for="item in roleDistribution" :key="item.id">
                <div class="flex items-center justify-between text-13px mb-1.5 gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="font-medium text-[var(--pf-text-1)] truncate">{{ item.name }}</span>
                    <span class="hidden sm:inline text-12px text-[var(--pf-text-3)] truncate">{{ item.description }}</span>
                  </div>
                  <div class="pf-tabular shrink-0 text-12.5px">
                    <span class="font-semibold text-[var(--pf-text-1)]">{{ item.count }}</span>
                    <span class="text-[var(--pf-text-3)] ml-1">({{ item.percent }}%)</span>
                  </div>
                </div>
                <div class="h-7px w-full rounded-full bg-[var(--pf-bg-subtle)] overflow-hidden">
                  <div
                    class="h-full rounded-full bg-primary transition-all duration-300"
                    :style="{ width: `${Math.max(item.percent, item.count > 0 ? 4 : 0)}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <div v-if="hasUserAccess && !loadError" class="pf-surface overflow-hidden">
            <div class="flex items-center justify-between px-5 py-4 border-b border-b-solid border-[var(--pf-border-subtle)]">
              <div>
                <h2 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
                  {{ t('近期更新用户') }}
                </h2>
                <p class="text-12px text-[var(--pf-text-3)] mt-0.5 m-0">
                  {{ t('最近 {count} 条记录', { count: recentUsers.length }) }}
                </p>
              </div>
              <a-button type="text" size="small" @click="router.push('/system/user')">
                {{ t('全部用户') }}
                <IconRight class="ml-0.5" />
              </a-button>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full border-collapse text-left">
                <thead>
                  <tr class="text-12px text-[var(--pf-text-3)] bg-[var(--pf-bg-subtle)]/70 border-b border-b-solid border-[var(--pf-border-subtle)]">
                    <th class="py-2.5 px-5 font-medium">{{ t('用户') }}</th>
                    <th class="py-2.5 px-4 font-medium text-right sm:text-left">{{ t('角色') }}</th>
                    <th class="hidden sm:table-cell py-2.5 px-5 font-medium text-right">{{ t('更新时间') }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--pf-border-subtle)]">
                  <tr
                    v-for="item in recentUsers"
                    :key="item.id"
                    class="transition-colors hover:bg-[var(--pf-bg-subtle)]/55"
                  >
                    <td class="py-2.5 px-5">
                      <div class="flex items-center gap-2.5 sm:min-w-150px">
                        <a-avatar :size="28" class="shrink-0">
                          <img :alt="userLabel(item.name, item.id) || item.username" :src="avatarUrl(item)">
                        </a-avatar>
                        <div class="min-w-0 max-w-32 sm:max-w-54 leading-tight">
                          <div class="text-13px font-medium text-[var(--pf-text-1)] truncate">
                            {{ userLabel(item.name, item.id) }}
                          </div>
                          <div class="text-12px font-mono text-[var(--pf-text-3)] truncate">
                            @{{ item.username }}
                          </div>
                          <div class="sm:hidden mt-1 pf-tabular text-11px text-[var(--pf-text-3)]">
                            {{ t('{date} 更新', { date: formatDate(item.updateTime, 'MM-DD HH:mm') }) }}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td class="py-2.5 px-4 whitespace-nowrap text-right sm:text-left">
                      <a-tag size="small" :color="item.roleId === 1 ? 'arcoblue' : item.roleId === 2 ? 'green' : 'gray'">
                        {{ roleLabel(item.role?.name, item.roleId) || t('未分配') }}
                      </a-tag>
                    </td>
                    <td class="hidden sm:table-cell pf-tabular py-2.5 px-5 text-12.5px text-[var(--pf-text-3)] text-right whitespace-nowrap">
                      {{ formatDate(item.updateTime) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <!-- 普通访客视角：聚焦个人账户与快捷入口，不暴露管理数据 -->
        <template v-else>
          <div class="pf-surface p-5">
            <h2 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
              {{ t('常用入口') }}
            </h2>
            <p class="text-12px text-[var(--pf-text-3)] mt-1 mb-4">
              {{ t('你可以修改个人资料、密码和界面偏好。') }}
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                class="flex items-center justify-between p-4 rounded-8px border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/50 text-left cursor-pointer transition-colors hover:border-primary_border hover:bg-[var(--pf-bg-subtle)]"
                @click="router.push('/profile')"
              >
                <div>
                  <div class="text-14px font-medium text-[var(--pf-text-1)]">
                    {{ t('维护个人资料') }}
                  </div>
                  <div class="text-12px text-[var(--pf-text-3)] mt-1">
                    {{ t('修改显示名称与上传自定义头像') }}
                  </div>
                </div>
                <IconRight class="text-[var(--pf-text-3)] shrink-0" />
              </button>

              <button
                type="button"
                class="flex items-center justify-between p-4 rounded-8px border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/50 text-left cursor-pointer transition-colors hover:border-primary_border hover:bg-[var(--pf-bg-subtle)]"
                @click="toggleDark()"
              >
                <div>
                  <div class="text-14px font-medium text-[var(--pf-text-1)]">
                    {{ isDark ? t('切换浅色外观') : t('切换深色外观') }}
                  </div>
                  <div class="text-12px text-[var(--pf-text-3)] mt-1">
                    {{ t('记住当前浏览器的外观偏好') }}
                  </div>
                </div>
                <IconRight class="text-[var(--pf-text-3)] shrink-0" />
              </button>
            </div>
          </div>
        </template>
      </div>

      <!-- 右侧权限与系统信息栏 -->
      <div class="lg:col-span-4 flex flex-col gap-4">
        <div class="pf-surface p-5">
          <div class="flex items-center justify-between mb-3.5">
            <h2 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
              {{ t('当前权限概览') }}
            </h2>
            <span class="pf-tabular text-12px text-[var(--pf-text-3)]">
              {{ accessibleCount }}/{{ permissionMatrix.length }}
            </span>
          </div>

          <div class="flex flex-col divide-y divide-[var(--pf-border-subtle)]">
            <div
              v-for="item in permissionMatrix"
              :key="item.path"
              class="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
            >
              <button
                v-if="item.allowed"
                type="button"
                class="flex items-center gap-2 text-13px text-[var(--pf-text-1)] bg-transparent border-0 p-0 cursor-pointer hover:text-primary transition-colors"
                @click="router.push(item.path)"
              >
                <IconCheckCircle class="text-success text-15px shrink-0" />
                <span>{{ item.title }}</span>
              </button>
              <div v-else class="flex items-center gap-2 text-13px text-[var(--pf-text-3)]">
                <IconLock class="text-[var(--pf-text-4)] text-14px shrink-0" />
                <span>{{ item.title }}</span>
              </div>
              <a-tag size="small" :color="item.allowed ? 'green' : 'gray'">
                {{ item.allowed ? t('可访问') : t('受限') }}
              </a-tag>
            </div>
          </div>
        </div>

        <div v-if="hasRoleAccess && !loadError" class="pf-surface p-5">
          <div class="flex items-center justify-between mb-3.5">
            <h2 class="text-15px font-semibold text-[var(--pf-text-1)] m-0">
              {{ t('最近更新的角色') }}
            </h2>
            <a-button type="text" size="mini" @click="router.push('/system/role')">
              {{ t('管理') }}
            </a-button>
          </div>
          <div class="flex flex-col gap-2.5">
            <div
              v-for="role in recentRoles"
              :key="role.id"
              class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-6px bg-[var(--pf-bg-subtle)]/65"
            >
              <div class="min-w-0">
                <div class="text-13px font-medium text-[var(--pf-text-1)] truncate">
                  {{ roleLabel(role.name, role.id) }}
                </div>
                <div class="text-12px text-[var(--pf-text-3)] truncate mt-0.5">
                  {{ roleLabel(role.description, role.id) }}
                </div>
              </div>
              <span class="pf-tabular text-12px text-[var(--pf-text-2)] shrink-0">
                {{ t('{count} 项权限', { count: role.menuIdList.length }) }}
              </span>
            </div>
          </div>
        </div>

        <div class="pf-surface p-5 sm:pr-14">
          <h2 class="text-15px font-semibold text-[var(--pf-text-1)] m-0 mb-3">
            {{ t('系统信息') }}
          </h2>
          <dl class="m-0 flex flex-col gap-2.5 text-13px">
            <div class="flex items-center justify-between">
              <dt class="text-[var(--pf-text-3)]">{{ t('框架版本') }}</dt>
              <dd class="m-0 font-mono text-12.5px text-[var(--pf-text-1)]">Vue 3.5 + Vite 7</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-[var(--pf-text-3)]">{{ t('组件与样式') }}</dt>
              <dd class="m-0 font-mono text-12.5px text-[var(--pf-text-1)]">Arco + UnoCSS</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-[var(--pf-text-3)]">{{ t('演示存储') }}</dt>
              <dd class="m-0 font-mono text-12.5px text-[var(--pf-text-1)]">localStorage</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-[var(--pf-text-3)]">{{ t('快速导航') }}</dt>
              <dd class="m-0 font-mono text-12.5px text-[var(--pf-text-1)]">⌘K / Ctrl+K</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  </div>
</template>
