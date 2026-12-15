import { ESLint } from 'eslint'
import stylelint from 'stylelint'
import { expect, it } from 'vitest'

const eslint = new ESLint({ fix: true })

// 和编辑器保持同一执行顺序，样例只在内存里修复。
async function format(filePath: string, input: string) {
  const [result] = await eslint.lintText(input, { filePath })
  expect(result.messages).toEqual([])
  const code = result.output ?? input
  if (!/\.(?:css|vue)$/.test(filePath)) return code

  const styles = await stylelint.lint({ code, codeFilename: filePath, fix: true })
  expect(styles.errored).toBe(false)
  return styles.code ?? code
}

it('保留单行提前返回，多行判断补全大括号', async () => {
  const input = 'export function label(id:number){\nif(!id) return "";\nif(id===1)\n return "one";\nreturn "other";\n}'
  const output = await format('src/label.ts', input)
  expect(output).toContain('  if (!id) return \'\'')
  expect(output).toContain('  if (id === 1) {\n    return \'one\'\n  }')
  expect(await format('src/label.ts', output)).toBe(output)
})

it('同时格式化 Vue 的脚本、模板和样式，保留同组 CSS 覆盖顺序', async () => {
  const input = [
    '<script setup lang="ts">defineOptions({name:"SaveDemo"});</script>',
    '<template><div class="demo">Demo</div></template>',
    '<style scoped>.demo{color:red;display:flex;margin:0;margin-left:2px}</style>',
  ].join('\n')
  const output = await format('src/SaveDemo.vue', input)
  expect(output).toContain('defineOptions({ name: \'SaveDemo\' })')
  expect(output).toContain('<template>\n  <div class="demo">Demo</div>')
  expect(output).toContain('  display: flex;\n  margin: 0;\n  margin-left: 2px;\n  color: red;')
  expect(await format('src/SaveDemo.vue', output)).toBe(output)
})
