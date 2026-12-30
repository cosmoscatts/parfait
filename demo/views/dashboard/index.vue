<script setup lang="ts">
import Workspace from './Workspace.vue'
import Welcome from '~/views/dashboard/Welcome.vue'

defineOptions({ name: 'Dashboard' })
</script>

<template>
  <div class="flex flex-col gap-4 max-w-1440px mx-auto">
    <Welcome />
    <Workspace />
  </div>
</template>
