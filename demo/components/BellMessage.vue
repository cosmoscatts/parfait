<script setup lang="ts">
import { formatDate } from '~/shared/date'

import { labelOf, t } from '../i18n'
import type { BellData, BellDataType } from './types'

defineOptions({ name: 'BellMessage' })

interface BellItem extends BellData {
  id?: string
  read?: boolean
}

const {
  data = [],
  type = 'notification',
} = defineProps<{
  data?: BellItem[]
  type?: BellDataType
}>()

const emit = defineEmits<{ select: [id: string] }>()

const iconMap: Record<string, string> = {
  notification: 'i-carbon-chat',
  message: 'i-carbon-user',
  todo: 'i-carbon-checkbox-checked',
}
</script>

<template>
  <div class="h-260px overflow-y-auto">
    <div v-if="!data.length" class="h-full flex-col-center text-13px text-[var(--pf-text-3)]">
      {{ t('暂无内容') }}
    </div>
    <div v-else class="divide-y divide-[var(--pf-border-subtle)]">
      <button
        v-for="(item, idx) in data"
        :key="item.id ?? idx"
        type="button"
        class="w-full flex items-start gap-3 px-4 py-3 text-left bg-transparent border-0 cursor-pointer transition-colors hover:bg-[var(--pf-bg-subtle)]"
        :class="{ 'opacity-55': item.read }"
        @click="item.id && emit('select', item.id)"
      >
        <div class="w-32px h-32px rounded-8px flex-center shrink-0 bg-primary_soft text-primary">
          <span :class="iconMap[type]" class="text-16px" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="text-13px font-medium text-[var(--pf-text-1)] leading-snug">
              {{ labelOf(item.title) }}
            </span>
            <span
              v-if="!item.read"
              class="w-6px h-6px rounded-full bg-primary shrink-0"
            />
          </div>
          <div class="pf-tabular text-12px text-[var(--pf-text-3)] mt-1">
            {{ formatDate(item.date) }}
          </div>
        </div>
      </button>
    </div>
  </div>
</template>
