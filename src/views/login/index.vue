<script setup lang="ts">
import LoginForm from './LoginForm.vue'
import LoginLayout from './LoginLayout.vue'

defineOptions({ name: 'LoginPage' })
</script>

<template>
  <LoginLayout>
    <LoginForm />
  </LoginLayout>
</template>
