<script setup lang="ts">
import { t } from '~/i18n'

defineOptions({ name: 'Error403Page' })

const router = useRouter()
</script>

<template>
  <ExceptionState
    code="403"
    :title="t('您没有权限')"
    :description="t('当前登录角色未被授予该页面的访问权限，如需操作请联系系统管理员调整角色配置。')"
    @back="router.back()"
    @home="router.push('/')"
  />
</template>
