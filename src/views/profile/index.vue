<script setup lang="ts">
import { IconInfoCircle, IconLock } from '@arco-design/web-vue/es/icon'

import { t } from '~/i18n'
import { ProfileApi } from '~/server/api/profile'
import { showRequestError } from '~/utils/request'

import BasicInformation from './BasicInformation.vue'
import SecuritySettings from './SecuritySettings.vue'
import UserPanel from './UserPanel.vue'

defineOptions({ name: 'ProfilePage' })

const auth = useAuthStore()
const router = useRouter()
const profile = shallowRef<Awaited<ReturnType<typeof ProfileApi.fetchProfile>>>()
watch(() => auth.user, async (user, _, onCleanup) => {
  if (!user) return
  let stale = false
  onCleanup(() => stale = true)
  try {
    const result = await ProfileApi.fetchProfile()
    if (!stale) profile.value = result
  } catch (error) {
    if (!stale) showRequestError(error, t('查询失败'))
  }
}, { immediate: true })

async function refreshProfile() {
  try {
    if (!await auth.refreshSession()) await router.replace('/login')
  } catch {
    if (auth.hasLogin) Message.warning(t('资料已保存，刷新失败，请重试'))
  }
}

const activeTabIdx = ref(1)
const changeTabIdx = (key: string | number) => activeTabIdx.value = Number(key)
</script>

<template>
  <div class="max-w-1200px mx-auto grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 items-start">
    <UserPanel :profile="profile" @saved="refreshProfile" />

    <section class="pf-surface p-5 sm:p-6">
      <a-tabs :active-key="activeTabIdx" class="pf-profile-tabs" @change="changeTabIdx">
        <a-tab-pane :key="1">
          <template #title>
            <span class="inline-flex items-center gap-1.5">
              <IconInfoCircle />
              <span>{{ t('基础信息') }}</span>
            </span>
          </template>
          <div class="pt-4">
            <BasicInformation v-if="profile" :tab-idx="activeTabIdx" :name="profile.name" @saved="refreshProfile" />
          </div>
        </a-tab-pane>
        <a-tab-pane :key="2">
          <template #title>
            <span class="inline-flex items-center gap-1.5">
              <IconLock />
              <span>{{ t('安全设置') }}</span>
            </span>
          </template>
          <div class="pt-4">
            <SecuritySettings :tab-idx="activeTabIdx" />
          </div>
        </a-tab-pane>
      </a-tabs>
    </section>
  </div>
</template>

<style scoped>
.pf-profile-tabs :deep(.arco-tabs-nav::before) {
  background-color: var(--pf-border-subtle);
}
</style>
