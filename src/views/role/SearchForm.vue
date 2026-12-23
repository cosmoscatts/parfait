<script setup lang="ts">
import { IconRefresh, IconSearch } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import type { RoleQuery } from '~/server/api/role'

defineOptions({ name: 'RoleSearchForm' })

const formModel = defineModel<RoleQuery>({ required: true })
const emit = defineEmits<{ search: []; reset: [] }>()
</script>

<template>
  <a-form
    :model="formModel"
    layout="vertical"
    class="pf-search-form mb-4 pb-4 border-b border-b-solid border-[var(--pf-border-subtle)]"
    @submit="emit('search')"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3 items-end">
      <a-form-item field="name" :label="t('名称')" class="!mb-0">
        <a-input
          v-model="formModel.name"
          :placeholder="t('请输入名称')"
          allow-clear
        />
      </a-form-item>

      <a-form-item field="createTime" :label="t('创建时间')" class="!mb-0">
        <a-range-picker
          v-model="formModel.createTime"
          value-format="YYYY-MM-DD"
          class="w-full"
        />
      </a-form-item>

      <a-form-item field="updateTime" :label="t('更新时间')" class="!mb-0">
        <a-range-picker
          v-model="formModel.updateTime"
          value-format="YYYY-MM-DD"
          class="w-full"
        />
      </a-form-item>

      <div class="flex items-center gap-2 lg:justify-end">
        <a-button type="primary" html-type="submit">
          <template #icon>
            <IconSearch />
          </template>
          {{ t('搜索') }}
        </a-button>
        <a-button @click="emit('reset')">
          <template #icon>
            <IconRefresh />
          </template>
          {{ t('重置') }}
        </a-button>
      </div>
    </div>
  </a-form>
</template>

<style scoped>
.pf-search-form :deep(.arco-form-item-label-col) {
  margin-bottom: 4px;
}

.pf-search-form :deep(.arco-form-item-label) {
  font-size: 12.5px;
  color: var(--pf-text-2);
}
</style>
