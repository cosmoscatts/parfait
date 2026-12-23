<script setup lang="ts">
import { IconLineHeight, IconPlus, IconRefresh } from '@arco-design/web-vue/es/icon'
import type { SelectOptionData } from '@arco-design/web-vue/es/select/interface'

import { labelOf, t } from '~/i18n'
import { roleLabel, UserApi, userLabel, type UserQuery } from '~/server/api/user'
import { formatDate } from '~/shared/date'
import type { User, UserForm } from '~/types'
import { avatarUrl } from '~/utils/avatar'
import { showRequestError } from '~/utils/request'

import { columns as baseColumns } from './columns'

import FormModal from './FormModal.vue'
import SearchForm from './SearchForm.vue'

defineOptions({ name: 'UserPage' })

type TableDensity = 'mini' | 'small' | 'medium' | 'large'

const { records, pagination, loading, search, loadPage, changePageSize, formatRowIndex } = usePagedList<User, UserQuery>(UserApi.fetchUserList)
const getBaseFormModel = (): UserQuery => ({
  username: '',
  name: '',
  roleId: undefined,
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
const selectedUser = ref<User>({})
const columns = computed(() => baseColumns.map(column => ({ ...column, title: labelOf(column.title) })))
const density = ref<TableDensity>('medium')

const densityOptions: { label: string; value: TableDensity }[] = [
  { label: '紧凑', value: 'small' },
  { label: '默认', value: 'medium' },
  { label: '宽松', value: 'large' },
]

const rawRoles = ref<SelectOptionData[]>([])
const roleOptions = computed(() => rawRoles.value.map(item => ({ ...item, label: roleLabel(item.label, Number(item.value)) })))
const filterOptions = computed(() => roleOptions.value.map(({ label, value }) => ({ label, value })))
UserApi.fetchRoleOptions()
  .then(options => rawRoles.value = options)
  .catch(error => showRequestError(error, t('角色列表加载失败')))

function roleTagColor(roleId?: number) {
  if (roleId === 1) return 'arcoblue'
  if (roleId === 2) return 'green'
  if (roleId === 3) return 'gray'
  return 'purple'
}

function showModal(type: 'add' | 'edit', record: User = {}) {
  modalType.value = type
  selectedUser.value = record
  modalVisible.value = true
}

async function saveUser(data: UserForm) {
  const adding = modalType.value === 'add'
  const save = adding ? UserApi.addUser : UserApi.updateUser
  if (await submit(() => save(data), t('保存成功'))) {
    await loadPage(adding ? 1 : pagination.current)
  }
}

function deleteUser({ id, name }: User) {
  Modal.info({
    title: t('删除确认'),
    content: t('确定要删除用户「{name}」吗？', { name: name ?? '' }),
    hideCancel: false,
    onOk: async () => {
      if (await submit(() => UserApi.deleteUser({ id }), t('删除成功'))) {
        await loadPage(pagination.current)
      }
    },
  })
}
</script>

<template>
  <div class="max-w-1440px mx-auto">
    <a-card :bordered="true" class="pf-data-card">
      <template #title>
        <div class="flex items-center gap-2.5">
          <span class="text-15px font-semibold text-[var(--pf-text-1)]">{{ t('查询用户') }}</span>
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

      <SearchForm v-model="query" :role-options="filterOptions" @search="search(query)" @reset="resetQuery" />

      <a-table
        row-key="id"
        :size="density"
        :loading="loading"
        :columns="columns"
        :scroll="{ minWidth: 1000 }"
        :pagination="pagination.total > 10 ? { ...pagination, showTotal: true, showPageSize: true } : false"
        :data="records"
        :bordered="false"
        @page-change="loadPage"
        @page-size-change="changePageSize"
      >
        <template #id="{ rowIndex }">
          <span class="pf-tabular text-[var(--pf-text-3)]">{{ formatRowIndex(rowIndex) }}</span>
        </template>
        <template #username="{ record }">
          <div class="flex items-center gap-2.5 min-w-0">
            <a-avatar :size="26" class="shrink-0 ring-1 ring-[var(--pf-border)]">
              <img :alt="record.username" :src="avatarUrl(record)">
            </a-avatar>
            <span class="font-mono text-13px text-[var(--pf-text-1)] truncate">{{ record.username }}</span>
            <a-tag v-if="record.builtIn" size="small" color="arcoblue" class="shrink-0">
              {{ t('内置') }}
            </a-tag>
          </div>
        </template>
        <template #name="{ record }">
          <span class="font-medium text-[var(--pf-text-1)]">{{ userLabel(record.name, record.id) }}</span>
        </template>
        <template #roleId="{ record }">
          <a-tag size="small" :color="roleTagColor(record.roleId)">
            {{ roleLabel(record?.role?.name, record.roleId) || t('无') }}
          </a-tag>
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
            <a-button type="text" size="mini" class="!px-1" @click="showModal('edit', record)">
              {{ t('编辑') }}
            </a-button>
            <span class="w-1px h-12px bg-[var(--pf-border)]" />
            <a-button
              type="text"
              status="danger"
              size="mini"
              class="!px-1"
              @click="deleteUser(record)"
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
      :role-options="roleOptions"
      :user="selectedUser"
      @save-user="saveUser"
    />
  </div>
</template>
