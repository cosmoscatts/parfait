<script setup lang="ts">
import { IconCheckCircle, IconLock } from '@arco-design/web-vue/es/icon'

import { defaultThemeColors } from '~/config'

import { roleLabel } from '../../api/labels'
import { type DemoLoginOption, pageAccess } from '../../api/preview'
import { t } from '../../i18n'

defineOptions({ name: 'PermissionPreview' })

const { selected } = defineProps<{ selected?: DemoLoginOption }>()
const previewModules = computed(() => pageAccess(selected?.menuIds ?? []))
const allowedCount = computed(() => previewModules.value.filter(item => item.allowed).length)
</script>

<template>
  <div class="inline-flex items-center gap-2 text-12px font-mono text-white/60 mb-3">
    <span class="w-6px h-6px rounded-full bg-primary" />
    <span>OPEN SOURCE ADMIN TEMPLATE</span>
  </div>

  <h1 class="text-28px xl:text-32px font-semibold tracking-tight text-white leading-tight m-0">
    {{ t('轻量的 Vue 3 管理后台模板') }}
  </h1>
  <p class="mt-2.5 text-13.5px text-white/62 leading-relaxed m-0">
    {{ t('选择右侧的演示账号，预览不同角色可以访问的页面。以管理员身份登录后，你可以编辑用户、分配角色和调整权限。') }}
  </p>

  <div class="mt-6 rounded-12px border border-solid border-white/10 bg-[#151922]/90 overflow-hidden shadow-2xl">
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
            {{ roleLabel(selected?.role, selected?.roleId) || t('账号权限') }}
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
</template>
