<script setup lang="ts">
import { IconCamera, IconEye } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import { ProfileApi } from '~/server/api/profile'
import { avatarUrl } from '~/utils/avatar'
import { menuPaths } from '~/utils/permission'

defineOptions({ name: 'UserPanel' })

const { profile } = defineProps<{ profile?: { name: string; createTime?: string; updateTime?: string } }>()
const emit = defineEmits<{ saved: [] }>()
const authStore = useAuthStore()
const avatar = computed(() => avatarUrl(authStore.user))
const { submit } = useRecordEditor()
const { readAvatar } = useAvatarReader(async (url) => {
  if (await submit(() => ProfileApi.updateProfile({ avatar: url }), t('上传成功'))) emit('saved')
})

const imagePreviewVisible = ref(false)
const menuCount = computed(() => menuPaths(authStore.menus).length)

const metaRows = computed(() => [
  { label: t('登录账号'), value: authStore.user?.account || '-', mono: true },
  { label: t('所属角色'), value: authStore.user?.subtitle || t('未分配'), mono: false },
  { label: t('授权页面'), value: String(menuCount.value), mono: false },
  { label: t('创建时间'), value: profile?.createTime ? formatDate(profile.createTime) : '-', mono: true },
  { label: t('最近更新'), value: profile?.updateTime ? formatDate(profile.updateTime) : '-', mono: true },
])
</script>

<template>
  <aside class="pf-surface p-5 sm:p-6">
    <div class="flex flex-col items-center text-center">
      <a-upload
        :auto-upload="false"
        list-type="picture-card"
        accept="image/*"
        :show-file-list="false"
        :image-preview="true"
        :on-before-upload="readAvatar"
        class="pf-avatar-upload"
      >
        <template #upload-button>
          <a-avatar :size="92" class="info-avatar ring-2 ring-[var(--pf-border)]" trigger-type="mask">
            <template #trigger-icon>
              <IconCamera class="text-22px" />
            </template>
            <img v-if="avatar" :alt="authStore.user?.displayName || t('用户')" :src="avatar">
          </a-avatar>
        </template>
      </a-upload>

      <h2 class="mt-3.5 text-17px font-semibold text-[var(--pf-text-1)] m-0">
        {{ authStore.user?.displayName || authStore.user?.account }}
      </h2>
      <div class="mt-1 flex items-center gap-2">
        <span v-if="authStore.user?.account" class="text-12.5px font-mono text-[var(--pf-text-3)]">
          @{{ authStore.user?.account }}
        </span>
        <a-tag size="small" color="arcoblue">
          {{ authStore.user?.subtitle || t('成员') }}
        </a-tag>
      </div>

      <div v-if="avatar" class="mt-2.5">
        <a-button type="text" size="mini" @click="imagePreviewVisible = true">
          <template #icon>
            <IconEye />
          </template>
          {{ t('预览头像') }}
        </a-button>
        <a-image-preview
          v-model:visible="imagePreviewVisible"
          :src="avatar"
        />
      </div>
    </div>

    <div class="mt-5 pt-5 border-t border-t-solid border-[var(--pf-border-subtle)] flex flex-col gap-3">
      <div
        v-for="row in metaRows"
        :key="row.label"
        class="flex items-center justify-between gap-3 text-13px"
      >
        <span class="text-[var(--pf-text-3)] shrink-0">{{ row.label }}</span>
        <span
          class="text-[var(--pf-text-1)] text-right truncate"
          :class="{ 'font-mono pf-tabular text-12.5px': row.mono }"
        >
          {{ row.value }}
        </span>
      </div>
    </div>
  </aside>
</template>
