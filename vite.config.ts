import Vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import { ArcoResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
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
    alias: {
      '~/': `${resolve(__dirname, 'src')}/`,
    },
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
      dts: 'src/auto-imports.d.ts',
      dtsMode: 'overwrite',
      dirs: [
        'src/server/api',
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
      dts: 'src/components.d.ts',
    }),
  ],
})
