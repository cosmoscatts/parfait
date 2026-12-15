<script setup lang="ts">
import { t } from '~/i18n'

defineOptions({ name: 'ExceptionState' })

const {
  code,
  title,
  description,
  showRetry = false,
} = defineProps<{
  code: '403' | '404' | '500'
  title: string
  description: string
  showRetry?: boolean
}>()

const emit = defineEmits<{
  back: []
  home: []
  retry: []
}>()
</script>

<template>
  <div class="hw-screen flex-center bg-[var(--pf-bg-canvas)] px-6">
    <div class="w-full max-w-440px text-center">
      <!-- 轻量原创几何线条插画 -->
      <div class="mx-auto mb-6 flex-center">
        <svg
          width="144"
          height="108"
          viewBox="0 0 144 108"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="16"
            y="14"
            width="112"
            height="80"
            rx="10"
            fill="var(--pf-bg-surface)"
            stroke="var(--pf-border-strong)"
            stroke-width="1.5"
          />
          <line
            x1="16"
            y1="32"
            x2="128"
            y2="32"
            stroke="var(--pf-border)"
            stroke-width="1.5"
          />
          <circle cx="28" cy="23" r="2.5" fill="var(--pf-text-4)" />
          <circle cx="37" cy="23" r="2.5" fill="var(--pf-text-4)" />
          <circle cx="46" cy="23" r="2.5" fill="var(--pf-text-4)" />
          <template v-if="code === '403'">
            <rect
              x="57"
              y="54"
              width="30"
              height="24"
              rx="4"
              fill="rgb(var(--primary-6))"
              fill-opacity="0.12"
              stroke="rgb(var(--primary-6))"
              stroke-width="1.75"
            />
            <path
              d="M64 54V48C64 43.58 67.58 40 72 40C76.42 40 80 43.58 80 48V54"
              stroke="rgb(var(--primary-6))"
              stroke-width="1.75"
              stroke-linecap="round"
            />
            <circle cx="72" cy="65" r="2.5" fill="rgb(var(--primary-6))" />
          </template>
          <template v-else-if="code === '404'">
            <circle
              cx="68"
              cy="59"
              r="14"
              fill="rgb(var(--primary-6))"
              fill-opacity="0.1"
              stroke="rgb(var(--primary-6))"
              stroke-width="1.75"
            />
            <line
              x1="78.5"
              y1="69.5"
              x2="88"
              y2="79"
              stroke="rgb(var(--primary-6))"
              stroke-width="2"
              stroke-linecap="round"
            />
            <line
              x1="63"
              y1="59"
              x2="73"
              y2="59"
              stroke="rgb(var(--primary-6))"
              stroke-width="1.75"
              stroke-linecap="round"
            />
          </template>
          <template v-else>
            <path
              d="M72 44L89 74H55L72 44Z"
              fill="rgb(var(--danger-6))"
              fill-opacity="0.12"
              stroke="rgb(var(--danger-6))"
              stroke-width="1.75"
              stroke-linejoin="round"
            />
            <line
              x1="72"
              y1="55"
              x2="72"
              y2="64"
              stroke="rgb(var(--danger-6))"
              stroke-width="1.75"
              stroke-linecap="round"
            />
            <circle cx="72" cy="69" r="1.4" fill="rgb(var(--danger-6))" />
          </template>
        </svg>
      </div>

      <div class="pf-tabular text-13px font-mono font-medium tracking-widest text-primary mb-2">
        ERROR {{ code }}
      </div>
      <h1 class="text-24px font-semibold text-[var(--pf-text-1)] m-0 mb-2">
        {{ title }}
      </h1>
      <p class="text-14px text-[var(--pf-text-3)] leading-relaxed m-0 mb-7">
        {{ description }}
      </p>

      <div class="flex-center gap-3">
        <a-button v-if="showRetry" @click="emit('retry')">
          {{ t('重试') }}
        </a-button>
        <a-button v-else @click="emit('home')">
          {{ t('返回首页') }}
        </a-button>
        <a-button type="primary" @click="emit('back')">
          {{ t('返回') }}
        </a-button>
      </div>
    </div>
  </div>
</template>
