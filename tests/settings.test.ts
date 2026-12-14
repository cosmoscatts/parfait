import { expect, it } from 'vitest'

import { APP_SETTINGS } from '../src/config/settings.conf'
import { funcOptions, layoutOptions } from '../src/layouts/components/settings-drawer/options'
import { G } from '../src/utils/g'

it('每项设置的默认值与控件类型、可选值相符', () => {
  for (const { data } of [...layoutOptions, ...funcOptions]) {
    for (const item of data) {
      const value = APP_SETTINGS[item.prop]
      if (item.type === 'switch') expect(typeof value).toBe('boolean')
      else expect(item.options.map(option => option.value)).toContain(value)
      if (item.dependOn) expect(typeof APP_SETTINGS[item.dependOn]).toBe('boolean')
    }
  }
})

it('修改配置副本不改变原设置，应用时仅写入已有字段', () => {
  const settings = G.clone(APP_SETTINGS)
  const draft = { ...settings, showTabs: !settings.showTabs, obsolete: true }
  expect(settings.showTabs).toBe(APP_SETTINGS.showTabs)
  G.assignObj(draft, settings)
  expect(settings.showTabs).toBe(draft.showTabs)
  expect(settings).not.toHaveProperty('obsolete')
})
