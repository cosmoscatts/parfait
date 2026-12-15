<script setup lang="ts">
defineOptions({ name: 'AppPreloader' })
</script>

<template>
  <div class="fixed inset-0 z-10000 flex-col-center bg-[var(--pf-bg-canvas)]">
    <BrandLogo :size="36" />
    <div class="mt-5 w-140px h-3px rounded-full overflow-hidden bg-[var(--pf-border)]">
      <div class="preload-bar h-full rounded-full bg-primary" />
    </div>
  </div>
</template>

<style scoped>
.preload-bar {
  width: 45%;
  animation: pf-slide 1.1s ease-in-out infinite;
}

@keyframes pf-slide {
  0% {
    transform: translateX(-100%);
  }

  100% {
    transform: translateX(260%);
  }
}
</style>
