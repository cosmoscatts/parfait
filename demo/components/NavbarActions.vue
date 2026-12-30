<script setup lang="ts">
// 用相对路径引用原组件，避免命中演示别名后循环导入。
import BaseActions from '../../src/layouts/components/navbar-items/NavbarActions.vue'
import Bell from './Bell.vue'

defineOptions({ name: 'DemoNavbarActions' })
</script>

<template>
  <BaseActions>
    <Bell />
  </BaseActions>
</template>
