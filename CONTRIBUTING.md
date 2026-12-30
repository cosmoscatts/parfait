# 贡献指南 · Contributing

[中文说明](README.md) · [English overview](README.en.md)

## 本地开发 · Development

使用 `.nvmrc` 和 `package.json` 指定的版本。首次运行浏览器测试时安装 Chromium。

Use the versions in `.nvmrc` and `package.json`. Install Chromium once before the first browser test.

```sh
nvm install
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

停止开发服务器后，或在另一个终端中运行检查。浏览器测试使用生产构建和本机端口 4197。

Run the checks in a second terminal or stop the dev server first. The browser suite serves the production build on local port 4197.

```sh
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e --workers=3

# 可选演示 · Optional demo
pnpm build:demo
pnpm test:e2e:demo --workers=3
```

## 修改与验证 · Changes and tests

- **目录与命名**　页面入口用 `src/views/<模块>/index.vue`。页面专属组件与入口同级，用 `FormModal.vue`、`SearchForm.vue` 这类短名。跨页面组件放在 `src/components`，组合式函数用 `src/composables/useXxx.ts`，Pinia 状态放在 `src/stores`。
- **界面**　沿用 Vue 3.5、TypeScript 和 `<script setup>`。在中英文、浅色和深色下检查相关页面。布局改动请附桌面与窄屏截图。
- **文案**　在 [en.ts](src/i18n/en.ts) 增加与中文原文对应的翻译。使用 `t()` 处理界面消息和具名参数，配置中的标题在渲染时用 `labelOf()`。不要翻译或覆盖用户填写的数据。
- **权限**　新增页面时同步检查 [菜单](src/types/session.ts)、[路由](src/router/routes) 和 [HTTP 接口](src/server/api)。用有权限和无权限的账号分别验证菜单、搜索和直接访问。
- **提交流程**　说明改动解决的问题、复现步骤和已执行的检查。回归修复请在 [tests](tests) 中加入对应测试。请勿上传真实凭据、个人数据、浏览器跟踪文件或构建产物。

- **Files** — Use `src/views/<module>/index.vue` for page entries. Keep page-specific components alongside the entry with short names such as `FormModal.vue` and `SearchForm.vue`. Put reusable components in `src/components`, composables in `src/composables/useXxx.ts` and Pinia stores in `src/stores`.
- **UI** — Use Vue 3.5, TypeScript and `<script setup>`. Check both languages and color modes. Include desktop and narrow-screen screenshots for layout changes.
- **Copy** — Add translations keyed by the Chinese source text in [en.ts](src/i18n/en.ts). Use `t()` for messages with named parameters and `labelOf()` for configuration labels at render time. Preserve user-entered content.
- **Access** — Check the [menu](src/types/session.ts), [routes](src/router/routes) and [HTTP API](src/server/api) together. Test menus, search and direct navigation with both authorized and restricted accounts.
- **Pull requests** — Describe the problem, reproduction steps and checks you ran. Add a regression test under [tests](tests) for a bug fix. Keep credentials, personal data, traces and build output out of the patch.

<a id="deployment"></a>

## 部署 · Deployment

推送到 `master` 或向它发起拉取请求时，[CI and Pages](.github/workflows/ci.yml) 运行工程检查和浏览器测试。GitHub Pages 只通过手动操作发布。

1. 在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。
2. 打开 **Actions → CI and Pages → Run workflow**，选择 `master`，勾选 **Publish the tested build to GitHub Pages from master**。
3. 检查通过后，部署任务会发布同一次运行生成的 `dist/`。用部署任务返回的网址打开首页，登录后直接刷新 `#/system/user`，确认资源正常加载。

Pushes and pull requests to `master` run the checks and browser tests. To publish, select **GitHub Actions** as the Pages source in **Settings → Pages**. Under **Actions → CI and Pages → Run workflow**, select `master` and check **Publish the tested build to GitHub Pages from master**. The deploy job uses the tested artifact from that run. Open the deployment URL, sign in as admin and reload `#/system/user` to verify subpath routing.

仓库包含 `demo/` 时，Netlify 和 Pages 发布经过演示构建生成的 `dist/`。移除该目录后使用默认构建。Netlify 的构建设置见 [netlify.toml](netlify.toml)。With `demo/` present, Netlify and Pages publish the demo build. Without it, they use the HTTP starter. Netlify builds use the separate [netlify.toml](netlify.toml) configuration.
