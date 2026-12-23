<script setup lang="ts">
import { APP_MENU } from '~/config'
import { labelOf } from '~/i18n'
import type { Menu } from '~/types'

defineOptions({ name: 'MenuItems' })

const { menus } = defineProps<{ menus: Menu[] }>()
const { iconMap } = APP_MENU
</script>

<template>
  <template v-for="item in menus" :key="item.id">
    <a-sub-menu v-if="item.children?.length" :key="String(item.id)">
      <template v-if="item.icon && iconMap[item.icon]" #icon>
        <component :is="iconMap[item.icon]" />
      </template>
      <template #title>
        {{ labelOf(item.title) }}
      </template>
      <MenuItems :menus="item.children" />
    </a-sub-menu>
    <RouterLink v-else-if="item.path" :to="item.path" class="no-underline">
      <a-menu-item :key="String(item.id)">
        <template v-if="item.icon && iconMap[item.icon]" #icon>
          <component :is="iconMap[item.icon]" />
        </template>
        {{ labelOf(item.title) }}
      </a-menu-item>
    </RouterLink>
  </template>
</template>
