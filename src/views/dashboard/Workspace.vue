<script setup lang="ts">
import {
  IconCheckCircle,
  IconLock,
  IconRight,
} from '@arco-design/web-vue/es/icon'

import { labelOf, t } from '~/i18n'
import { DashboardApi, roleLabel, userLabel } from '~/server/api/dashboard'
import { preview } from '~/server/api/preview'
import { formatDate } from '~/shared/date'
import { isDark, toggleDark } from '~/shared/display'
import type { User } from '~/types'
import { avatarUrl } from '~/utils/avatar'
import { menuPaths } from '~/utils/permission'

defineOptions({
  name: 'DashboardWorkspace',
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
const roles = shallowRef<Awaited<ReturnType<typeof DashboardApi.fetchWorkspace>>['roles']>([])
const loadError = ref(false)
const { hasUserAccess, hasRoleAccess } = defineProps<{
  hasUserAccess: boolean
  hasRoleAccess: boolean
}>()
const isManager = computed(() => hasUserAccess || hasRoleAccess)

watch(() => authStore.user, async (_, __, onCleanup) => {
  if (!isManager.value) return
  let stale = false
  onCleanup(() => stale = true)
  try {
    const data = await DashboardApi.fetchWorkspace()
    if (stale) return
    roles.value = data.roles
    users.value = data.users
    loadError.value = false
  } catch {
    if (stale) return
    roles.value = []
    users.value = []
    loadError.value = true
  }
}, { immediate: true })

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

const permissionMatrix = computed(() => preview
  ? preview.pageAccess(preview.menuKeys(authStore.menus))
  : menuPaths(authStore.menus).map(path => ({
      title: labelOf(String(router.resolve(path).meta.title ?? path)),
      path,
      allowed: true,
    })))
const accessibleCount = computed(() => permissionMatrix.value.filter(item => item.allowed).length)
</script>

<template>
  <a-alert v-if="loadError" type="warning" closable>
    {{ t('查询失败') }}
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
          <div v-if="preview" class="flex items-center justify-between">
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
</template>
