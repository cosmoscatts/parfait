<script setup lang="ts">
import { APP_META } from '~/config'

defineOptions({ name: 'LoginLayout' })
defineSlots<{
  default(): unknown
  badge?(): unknown
  intro?(): unknown
  status?(): unknown
  footer?(): unknown
}>()
</script>

<template>
  <div class="h-screen w-screen overflow-y-auto bg-[var(--pf-bg-surface)] grid grid-cols-1 lg:grid-cols-[1.06fr_1fr]">
    <section class="hidden lg:flex flex-col justify-between min-h-screen px-10 py-8 xl:px-14 xl:py-10 pf-stage relative overflow-hidden select-none">
      <div class="relative z-1 flex items-center justify-between">
        <div class="inline-flex items-center gap-2.5">
          <BrandLogo :size="28" :show-text="false" />
          <span class="text-17px font-semibold tracking-tight text-white">
            {{ APP_META.name }}
          </span>
        </div>
        <slot name="badge" />
      </div>

      <div class="relative z-1 max-w-476px my-auto py-5">
        <slot name="intro">
          <h1 class="text-28px xl:text-32px font-semibold tracking-tight text-white leading-tight m-0">
            {{ APP_META.name }}
          </h1>
          <p class="mt-2.5 text-13.5px text-white/62 leading-relaxed m-0">
            {{ APP_META.description }}
          </p>
        </slot>
      </div>

      <div class="relative z-1 flex items-center justify-between text-12px text-white/65">
        <span>{{ APP_META.copyRight }}</span>
        <a
          v-if="APP_META.github"
          :href="APP_META.github"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-white/55 no-underline hover:text-white transition-colors"
        >
          <span class="i-ri-github-line text-15px" />
          <span>{{ APP_META.github.replace('https://github.com/', '') }}</span>
        </a>
      </div>
    </section>

    <section class="relative flex flex-col justify-between min-h-screen px-6 py-5 sm:px-10 lg:px-12 bg-[var(--pf-bg-surface)]">
      <div class="flex items-center justify-between shrink-0">
        <div class="lg:hidden">
          <BrandLogo :size="26" />
        </div>
        <slot name="status" />
        <div class="flex items-center gap-1 ml-auto">
          <LanguageToggle />
          <DarkToggle />
        </div>
      </div>

      <div class="w-full max-w-396px mx-auto my-auto py-4">
        <slot />
      </div>

      <div class="flex items-center justify-between text-12px text-[var(--pf-text-4)] shrink-0">
        <span class="lg:hidden">{{ APP_META.copyRight }}</span>
        <slot name="footer" />
        <a
          v-if="APP_META.github"
          :href="APP_META.github"
          target="_blank"
          rel="noopener noreferrer"
          class="lg:hidden text-[var(--pf-text-3)] no-underline hover:text-primary"
        >GitHub ↗</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pf-stage {
  background-color: #0e1218;
  background-image:
    radial-gradient(
      640px 420px at 14% 12%,
      color-mix(in srgb, rgb(var(--primary-6)) 18%, transparent),
      transparent 68%
    ),
    linear-gradient(rgb(255 255 255 / 3%) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 3%) 1px, transparent 1px);
  background-size:
    100% 100%,
    32px 32px,
    32px 32px;
  border-right: 1px solid rgb(255 255 255 / 8%);
}
</style>
