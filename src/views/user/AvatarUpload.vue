<script setup lang="ts">
import { IconEdit, IconEye, IconPlus } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'

defineOptions({ name: 'AvatarUpload' })

const {
  showImagePreview = true,
} = defineProps<{
  showImagePreview?: boolean
}>()
const avatar = defineModel<string>('avatar')

const imagePreviewVisible = ref(false)
const { readAvatar, reading } = useAvatarReader(url => avatar.value = url)
defineExpose({ reading })
</script>

<template>
  <div class="flex items-center gap-4 w-full">
    <a-upload
      accept="image/*"
      :show-file-list="false"
      :auto-upload="false"
      :on-before-upload="readAvatar"
    >
      <template #upload-button>
        <div
          v-if="avatar"
          class="custom-upload-avatar relative w-68px h-68px rounded-full overflow-hidden border border-solid border-[var(--pf-border)] cursor-pointer group"
        >
          <img :src="avatar" :alt="t('已上传图片')" class="w-full h-full object-cover block">
          <div class="absolute inset-0 flex-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <IconEdit class="text-16px" />
          </div>
        </div>
        <div
          v-else
          class="w-68px h-68px rounded-full flex-col-center border border-dashed border-[var(--pf-border-strong)] bg-[var(--pf-bg-subtle)] text-[var(--pf-text-3)] cursor-pointer transition-colors hover:border-primary hover:text-primary"
        >
          <IconPlus class="text-16px" />
          <span class="text-11.5px mt-1">{{ t('上传') }}</span>
        </div>
      </template>
    </a-upload>

    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2">
        <span class="text-13px font-medium text-[var(--pf-text-1)]">
          {{ avatar ? t('点击头像可重新更换') : t('点击上传自定义头像') }}
        </span>
        <a-button
          v-if="showImagePreview && avatar"
          type="text"
          size="mini"
          @click="imagePreviewVisible = true"
        >
          <template #icon>
            <IconEye />
          </template>
          {{ t('预览') }}
        </a-button>
      </div>
      <span class="text-12px text-[var(--pf-text-3)]">
        {{ t('支持常见图片格式，建议 2MB 以内，自动持久化保存在本地。') }}
      </span>
    </div>

    <a-image-preview
      v-if="showImagePreview && avatar"
      v-model:visible="imagePreviewVisible"
      :src="avatar"
    />
  </div>
</template>
