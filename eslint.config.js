import { readFileSync } from 'node:fs'
import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import vue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// 自动导入的 API 与 Vite 生成的类型声明保持一致。
const declarations = readFileSync(new URL('./src/auto-imports.d.ts', import.meta.url), 'utf8')
const autoImports = Object.fromEntries(
  Array.from(declarations.matchAll(/^ {2}const (\w+):/gm), match => [match[1], 'readonly']),
)

export default defineConfig(
  globalIgnores(['dist/**', 'playwright-report/**', 'test-results/**', 'src/auto-imports.d.ts', 'src/components.d.ts']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,vue}'],
    extends: [tseslint.configs.recommended],
    languageOptions: { globals: autoImports },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    // KeepAlive 按已有的路由名称匹配首页。
    rules: { 'vue/multi-word-component-names': ['error', { ignores: ['Dashboard'] }] },
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/comma-spacing': 'error',
      '@stylistic/no-trailing-spaces': 'error',
      '@stylistic/eol-last': 'error',
    },
  },
)
