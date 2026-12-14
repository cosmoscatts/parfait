<script setup lang="ts">
import type { Settings } from '~/config'

defineOptions({ name: 'LayoutMode' })

const modelValue = defineModel<Settings['layout']>({ default: 'vertical' })
defineProps<{
  options: {
    label: string
    value: Settings['layout']
  }[]
}>()
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <button
      v-for="{ label, value } in options"
      :key="value"
      type="button"
      class="cursor-pointer p-2.5 rounded-8px border border-solid text-left transition-all duration-150 bg-[var(--pf-bg-surface)]"
      :class="value === modelValue
        ? 'border-primary ring-2 ring-primary_soft'
        : 'border-[var(--pf-border)] hover:border-[var(--pf-border-strong)]'"
      @click="modelValue = value"
    >
      <!-- 布局线框微缩预览 -->
      <div class="relative h-64px w-full rounded-5px overflow-hidden border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-canvas)]">
        <template v-if="value === 'vertical'">
          <div class="absolute left-0 top-0 bottom-0 w-26% bg-[var(--pf-bg-surface)] border-r border-r-solid border-[var(--pf-border)] p-1.5 flex flex-col gap-1">
            <div class="h-4px w-70% rounded-full bg-primary opacity-75" />
            <div class="h-3px w-full rounded-full bg-[var(--pf-border-strong)]" />
            <div class="h-3px w-80% rounded-full bg-[var(--pf-border)]" />
          </div>
          <div class="absolute top-0 right-0 left-26% h-14px bg-[var(--pf-bg-surface)] border-b border-b-solid border-[var(--pf-border)]" />
          <div class="absolute top-20px right-6px left-[calc(26%+6px)] bottom-6px rounded-3px bg-[var(--pf-bg-surface)] border border-solid border-[var(--pf-border-subtle)]" />
        </template>
        <template v-else>
          <div class="absolute top-0 left-0 right-0 h-16px bg-[var(--pf-bg-surface)] border-b border-b-solid border-[var(--pf-border)] px-1.5 flex items-center gap-1.5">
            <div class="h-4px w-14px rounded-full bg-primary opacity-75" />
            <div class="h-3px w-14px rounded-full bg-[var(--pf-border-strong)]" />
            <div class="h-3px w-14px rounded-full bg-[var(--pf-border)]" />
          </div>
          <div class="absolute top-22px left-6px right-6px bottom-6px rounded-3px bg-[var(--pf-bg-surface)] border border-solid border-[var(--pf-border-subtle)]" />
        </template>
      </div>
      <div class="mt-2 flex items-center justify-between">
        <span
          class="text-12.5px font-medium"
          :class="value === modelValue ? 'text-primary' : 'text-[var(--pf-text-2)]'"
        >
          {{ label }}
        </span>
        <span
          class="w-7px h-7px rounded-full transition-colors"
          :class="value === modelValue ? 'bg-primary' : 'bg-transparent'"
        />
      </div>
    </button>
  </div>
</template>
