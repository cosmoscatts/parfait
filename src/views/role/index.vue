<script setup lang="ts">
import type { TreeNodeData } from '@arco-design/web-vue'
import { IconFolder, IconLineHeight, IconPlus, IconRefresh, IconSubscribe } from '@arco-design/web-vue/es/icon'

import { labelOf, t } from '~/i18n'
import { MenuApi } from '~/server/api/menu'
import { RoleApi, roleLabel, type RoleQuery } from '~/server/api/role'
import { formatDate } from '~/shared/date'
import type { Menu, Role } from '~/types'
import { showRequestError } from '~/utils/request'

import { columns as baseColumns } from './columns'

import FormModal from './FormModal.vue'
import SearchForm from './SearchForm.vue'

defineOptions({ name: 'RolePage' })

type TableDensity = 'mini' | 'small' | 'medium' | 'large'

const { records, pagination, loading, search, loadPage, changePageSize, formatRowIndex } = usePagedList<Role, RoleQuery>(RoleApi.fetchRoleList)
const getBaseFormModel = (): RoleQuery => ({
  name: '',
  createTime: [],
  updateTime: [],
})
const query = ref(getBaseFormModel())
function resetQuery() {
  query.value = getBaseFormModel()
  search(query.value)
}
search(query.value)

const { saving, modalVisible, submit } = useRecordEditor()
const modalType = ref<'add' | 'edit'>('add')
const selectedRole = ref<Role>({})
const columns = computed(() => baseColumns.map(column => ({ ...column, title: labelOf(column.title) })))
const density = ref<TableDensity>('medium')

const densityOptions: { label: string; value: TableDensity }[] = [
  { label: '紧凑', value: 'small' },
  { label: '默认', value: 'medium' },
  { label: '宽松', value: 'large' },
]

const menus = shallowRef<Menu[]>([])
const menuTreeData = computed(() => menus.value.map(toTreeNode))
function toTreeNode(menu: Menu): TreeNodeData {
  return {
    key: menu.id,
    title: labelOf(menu.title),
    icon: () => h(menu.children ? IconFolder : IconSubscribe),
    children: menu.children?.map(toTreeNode),
  }
}

const loadingMenus = ref(false)

async function showModal(type: 'add' | 'edit', record: Role = {}) {
  if (loadingMenus.value) return
  loadingMenus.value = true
  try {
    const result = await MenuApi.fetchMenuList()
    if (!result.data) {
      Message.error(result.message || t('查询失败'))
      return
    }
    menus.value = result.data
    modalType.value = type
    selectedRole.value = record
    modalVisible.value = true
  } catch (error) {
    showRequestError(error, t('查询失败'))
  } finally {
    loadingMenus.value = false
  }
}

async function saveRole(data: Role) {
  const adding = modalType.value === 'add'
  const save = adding ? RoleApi.addRole : RoleApi.updateRole
  if (await submit(() => save(data), t('保存成功'))) {
    await loadPage(adding ? 1 : pagination.current)
  }
}

function deleteRole({ id, name }: Role) {
  Modal.info({
    title: t('删除确认'),
    content: t('确定要删除角色「{name}」吗？', { name: name ?? '' }),
    hideCancel: false,
    onOk: async () => {
      if (await submit(() => RoleApi.deleteRole({ id }), t('删除成功'))) {
        await loadPage(pagination.current)
      }
    },
  })
}
</script>

