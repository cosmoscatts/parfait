# 更新记录 · Changelog

## [2.0.0](https://github.com/cosmoscatts/parfait/releases/tag/v2.0.0) · 2026-12-30

### 不兼容变更 · Breaking changes

- `pnpm dev` 和 `pnpm build` 默认使用 Starter，登录需接入后端（默认 `/api`）。无后端演示请用 `pnpm dev:demo` 或 `pnpm build:demo`。

  `pnpm dev` and `pnpm build` now use the Starter. Sign-in requires a backend at `/api` by default. Use `pnpm dev:demo` or `pnpm build:demo` for the browser-only demo.
- 页面从 `src/pages` 迁至 `src/views`，接入已有项目时请核对导入路径、会话结构和接口签名。

  Pages moved from `src/pages` to `src/views`. When upgrading, review imports, the session model and API signatures.

### 新增 · Added

- 可直接删除 `demo/`，保留登录、布局、用户管理和角色授权。新增[后端接入指南](docs/backend.md)和[业务页面示例](docs/first-page.md)。

  Remove `demo/` and keep sign-in, layouts, user management and role permissions. New guides cover [backend integration](docs/backend.md) and [building a page](docs/first-page.md).

## [1.0.0](https://github.com/cosmoscatts/parfait/releases/tag/v1.0.0) · 2026-12-14

### 新增 · Added

- 新增中英文切换、权限预览、快捷导航和按角色展示的工作台。

  Added Chinese and English UI, an access preview, keyboard navigation and a role-aware dashboard.
- 浏览器中可管理用户和角色、上传头像、修改密码，并在权限变化后同步失效的会话。

  Added browser-local user and role management, avatar uploads, password changes and cross-tab session invalidation.
- 新增 Vitest、Playwright、GitHub Actions 检查与手动 Pages 发布工作流。

  Added Vitest and Playwright coverage, CI checks and a manual GitHub Pages deployment workflow.

### 变更 · Changed

- 升级到 Vue 3.5、Vite 7、TypeScript 5.9 和 Pinia 3，保留 Arco Design、双布局与多页签。

  Upgraded to Vue 3.5, Vite 7, TypeScript 5.9 and Pinia 3 while retaining Arco Design, both layouts and tabs.
- 更新登录页、管理页面、移动端导航与深色主题。

  Refined sign-in, management pages, mobile navigation and dark mode.

### 修复 · Fixed

- 无首页权限时，点击 Logo 会打开首个已授权页面。关闭页签缓存后，刷新只保留当前页面。

  The logo opens the first permitted page for roles without dashboard access. Turning off tab caching now prevents previous tabs from reopening on reload.

- 修复触屏退出入口、部分窗口宽度下表格列消失、主题色选中状态和角色权限预览不同步的问题。

  Fixed touch sign-out, disappearing table columns, missing selection highlights and stale role previews.
- 修复编辑角色时部分授权被扩大，以及从旧会话恢复后默认头像失效的问题。

  Preserved partial permissions when editing roles and restored default avatars for older sessions.
