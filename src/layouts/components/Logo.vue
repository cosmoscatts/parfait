<script setup lang="ts">
import { APP_LAYOUT_PARAMS } from '~/config'
import { findFirstRouteInPermission } from '~/utils/permission'

defineOptions({ name: 'LayoutLogo' })

const uiStore = useUiStore()
const router = useRouter()
const collapsed = computed(() => uiStore.collaspeSide.get())
const isHorizontal = computed(() => uiStore.settings.layout === 'horizontal')
const showText = computed(() => isPC.value && (isHorizontal.value || !collapsed.value))
</script>

<template>
  <div
    v-if="uiStore.settings.showLogo"
    class="flex items-center shrink-0 cursor-pointer transition-all duration-200"
    :class="showText ? 'px-4 justify-start' : 'justify-center'"
    :style="{ height: `${APP_LAYOUT_PARAMS.navHeight}px` }"
    @click="router.push(findFirstRouteInPermission(false))"
  >
    <BrandLogo :size="28" :show-text="showText" />
  </div>
</template>
