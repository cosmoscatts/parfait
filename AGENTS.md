# 在 Parfait 中开发

Parfait 是 Vue 3.5、TypeScript、Pinia、Vue Router 和 Arco Design 的前端脚手架。`~` 指向 `src`。默认通过 HTTP 接入后端。根目录的 `demo/` 只用于可选演示，正式业务开发无需修改它。`src/` 不得依赖 `demo/`。

## 新增业务页

- 先读 [供应商案例](docs/first-page.md)。只读页可以从页面、路由、数据来源开始。列表编辑页参考 [角色管理](src/views/role/index.vue)，按需拆出 `SearchForm.vue`、`FormModal.vue` 和 `columns.ts`。授权树、内置角色和当前角色标记只属于角色管理。
- 用 `<script setup lang="ts">` 和 `defineOptions`。页面入口为 `src/views/<模块>/index.vue`，路由名与组件名一致。表单双向绑定用 `defineModel`，模板引用用 `useTemplateRef`。双语文案维护在 `src/i18n/en.ts`。
- 业务接口放在 `src/server/api/<模块>.ts`，显式导入。保留主键原类型。接口的分页、字段和业务错误在此转换。通用查询和保存分别参考 `usePagedList`、`useRecordEditor`。页面持有查询条件并发起首次加载。
- `src/router/routes/*.ts` 默认导出路由模块。后端预置菜单并给角色授权，新增路由不会自动获得权限。详情用 `meta.accessMenu` 声明归属，`activeMenu` 用于高亮。按钮用 `useActionPermission` 读取操作码。
- 普通业务页的改动通常限于模块、路由、接口、文案和测试。不要为显示入口而放宽全局守卫、增加白名单或硬编码管理员。缺失的接口字段、权限码和菜单数据需列出待确认项。

## 接入项目与验证

[接入已有后端](docs/backend.md) 说明默认接口约定及如何适配 `src/server/api`。登录身份只依赖 `src/types/session.ts` 的展示和授权数据。业务页不要直接读演示存储。

按 `.nvmrc` 和 `package.json` 使用 Node 和 pnpm。`pnpm dev` 启动开发服务。`pnpm lint:fix` 格式化脚本和样式。`pnpm check` 执行类型检查、ESLint、Stylelint、Vitest 和构建。浏览器测试读取 `dist`，构建后运行 `pnpm test:e2e --workers=3`，本机使用 Chrome 时加 `PLAYWRIGHT_CHANNEL=chrome`。

演示模式由 Vite Alias 切换。使用 `pnpm dev:demo` 启动，使用 `pnpm build:demo` 和 `pnpm test:e2e:demo --workers=3` 验证。两种构建共用 `dist/`，测试前请确认构建模式。
