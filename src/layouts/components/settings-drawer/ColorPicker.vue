<script setup lang="ts">
import { IconCheck } from '@arco-design/web-vue/es/icon'

import { themeColorValueMap } from '~/config'
import { labelOf } from '~/i18n'

defineOptions({ name: 'ColorPicker' })

const modelValue = defineModel<string>({ default: 'arcoblue' })
</script>

<template>
  <div class="grid grid-cols-2 gap-2">
    <button
      v-for="([key, { name, value }]) of Object.entries(themeColorValueMap)"
      :key="key"
      type="button"
      class="flex items-center justify-between px-2.5 py-2 rounded-6px border border-solid text-left cursor-pointer transition-all duration-150"
      :class="modelValue === key
        ? 'border-primary bg-primary_soft text-[var(--pf-text-1)]'
        : 'border-[var(--pf-border)] bg-[var(--pf-bg-surface)] text-[var(--pf-text-2)] hover:border-[var(--pf-border-strong)] hover:bg-[var(--pf-bg-subtle)]'"
      @click="modelValue = key"
    >
      <span class="flex items-center gap-2 min-w-0">
        <span
          class="w-14px h-14px rounded-full shrink-0 ring-1 ring-black/10"
          :style="{ background: value }"
        />
        <span class="text-12.5px truncate">{{ labelOf(name) }}</span>
      </span>
      <IconCheck
        v-if="modelValue === key"
        class="text-13px text-primary shrink-0"
      />
    </button>
  </div>
</template>
