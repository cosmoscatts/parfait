<script setup lang="ts">
defineOptions({ name: 'OptionSwitch' })

defineProps<{
  name?: string
  disabled?: boolean
}>()
const modelValue = defineModel<boolean>({ required: true })
</script>

<template>
  <div class="flex items-center justify-between py-2.5 gap-3">
    <span
      class="text-13px transition-colors"
      :class="disabled ? 'text-[var(--pf-text-4)]' : 'text-[var(--pf-text-1)]'"
    >
      {{ name }}
    </span>
    <a-switch
      v-model="modelValue"
      size="small"
      :disabled="disabled"
    />
  </div>
</template>
