import Vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import { ArcoResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

// 只替换指定入口，页面中的公共表单、布局和后续新增的业务接口仍然来自 src。
// 被替换的入口统一通过 ~/ 导入。演示组件复用原组件时用相对路径绕过别名，避免循环导入。
const demoAliases = [
  { find: /^~\/server\/api\/(auth|user|role|menu|profile)$/, replacement: resolve(__dirname, 'demo/api/$1.ts') },
  { find: /^~\/views\/(login|dashboard)\/index\.vue$/, replacement: resolve(__dirname, 'demo/views/$1/index.vue') },
  { find: '~/layouts/components/navbar-items/NavbarActions.vue', replacement: resolve(__dirname, 'demo/components/NavbarActions.vue') },
  { find: '~/App.vue', replacement: resolve(__dirname, 'demo/App.vue') },
]

export default defineConfig(({ mode }) => ({
  base: './',
  // 提前处理自动导入和懒加载模块，避免首次访问路由时反复重新预构建。
  optimizeDeps: {
    include: [
      '@arco-design/web-vue',
      '@arco-design/web-vue/es/*/style/css.js',
      '@better-scroll/core',
      'b-tween',
      'dayjs',
    ],
  },
  resolve: {
    alias: [
      ...(mode === 'demo' ? demoAliases : []),
      { find: /^~\//, replacement: `${resolve(__dirname, 'src')}/` },
    ],
  },
  plugins: [
    Vue(),
    UnoCSS(),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        '@vueuse/core',
        'pinia',
      ],
      resolvers: [ArcoResolver()],
      dts: mode === 'demo' ? false : 'src/auto-imports.d.ts',
      dtsMode: 'overwrite',
      dirs: [
        'src/composables',
        'src/shared',
        'src/stores',
      ],
      vueTemplate: true,
    }),
    Components({
      resolvers: [
        ArcoResolver({
          sideEffect: true,
        }),
      ],
      dts: mode === 'demo' ? false : 'src/components.d.ts',
    }),
  ],
}))
