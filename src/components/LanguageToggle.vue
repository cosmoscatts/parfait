<script setup lang="ts">
import { isEnglish, language } from '~/i18n'

defineOptions({ name: 'LanguageToggle' })
</script>

<template>
  <button
    type="button"
    class="icon-btn h-32px w-34px shrink-0 whitespace-nowrap px-1 bg-transparent border-0 text-12px font-semibold"
    :lang="isEnglish ? 'zh-CN' : 'en-US'"
    :aria-label="isEnglish ? '切换到中文' : 'Switch to English'"
    @click="language = isEnglish ? 'zh-CN' : 'en-US'"
  >
    {{ isEnglish ? '中文' : 'EN' }}
  </button>
</template>
