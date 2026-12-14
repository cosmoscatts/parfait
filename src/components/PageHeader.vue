<script setup lang="ts">
import type { RouteLocationMatched } from 'vue-router'

import { labelOf, t } from '~/i18n'

defineOptions({ name: 'PageHeader' })

interface CrumbItem {
  title: string
  path: string
}

const route = useRoute()
const router = useRouter()
const crumbs = ref<CrumbItem[]>([])

function getBreadCrumbs() {
  const matched = route.matched.filter((item: RouteLocationMatched) => item.meta && item.meta.title)
  if (!matched.length) return
  crumbs.value = matched.map(item => ({
    title: item.meta.title as string,
    path: item.path,
  }))
}

getBreadCrumbs()
watch(
  () => route.path,
  (path) => {
    if (!path.startsWith('/redirect/')) getBreadCrumbs()
  },
)

function navigate(item: CrumbItem, index: number) {
  if (index === crumbs.value.length - 1 || item.path === route.path) return
  router.push(item.path)
}
</script>

<template>
  <nav :aria-label="t('面包屑导航')" class="flex-y-center min-w-0">
    <a-breadcrumb class="pf-breadcrumb">
      <a-breadcrumb-item
        v-for="(item, index) in crumbs"
        :key="item.path + item.title"
      >
        <span
          class="text-13px transition-colors"
          :class="index === crumbs.length - 1
            ? 'font-medium text-[var(--pf-text-1)]'
            : 'text-[var(--pf-text-3)] cursor-pointer hover:text-[var(--pf-text-1)]'"
          @click="navigate(item, index)"
        >
          {{ labelOf(item.title) }}
        </span>
      </a-breadcrumb-item>
    </a-breadcrumb>
  </nav>
</template>

<style scoped>
.pf-breadcrumb :deep(.arco-breadcrumb-item-separator) {
  color: var(--pf-text-4);
}
</style>
