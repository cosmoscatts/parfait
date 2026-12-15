<script setup lang="ts">
import { labelOf, t } from '~/i18n'

import type { Option } from './options'
import { funcOptions, layoutOptions } from './options'

import ColorPicker from './ColorPicker.vue'
import LayoutMode from './LayoutMode.vue'
import OptionSelect from './OptionSelect.vue'
import OptionSwitch from './OptionSwitch.vue'

defineOptions({ name: 'SettingsDrawer' })

const { settingsCopy } = useUiStore()

const isDisabled = ({ dependOn }: Option) => Boolean(dependOn && !settingsCopy[dependOn])
const showDisabledMsg = (data: Option[], disabledMsg?: string) => {
  if (!disabledMsg) return false
  return data.some(i => isDisabled(i))
}
</script>

<template>
  <div class="flex flex-col gap-5 pb-2">
    <section
      v-for="{ name, title, data } in layoutOptions"
      :key="name"
      class="flex flex-col gap-2.5"
    >
      <div class="text-12px font-semibold tracking-wide text-[var(--pf-text-3)]">
        {{ labelOf(title) }}
      </div>
      <div
        v-if="data.every(item => item.type === 'layoutRadio')"
        class="flex flex-col gap-2"
      >
        <template v-for="item in data" :key="item.prop">
          <LayoutMode
            v-if="item.type === 'layoutRadio'"
            v-model="settingsCopy.layout"
            :options="item.options.map(option => ({ ...option, label: labelOf(option.label) }))"
          />
        </template>
      </div>
      <div
        v-else
        class="px-3 py-1 rounded-8px border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/45 divide-y divide-[var(--pf-border-subtle)]"
      >
        <template v-for="item in data" :key="item.prop">
          <OptionSwitch
            v-if="item.type === 'switch'"
            v-model="settingsCopy[item.prop]"
            :name="labelOf(item.name)"
          />
        </template>
      </div>
    </section>

    <section class="flex flex-col gap-2.5">
      <div class="text-12px font-semibold tracking-wide text-[var(--pf-text-3)]">
        {{ t('系统主色调') }}
      </div>
      <ColorPicker v-model="settingsCopy.primaryColor" />
    </section>

    <section
      v-for="{ name, title, data, disabledMsg } in funcOptions"
      :key="name"
      class="flex flex-col gap-2.5"
    >
      <div class="flex items-center justify-between">
        <span class="text-12px font-semibold tracking-wide text-[var(--pf-text-3)]">
          {{ labelOf(title) }}
        </span>
        <span
          v-if="showDisabledMsg(data, disabledMsg)"
          class="text-11.5px px-2 py-0.5 rounded-full bg-warning_soft text-warning font-medium"
        >
          {{ labelOf(disabledMsg) }}
        </span>
      </div>

      <div class="px-3 py-1 rounded-8px border border-solid border-[var(--pf-border)] bg-[var(--pf-bg-subtle)]/45 divide-y divide-[var(--pf-border-subtle)]">
        <template v-for="item in data" :key="item.prop">
          <OptionSwitch
            v-if="item.type === 'switch'"
            v-model="settingsCopy[item.prop]"
            :name="labelOf(item.name)"
            :disabled="isDisabled(item)"
          />
          <OptionSelect
            v-else-if="item.type === 'select'"
            v-model="settingsCopy[item.prop]"
            :name="labelOf(item.name)"
            :options="item.options.map(option => ({ ...option, label: labelOf(option.label) }))"
            :disabled="isDisabled(item)"
          />
        </template>
      </div>
    </section>
  </div>
</template>
