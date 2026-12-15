<script setup lang="ts">
import { IconLock } from '@arco-design/web-vue/es/icon'
import type { SelectOptionData } from '@arco-design/web-vue/es/select/interface'

import { t } from '~/i18n'
import { ADMIN_ID } from '~/server/demo'
import type { User } from '~/types'

import AvatarUpload from './AvatarUpload.vue'

defineOptions({ name: 'UserModal' })

const {
  user = {},
  type = 'add',
  saving = false,
  roleOptions = [],
} = defineProps<{
  user?: User
  type?: 'add' | 'edit'
  saving?: boolean
  roleOptions?: SelectOptionData[]
}>()

const visible = defineModel<boolean>('visible', { default: false })
const emit = defineEmits<{ 'save-user': [data: User] }>()

const uploaderRef = useTemplateRef('uploaderRef')
const formRef = useTemplateRef('formRef')
const validateTrigger = ref<('change' | 'input' | 'focus' | 'blur')[]>(['change', 'input'])

const formModel = reactive<User & { checkPass?: string }>({})
const isBuiltInAdmin = computed(() => type === 'edit' && formModel.id === ADMIN_ID)

watch(visible, (open) => {
  if (!open) return
  const source = type === 'edit' ? user : {}
  Object.assign(formModel, {
    id: source.id,
    username: source.username ?? '',
    name: source.name ?? '',
    avatar: source.avatar,
    roleId: source.roleId,
    password: '',
    checkPass: '',
  })
  formRef.value?.clearValidate()
})

function checkPassword(value: string, done: (message?: string) => void) {
  done(value === formModel.password ? undefined : t('两次密码输入不一致'))
}

async function handleOk() {
  if (saving || uploaderRef.value?.reading || !formRef.value || await formRef.value.validate()) return
  const { id, username, name, avatar, roleId, password } = formModel
  emit('save-user', { id, username, name, avatar, roleId, password: type === 'add' ? password : undefined })
}
</script>

<template>
  <a-modal
    :visible="visible"
    width="min(540px, calc(100vw - 32px))"
    unmount-on-close
    :mask-closable="false"
    :ok-loading="saving || uploaderRef?.reading"
    :ok-text="type === 'add' ? t('添加') : t('更新')"
    @ok="handleOk"
    @cancel="!saving && (visible = false)"
  >
    <template #title>
      {{ type === 'add' ? t('添加用户') : t('编辑用户') }}
    </template>

    <a-alert v-if="isBuiltInAdmin" type="info" class="mb-4">
      {{ t('内置系统管理员的账号与角色受保护，仅支持修改名称和头像。') }}
    </a-alert>

    <a-form ref="formRef" :model="formModel" layout="vertical">
      <a-form-item field="avatar" :label="t('头像')" hide-asterisk>
        <AvatarUpload ref="uploaderRef" v-model:avatar="formModel.avatar" />
      </a-form-item>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <a-form-item
          field="username"
          :label="t('账号')"
          hide-asterisk
          feedback
          :rules="[
            { required: true, message: t('账号是必须的') },
            { minLength: 5, message: t('账号至少 5 位') },
          ]"
          :validate-trigger="validateTrigger"
        >
          <a-input
            v-model="formModel.username"
            :placeholder="t('请输入账号...')"
            :disabled="isBuiltInAdmin"
            allow-clear
          />
        </a-form-item>

        <a-form-item
          field="name"
          :label="t('名称')"
          hide-asterisk
          feedback
          :rules="[
            { required: true, message: t('名称是必须的') },
          ]"
          :validate-trigger="validateTrigger"
        >
          <a-input
            v-model="formModel.name"
            :placeholder="t('请输入名称...')"
            allow-clear
          />
        </a-form-item>
      </div>

      <div v-if="type === 'add'" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <a-form-item
          field="password"
          :label="t('密码')"
          hide-asterisk
          feedback
          :rules="[{ required: true, minLength: 6, message: t('密码至少 6 位') }]"
          :validate-trigger="validateTrigger"
        >
          <a-input-password
            v-model="formModel.password"
            :placeholder="t('请输入你的密码...')"
            allow-clear
          >
            <template #prefix>
              <IconLock />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item
          field="checkPass"
          :label="t('确认密码')"
          hide-asterisk
          feedback
          :rules="[{ required: true, message: t('请确认密码') }, { validator: checkPassword }]"
          :validate-trigger="validateTrigger"
        >
          <a-input-password
            v-model="formModel.checkPass"
            :placeholder="t('请输入你的密码...')"
            allow-clear
          >
            <template #prefix>
              <IconLock />
            </template>
          </a-input-password>
        </a-form-item>
      </div>

      <a-form-item
        field="roleId"
        :label="t('角色')"
        hide-asterisk
        feedback
        class="!mb-0"
        :rules="[
          { required: true, message: t('角色是必须的') },
        ]"
        :validate-trigger="validateTrigger"
      >
        <a-select
          v-model="formModel.roleId"
          :options="roleOptions"
          :disabled="isBuiltInAdmin"
          :placeholder="t('请选择角色...')"
          allow-clear
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
