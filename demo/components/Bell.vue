<script setup lang="ts">
import { Badge as ABadge, Popover as APopover } from '@arco-design/web-vue'
import { IconCalendar, IconMessage, IconNotification } from '@arco-design/web-vue/es/icon'
import type { Component } from 'vue'

import { labelOf, t } from '../i18n'
import type { BellData, BellTabData } from './types'

import BellMessage from './BellMessage.vue'

import '@arco-design/web-vue/es/badge/style/css.js'
import '@arco-design/web-vue/es/popover/style/css.js'

defineOptions({ name: 'NavbarBell' })

interface BellItem extends BellData {
  id: string
  read?: boolean
}

const activeKey = ref(0)
const tabList: BellTabData[] = [
  { name: '通知', color: 'rgb(var(--warning-6))', type: 'notification' },
  { name: '消息', color: 'rgb(var(--primary-6))', type: 'message' },
  { name: '待办', color: 'rgb(var(--success-6))', type: 'todo' },
]
const iconMap: Record<string, Component> = {
  notification: IconNotification,
  message: IconMessage,
  todo: IconCalendar,
}

function createInitialData() {
  const now = new Date()
  return {
    notification: [
      { id: 'n1', title: '欢迎使用新版 Parfait 后台工作台', date: now, read: false },
      { id: 'n2', title: '主题色与深色模式可在右下角风格面板中调整', date: now, read: false },
      { id: 'n3', title: '按 ⌘K / Ctrl+K 可快速检索已授权页面', date: now, read: false },
    ] as BellItem[],
    message: [
      { id: 'm1', title: '演示数据已持久化保存在本地 localStorage', date: now, read: false },
    ] as BellItem[],
    todo: [
      { id: 't1', title: '体验用户管理与角色权限联动', date: now, read: false },
      { id: 't2', title: '使用不同角色账号测试页面访问控制', date: now, read: false },
    ] as BellItem[],
  }
}

const initial = createInitialData()
const notificationData = ref<BellItem[]>(initial.notification)
const messageData = ref<BellItem[]>(initial.message)
const todoData = ref<BellItem[]>(initial.todo)

const lists = computed(() => [notificationData.value, messageData.value, todoData.value])
const unreadCount = (items: BellItem[]) => items.filter(item => !item.read).length
const totalCnt = computed(() => lists.value.reduce((sum, items) => sum + unreadCount(items), 0))

function markItemRead(id: string) {
  const list = lists.value[activeKey.value]
  const target = list.find(item => item.id === id)
  if (target) target.read = true
}

function markAllRead() {
  const list = lists.value[activeKey.value]
  list.forEach(item => item.read = true)
  Message.success(t('已将当前「{name}」全部标记为已读', { name: labelOf(tabList[activeKey.value].name) }))
}

function clearCurrent() {
  if (activeKey.value === 0) notificationData.value = []
  else if (activeKey.value === 1) messageData.value = []
  else todoData.value = []
  Message.info(t('已清空「{name}」列表', { name: labelOf(tabList[activeKey.value].name) }))
}
</script>

<template>
  <div class="flex-y-center">
    <APopover trigger="click" position="br" :content-style="{ padding: '0' }">
      <a-tooltip :content="t('消息通知')" position="bottom">
        <ABadge :count="totalCnt" dot :offset="[-4, 4]">
          <button
            type="button"
            class="icon-btn w-32px h-32px border-0 bg-transparent"
            :aria-label="t('消息通知')"
          >
            <span class="i-carbon-notification text-17px" />
          </button>
        </ABadge>
      </a-tooltip>
      <template #content>
        <div class="w-340px sm:w-380px bg-[var(--pf-bg-surface)]">
          <a-tabs v-model:active-key="activeKey" class="pf-bell-tabs" justify>
            <a-tab-pane v-for="({ name, type }, idx) in tabList" :key="idx">
              <template #title>
                <div class="flex-center gap-1.5 text-13px">
                  <Component :is="iconMap[type]" :size="15" />
                  <span>{{ labelOf(name) }}</span>
                  <span
                    v-if="unreadCount(lists[idx]) > 0"
                    class="pf-tabular text-11px px-1.5 py-0.5 rounded-full bg-primary_soft text-primary leading-none"
                  >
                    {{ unreadCount(lists[idx]) }}
                  </span>
                </div>
              </template>
              <BellMessage
                :type="type"
                :data="lists[idx]"
                @select="markItemRead"
              />
            </a-tab-pane>
          </a-tabs>
          <div class="grid grid-cols-2 border-t border-t-solid border-[var(--pf-border-subtle)]">
            <button
              type="button"
              class="py-2.5 text-13px text-[var(--pf-text-2)] bg-transparent border-0 border-r border-r-solid border-[var(--pf-border-subtle)] cursor-pointer transition-colors hover:bg-[var(--pf-bg-subtle)] hover:text-primary"
              :disabled="unreadCount(lists[activeKey]) === 0"
              @click="markAllRead"
            >
              {{ t('全部已读') }}
            </button>
            <button
              type="button"
              class="py-2.5 text-13px text-[var(--pf-text-2)] bg-transparent border-0 cursor-pointer transition-colors hover:bg-[var(--pf-bg-subtle)] hover:text-[var(--pf-text-1)]"
              :disabled="lists[activeKey].length === 0"
              @click="clearCurrent"
            >
              {{ t('清空列表') }}
            </button>
          </div>
        </div>
      </template>
    </APopover>
  </div>
</template>

<style scoped>
.pf-bell-tabs :deep(.arco-tabs-content) {
  padding-top: 0;
}
</style>
