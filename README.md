# Parfait

简体中文 · [English](README.en.md) · [贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md)

基于 Vue 3、TypeScript 和 Arco Design 的轻量企业后台脚手架。内置布局、用户管理和角色授权。三个演示账号可在浏览器里直接体验菜单、快捷搜索、路由拦截和跨标签页会话失效。

[开发第一个业务页](docs/first-page.md) · [接入已有后端](docs/backend.md) · [AI 开发约定](AGENTS.md)

![Parfait 管理员工作台，展示角色成员分布、当前权限和最近更新的用户](docs/images/dashboard-zh.png)

[Netlify 在线演示](https://parfait.netlify.app/) 可能与当前分支版本不同。要复现截图和下方的权限示例，请在本地启动当前版本。

## 本地启动

使用 [Node.js](.nvmrc) 22.23.3 和 pnpm 9.15.1。已安装对应 Node.js 版本时可跳过 `nvm` 步骤。

```sh
git clone https://github.com/cosmoscatts/parfait.git
cd parfait
nvm install
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

默认地址为 [localhost:3333](http://localhost:3333/)。请使用 localhost 或 HTTPS，新增账号和修改密码需要 Web Crypto。

## 体验权限变化

登录页选择演示账号即可填入初始凭据，初始密码均为 `123456`。点击右上角 **EN** 切换英文。登录后，语言入口在顶栏或手机导航抽屉里。

| 账号    | 初始角色   | 默认可访问的页面                   |
| ------- | ---------- | ---------------------------------- |
| `admin` | 系统管理员 | 首页、用户管理、角色管理、个人资料 |
| `test2` | 用户管理员 | 首页、用户管理、个人资料           |
| `test1` | 访客       | 首页、个人资料                     |

1. 在第一个标签页登录 `admin`。在同一浏览器中新开一个标签页，打开登录地址并登录 `test2`。
2. 在第二个标签页按 `⌘K` 或 `Ctrl+K`，搜索“角色管理”。当前角色没有这个入口，直接访问 `#/system/role` 也会进入 403 页。
3. 回到管理员标签页，打开 **系统管理 → 角色管理**，编辑“用户管理员”，勾选“角色管理”后保存。
4. 第二个标签页会退出登录。重新选择 `test2`，桌面登录页的权限预览和重新登录后的菜单都会反映这次修改。体验结束后可用 `admin` 取消刚才的授权。

<details>
<summary>查看登录页与权限预览</summary>

![中文登录页与演示账号权限预览](docs/images/login-zh.png)

</details>

## 用作项目起点

| 需要修改的内容                              | 相关代码                                                                                                             |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 菜单、路由和访问规则                        | [演示菜单](src/server/demo/menus.ts)、[路由表](src/router/routes)、[路由守卫](src/router/guards/permission-guard.ts) |
| 用户、角色、头像与密码                      | [业务页面](src/views)、[演示接口](src/server/api)、[本地数据](src/server/demo/storage.ts)                            |
| 横向和侧栏导航、页签、14 种主题色和深浅模式 | [布局组件](src/layouts)、[默认设置](src/config/settings.ts)                                                          |
| 中英文案与示例数据的显示                    | [语言模块](src/i18n)、[语言切换按钮](src/components/LanguageToggle.vue)                                              |

### 数据与重置

这是纯前端演示。账号、角色、头像和密码变更都存储在当前浏览器同源的 `localStorage` 中，登录会话存储在 `sessionStorage` 中。仅使用虚构资料和演示专用密码。用于真实业务时，应由服务端执行身份认证、权限校验和数据持久化。

要恢复演示数据，先退出登录，再从浏览器开发者工具的本地存储中移除 **仅此一项** `PARFAIT_DEMO_V1` 并刷新。此操作会丢弃自建账号、头像、角色和密码更改。语言偏好单独存储在 `PARFAIT_LANGUAGE`。

## 检查与构建

```sh
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e --workers=3
pnpm preview
```

`pnpm check` 依次运行类型检查、ESLint、Stylelint、Vitest 和生产构建。Playwright 使用最新的 `dist/`，单独运行浏览器测试前请先执行 `pnpm build`。已安装 Chrome 的 macOS 或 Linux 环境可使用 `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e --workers=3`。

构建产物可部署到静态站点的根目录或子目录。仓库保留 [Netlify 配置](netlify.toml)，并提供带检查的 [GitHub Pages 手动发布工作流](.github/workflows/ci.yml)。详见[部署说明](CONTRIBUTING.md#deployment)。

## 许可证

[MIT](LICENSE) © Cosmoscatts
