<script setup lang="ts">
import { IconDown, IconRefresh, IconSearch, IconUp } from '@arco-design/web-vue/es/icon'
import type { SelectOptionData } from '@arco-design/web-vue/es/select/interface'

import { t } from '~/i18n'
import type { UserQuery } from '~/server/api/user'

defineOptions({ name: 'UserSearchForm' })

const {
  roleOptions = [],
} = defineProps<{
  roleOptions?: SelectOptionData[]
}>()
const emit = defineEmits<{ 'fetch-data': [query: UserQuery] }>()
const getBaseFormModel = (): UserQuery => ({
  username: '',
  name: '',
  roleId: undefined,
  createTime: [],
  updateTime: [],
})
const formModel = ref(getBaseFormModel())
const expanded = ref(false)
const search = () => emit('fetch-data', formModel.value)
function reset() {
  formModel.value = getBaseFormModel()
  search()
}

search()
</script>

<template>
  <a-form
    :model="formModel"
    layout="vertical"
    class="pf-search-form mb-4 pb-4 border-b border-b-solid border-[var(--pf-border-subtle)]"
    @submit="search"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-x-4 gap-y-3 items-end">
      <a-form-item field="username" :label="t('账号')" class="!mb-0">
        <a-input
          v-model="formModel.username"
          :placeholder="t('请输入用户账号')"
          allow-clear
          @press-enter="search"
        />
      </a-form-item>

      <a-form-item field="name" :label="t('名称')" class="!mb-0">
        <a-input
          v-model="formModel.name"
          :placeholder="t('请输入名称')"
          allow-clear
          @press-enter="search"
        />
      </a-form-item>

      <a-form-item field="roleId" :label="t('角色')" class="!mb-0">
        <a-select
          v-model="formModel.roleId"
          :options="roleOptions"
          :placeholder="t('请选择角色')"
          allow-clear
        />
      </a-form-item>

      <div class="flex flex-wrap items-center gap-2 lg:justify-end lg:gap-1">
        <a-button type="primary" @click="search">
          <template #icon>
            <IconSearch />
          </template>
          {{ t('搜索') }}
        </a-button>
        <a-button @click="reset">
          <template #icon>
            <IconRefresh />
          </template>
          {{ t('重置') }}
        </a-button>
        <a-button type="text" size="small" @click="expanded = !expanded">
          {{ expanded ? t('收起') : t('更多') }}
          <IconUp v-if="expanded" class="ml-0.5" />
          <IconDown v-else class="ml-0.5" />
        </a-button>
      </div>
    </div>

    <div
      v-show="expanded"
      class="mt-3 pt-3 border-t border-t-dashed border-[var(--pf-border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3"
    >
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
