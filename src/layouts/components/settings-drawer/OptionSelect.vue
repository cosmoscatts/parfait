<script setup lang="ts">
defineOptions({ name: 'OptionSelect' })

defineProps<{
  name?: string
  options: {
    label: string
    value: string
  }[]
  disabled?: boolean
}>()
const modelValue = defineModel<string>({ required: true })
</script>

<template>
  <div class="flex items-center justify-between py-2.5 gap-3">
    <span
      class="text-13px transition-colors"
      :class="disabled ? 'text-[var(--pf-text-4)]' : 'text-[var(--pf-text-1)]'"
    >
      {{ name }}
    </span>
    <a-select
      v-model="modelValue"
      size="small"
      class="!w-124px shrink-0"
      :placeholder="name"
      :options="options"
      :disabled="disabled"
    />
  </div>
</template>
