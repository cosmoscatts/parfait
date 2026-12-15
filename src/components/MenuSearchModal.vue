<script setup lang="ts">
import { IconSearch } from '@arco-design/web-vue/es/icon'

import { labelOf, t } from '~/i18n'
import type { Menu } from '~/types'

defineOptions({ name: 'MenuSearchModal' })

interface SearchEntry {
  key: string
  title: string
  group: string
  path?: string
  action?: () => void
  hint: string
}

const visible = defineModel<boolean>('visible', { default: false })

const router = useRouter()
const authStore = useAuthStore()
const keyword = ref('')
const activeIndex = ref(0)
const inputRef = useTemplateRef('inputRef')

function flattenMenus(menus: Menu[], parentTitle = ''): SearchEntry[] {
  const list: SearchEntry[] = []
  for (const item of menus) {
    if (item.children?.length) {
      list.push(...flattenMenus(item.children, labelOf(item.title)))
    } else if (item.path) {
      list.push({
        key: item.path,
        title: labelOf(item.title),
        group: parentTitle || t('页面导航'),
        path: item.path,
        hint: item.path,
      })
    }
  }
  return list
}

const entries = computed<SearchEntry[]>(() => [
  ...flattenMenus(authStore.menus),
  {
    key: '/profile',
    title: t('个人资料'),
    group: t('账户与偏好'),
    path: '/profile',
    hint: '/profile',
  },
  {
    key: 'toggle-dark',
    title: isDark.value ? t('切换到浅色模式') : t('切换到深色模式'),
    group: t('快捷操作'),
    hint: t('主题'),
    action: () => toggleDark(),
  },
])

const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  if (!query) return entries.value
  return entries.value.filter((item) => {
    return item.title.toLowerCase().includes(query)
      || item.group.toLowerCase().includes(query)
      || item.hint.toLowerCase().includes(query)
  })
})

watch(visible, async (open) => {
  if (!open) return
  keyword.value = ''
  activeIndex.value = 0
  await nextTick()
  inputRef.value?.focus()
})

watch(filtered, () => {
  activeIndex.value = 0
})

function execute(entry?: SearchEntry) {
  if (!entry) return
  visible.value = false
  if (entry.path) router.push(entry.path)
  else entry.action?.()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.target !== inputRef.value || event.isComposing || !filtered.value.length) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % filtered.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + filtered.value.length) % filtered.value.length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    execute(filtered.value[activeIndex.value])
  }
}

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    visible.value = !visible.value
  }
})
</script>

<template>
  <a-modal
    v-model:visible="visible"
    width="min(520px, calc(100vw - 32px))"
    :hide-title="true"
    :footer="false"
    :body-style="{ padding: '0' }"
    align-center
    unmount-on-close
  >
    <div class="bg-[var(--pf-bg-surface)]" @keydown="handleKeydown">
      <div class="flex items-center gap-2.5 px-4 py-3 border-b border-b-solid border-[var(--pf-border)]">
        <IconSearch class="text-[var(--pf-text-3)] text-16px shrink-0" />
        <input
          ref="inputRef"
          v-model="keyword"
          type="text"
          :placeholder="t('搜索已授权页面或快捷操作...')"
          class="w-full bg-transparent border-0 outline-none text-14px text-[var(--pf-text-1)] placeholder:text-[var(--pf-text-4)]"
        >
        <button type="button" :aria-label="t('关闭快捷导航')" class="cursor-pointer text-11px font-mono px-1.5 py-0.5 rounded bg-[var(--pf-bg-subtle)] text-[var(--pf-text-3)] border border-solid border-[var(--pf-border)]" @click="visible = false">
          ESC
        </button>
      </div>

      <div class="max-h-320px overflow-y-auto p-2">
        <div v-if="!filtered.length" class="py-10 text-center text-13px text-[var(--pf-text-3)]">
          {{ t('未找到匹配的菜单或操作') }}
        </div>
        <button
          v-for="(item, idx) in filtered"
          :key="item.key"
          type="button"
          class="w-full flex items-center justify-between px-3 py-2.5 rounded-6px border-0 text-left cursor-pointer transition-colors"
          :class="idx === activeIndex
            ? 'bg-primary_soft text-primary'
            : 'bg-transparent text-[var(--pf-text-1)] hover:bg-[var(--pf-bg-subtle)]'"
          @mouseenter="activeIndex = idx"
          @click="execute(item)"
        >
          <div class="min-w-0">
            <div class="text-14px font-medium truncate">
              {{ item.title }}
            </div>
            <div class="text-12px text-[var(--pf-text-3)] mt-0.5">
              {{ item.group }}
            </div>
          </div>
          <span class="text-12px font-mono text-[var(--pf-text-4)] ml-3 shrink-0">
            {{ item.hint }}
          </span>
        </button>
      </div>

      <div class="flex items-center justify-between px-4 py-2 text-12px text-[var(--pf-text-3)] border-t border-t-solid border-[var(--pf-border-subtle)] bg-[var(--pf-bg-subtle)]/60">
        <span>{{ t('↑↓ 选择 · Enter 确认') }}</span>
        <span>{{ t('仅显示当前角色可访问页面') }}</span>
      </div>
    </div>
  </a-modal>
</template>
