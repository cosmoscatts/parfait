<script setup lang="ts">
import { t } from '~/i18n'

defineOptions({ name: 'Error500Page' })

const router = useRouter()
</script>

<template>
  <ExceptionState
    code="500"
    :title="t('服务器开小差了...')"
    :description="t('页面加载遇到临时异常，您可以稍后重试或返回首页。')"
    :show-retry="true"
    @retry="router.back()"
    @back="router.push('/')"
    @home="router.push('/')"
  />
</template>