<template>
  <div class="max-w-1440px mx-auto">
    <a-card :bordered="true">
      <template #title>
        <div class="flex items-center gap-2.5">
          <span class="text-15px font-semibold text-[var(--pf-text-1)]">{{ t('查询角色') }}</span>
          <span class="pf-tabular text-12px px-2 py-0.5 rounded-full bg-[var(--pf-bg-subtle)] text-[var(--pf-text-3)]">
            {{ t('{count} 条', { count: pagination.total }) }}
          </span>
        </div>
      </template>

      <template #extra>
        <div class="flex items-center gap-2">
          <a-tooltip :content="t('刷新列表')">
            <a-button size="small" :aria-label="t('刷新列表')" @click="loadPage(pagination.current)">
              <template #icon>
                <IconRefresh />
              </template>
            </a-button>
          </a-tooltip>
          <a-dropdown @select="(val) => density = val as TableDensity">
            <a-tooltip :content="t('表格密度')">
              <a-button size="small" :aria-label="t('表格密度')">
                <template #icon>
                  <IconLineHeight />
                </template>
              </a-button>
            </a-tooltip>
            <template #content>
              <a-doption
                v-for="item in densityOptions"
                :key="item.value"
                :value="item.value"
                :class="{ 'text-primary font-medium': density === item.value }"
              >
                {{ labelOf(item.label) }}
              </a-doption>
            </template>
          </a-dropdown>
          <a-button type="primary" size="small" @click="showModal('add')">
            <template #icon>
              <IconPlus />
            </template>
            {{ t('添加') }}
          </a-button>
        </div>
      </template>

      <SearchForm v-model="query" @search="search(query)" @reset="resetQuery" />

      <a-table
        row-key="id"
        :size="density"
        :loading="loading"
        :columns="columns"
        :scroll="{ minWidth: 1000 }"
        :data="records"
        :bordered="false"
        :pagination="pagination.total > 10 ? { ...pagination, showTotal: true, showPageSize: true } : false"
        @page-change="loadPage"
        @page-size-change="changePageSize"
      >
        <template #id="{ rowIndex }">
          <span class="pf-tabular text-[var(--pf-text-3)]">{{ formatRowIndex(rowIndex) }}</span>
        </template>
        <template #name="{ record }">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="font-medium text-[var(--pf-text-1)] truncate">{{ roleLabel(record.name, record.id) || t('无') }}</span>
            <a-tag v-if="record.builtIn" size="small" color="arcoblue" class="shrink-0">
              {{ t('内置') }}
            </a-tag>
            <a-tag v-else-if="record.current" size="small" color="green" class="shrink-0">
              {{ t('当前') }}
            </a-tag>
          </div>
        </template>
        <template #description="{ record }">
          <span class="text-[var(--pf-text-2)]">{{ roleLabel(record.description, record.id) || '-' }}</span>
        </template>
        <template #menuIdList="{ record }">
          <span class="pf-tabular text-12.5px px-2 py-0.5 rounded bg-[var(--pf-bg-subtle)] text-[var(--pf-text-2)]">
            {{ t('{count} 项页面', { count: record.menuIdList?.length ?? 0 }) }}
          </span>
        </template>
        <template #createTime="{ record }">
          <span class="pf-tabular text-12.5px text-[var(--pf-text-3)] whitespace-nowrap">
            {{ formatDate(record.createTime) }}
          </span>
        </template>
        <template #updateTime="{ record }">
          <span class="pf-tabular text-12.5px text-[var(--pf-text-3)] whitespace-nowrap">
            {{ formatDate(record.updateTime) }}
          </span>
        </template>
        <template #action="{ record }">
          <div class="inline-flex items-center justify-end gap-1 whitespace-nowrap">
            <a-button
              type="text"
              size="mini"
              :disabled="record.editable === false"
              class="!px-1"
              @click="showModal('edit', record)"
            >
              {{ t('编辑') }}
            </a-button>
            <span class="w-1px h-12px bg-[var(--pf-border)]" />
            <a-button
              type="text"
              status="danger"
              :disabled="record.builtIn || record.current || record.editable === false"
              size="mini"
              class="!px-1"
              @click="deleteRole(record)"
            >
              {{ t('删除') }}
            </a-button>
          </div>
        </template>
      </a-table>
    </a-card>

    <FormModal
      v-model:visible="modalVisible"
      :saving="saving"
      :type="modalType"
      :role="selectedRole"
      :menu-tree-data="menuTreeData"
      @save-role="saveRole"
    />
  </div>
</template>
