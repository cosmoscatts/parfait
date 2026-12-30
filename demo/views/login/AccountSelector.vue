<script setup lang="ts">
import { DEMO_PASSWORD } from '../../api/auth'
import { roleLabel } from '../../api/labels'
import type { DemoLoginOption } from '../../api/preview'
import { t } from '../../i18n'

defineOptions({ name: 'AccountSelector' })

const { accounts, currentDemo } = defineProps<{
  accounts: DemoLoginOption[]
  currentDemo?: DemoLoginOption
}>()
const emit = defineEmits<{ select: [account: DemoLoginOption] }>()
</script>

<template>
  <div class="mt-6 pt-5 border-t border-t-solid border-[var(--pf-border-subtle)]">
    <div class="flex items-center justify-between mb-2.5">
      <span class="text-12px font-medium text-[var(--pf-text-2)]">{{ t('演示账号') }}</span>
      <span class="text-11.5px font-mono text-[var(--pf-text-3)]">
        {{ currentDemo && !currentDemo.useDefaultPassword ? t('请输入修改后的密码') : t('初始密码 {password}', { password: DEMO_PASSWORD }) }}
      </span>
    </div>
    <div class="grid grid-flow-col auto-cols-fr gap-2">
      <button
        v-for="item in accounts"
        :key="item.username"
        type="button"
        class="min-w-0 flex flex-col items-start px-2.5 py-2.5 rounded-8px border border-solid text-left cursor-pointer transition-all duration-150"
        :class="currentDemo === item
          ? 'border-primary bg-primary_soft'
          : 'border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/55 hover:border-[var(--pf-border-strong)] hover:bg-[var(--pf-bg-subtle)]'"
        @click="emit('select', item)"
      >
        <span
          class="max-w-full truncate text-12.5px font-medium leading-tight"
          :title="roleLabel(item.role, item.roleId)"
          :class="currentDemo === item ? 'text-primary' : 'text-[var(--pf-text-1)]'"
        >
          {{ roleLabel(item.role, item.roleId) }}
        </span>
        <span class="text-11px font-mono text-[var(--pf-text-3)] mt-1">
          {{ item.username }}
        </span>
      </button>
    </div>
  </div>
</template>
