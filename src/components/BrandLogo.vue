<script setup lang="ts">
import { APP_META } from '~/config'

defineOptions({ name: 'BrandLogo' })

const {
  size = 28,
  showText = true,
  compact = false,
} = defineProps<{
  size?: number
  showText?: boolean
  compact?: boolean
}>()
</script>

<template>
  <div class="inline-flex items-center select-none" :class="compact ? 'gap-2' : 'gap-2.5'">
    <svg
      :width="size"
      :height="size"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      class="shrink-0"
    >
      <!-- Parfait 分层几何徽标：随主题主色自适应 -->
      <rect
        x="3"
        y="3"
        width="26"
        height="26"
        rx="7.5"
        fill="rgb(var(--primary-6))"
        fill-opacity="0.12"
      />
      <rect
        x="3.5"
        y="3.5"
        width="25"
        height="25"
        rx="7"
        stroke="rgb(var(--primary-6))"
        stroke-opacity="0.22"
      />
      <path
        d="M9.5 11.2C9.5 9.98 10.48 9 11.7 9H18.4C20.94 9 22.8 10.65 22.8 13.05C22.8 15.45 20.94 17.1 18.4 17.1H13.4V22.1C13.4 22.6 13 23 12.5 23H10.4C9.9 23 9.5 22.6 9.5 22.1V11.2ZM13.4 12.35V13.85H17.85C18.7 13.85 19.25 13.52 19.25 13.1C19.25 12.68 18.7 12.35 17.85 12.35H13.4Z"
        fill="rgb(var(--primary-6))"
      />
      <rect
        x="15.8"
        y="19.6"
        width="6.8"
        height="3.2"
        rx="1.6"
        fill="rgb(var(--primary-6))"
        fill-opacity="0.45"
      />
    </svg>
    <span
      v-if="showText"
      class="font-semibold tracking-tight text-[var(--pf-text-1)] leading-none"
      :class="compact ? 'text-16px' : 'text-18px'"
    >
      {{ APP_META.name }}
    </span>
  </div>
</template>
