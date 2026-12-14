<script setup lang="ts">
defineOptions({ name: 'RedirectPage' })

const router = useRouter()
const { params: { path }, query } = useRoute()
router.replace({ path: `/${path}`, query })
</script>

<template>
  <div />
</template>
