<script setup lang="ts">
import { t } from '~/i18n'

defineOptions({ name: 'Error404Page' })

const router = useRouter()
</script>

<template>
  <ExceptionState
    code="404"
    :title="t('您要找的页面不存在')"
    :description="t('请检查访问地址是否正确，或返回上一页继续浏览工作台。')"
    @back="router.back()"
    @home="router.push('/')"
  />
</template>
