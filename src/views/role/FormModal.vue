<script setup lang="ts">
import type { TreeNodeData } from '@arco-design/web-vue'

import { t } from '~/i18n'
import type { Role } from '~/types'
import { cloneJson } from '~/utils/object'

defineOptions({ name: 'RoleModal' })

const {
  role = {},
  type = 'add',
  saving = false,
  menuTreeData = [],
} = defineProps<{
  role?: Role
  type?: 'add' | 'edit'
  saving?: boolean
  menuTreeData?: TreeNodeData[]
}>()
const visible = defineModel<boolean>('visible', { default: false })
const emit = defineEmits<{ 'save-role': [data: Role] }>()

const formRef = useTemplateRef('formRef')
const validateTrigger = ref<('change' | 'input' | 'focus' | 'blur')[]>(['change', 'input'])
const formModel = reactive<Role>({})
const isAdminRole = computed(() => type === 'edit' && role.builtIn)

watch(visible, (open) => {
  if (!open) return
  const source = type === 'edit' ? role : {}
  Object.assign(formModel, {
    id: source.id,
    name: source.name ?? '',
    description: source.description ?? '',
    menuIdList: [...(source.menuIdList ?? [])],
  })
  formRef.value?.clearValidate()
})

async function handleOk() {
  if (saving || !formRef.value || await formRef.value.validate()) return
  emit('save-role', cloneJson(formModel))
}

const allCheckedKeys = computed<number[]>(() => {
  const keys: number[] = []
  const dfs = (list: number[], node: TreeNodeData) => {
    if (!node.children?.length && typeof node.key === 'number') list.push(node.key)
    if (node.children?.length) {
      node.children.forEach((child: TreeNodeData) => dfs(list, child))
    }
  }
  menuTreeData.forEach((node: TreeNodeData) => dfs(keys, node))
  return keys
})

const selectedLeafCount = computed(() => {
  return allCheckedKeys.value.filter(key => formModel.menuIdList?.includes(key)).length
})

const isAllChecked = computed(() => {
  return allCheckedKeys.value.length > 0
    && allCheckedKeys.value.every(key => formModel.menuIdList?.includes(key))
})

function toggleChecked() {
  formModel.menuIdList = isAllChecked.value ? [] : [...allCheckedKeys.value]
}
</script>

<template>
  <a-modal
    :visible="visible"
    width="min(540px, calc(100vw - 32px))"
    unmount-on-close
    :mask-closable="false"
    :ok-loading="saving"
    :ok-text="type === 'edit' ? t('更新') : t('添加')"
    @ok="handleOk"
    @cancel="!saving && (visible = false)"
  >
    <template #title>
      {{ type === 'add' ? t('添加角色') : t('编辑角色') }}
    </template>

    <a-alert v-if="isAdminRole" type="info" class="mb-4">
      {{ t('系统管理员角色须保留全部页面权限；修改其他角色权限后，对应已登录会话将自动失效并要求重新登录。') }}
    </a-alert>

    <a-form ref="formRef" :model="formModel" layout="vertical">
      <a-form-item
        field="name"
        :label="t('角色名称')"
        hide-asterisk
        feedback
        :rules="[
          { required: true, message: t('角色名称是必须的') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input
          v-model="formModel.name"
          :placeholder="t('请输入角色名称...')"
          allow-clear
        />
      </a-form-item>

      <a-form-item
        field="description"
        :label="t('角色描述')"
        hide-asterisk
        feedback
        :rules="[
          { required: true, message: t('角色描述是必须的') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-input
          v-model="formModel.description"
          :placeholder="t('请输入角色描述...')"
          allow-clear
        />
      </a-form-item>

      <a-form-item
        field="menuIdList"
        :label="t('角色权限')"
        hide-asterisk
        feedback
        class="!mb-0"
        :rules="[
          { required: true, message: t('角色权限是必须的') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <div class="w-full rounded-8px border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/45 overflow-hidden">
          <div class="flex items-center justify-between px-3 py-2 border-b border-b-solid border-[var(--pf-border-subtle)] bg-[var(--pf-bg-subtle)]/75">
            <span class="pf-tabular text-12px text-[var(--pf-text-3)]">
              {{ t('已选 {count} / {total} 个页面', { count: selectedLeafCount, total: allCheckedKeys.length }) }}
            </span>
            <a-button
              type="text"
              size="mini"
              :disabled="isAdminRole"
              @click="toggleChecked"
            >
              {{ isAllChecked ? t('取消全选') : t('全选') }}
            </a-button>
          </div>
          <div class="px-3 py-2.5 max-h-260px overflow-y-auto">
            <a-tree
              v-if="menuTreeData?.length > 0"
              v-model:checked-keys="formModel.menuIdList"
              checked-strategy="child"
              default-expand-all
              :disabled="isAdminRole"
              :checkable="true"
              :show-line="true"
              :data="menuTreeData"
            />
          </div>
        </div>
      </a-form-item>
    </a-form>
  </a-modal>
</template>
