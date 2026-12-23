# 接入已有后端

Parfait 默认在浏览器内模拟登录和管理数据。对接真实系统时，从 [业务 API 目录](../src/server/api) 开始替换。可以沿用现有用户表、菜单表和接口路径。先让登录、刷新和一个已授权页面跑起来，再逐个启用管理模块。

## 1. 把员工资料映射为会话

[Session](../src/types/session.ts) 是布局需要的最少信息。假设已有员工接口返回工号、姓名、多岗位、授权树和操作码，下面的函数可以放进 `src/server/api/auth.ts`。

```ts
import type { Session } from '~/types'

interface Employee {
  employeeNo: string
  realName?: string
  positions: string[]
  nav: Session['menus']
  grants?: string[]
}

function mapSession(employee: Employee): Session {
  return {
    subject: employee.employeeNo,
    user: {
      displayName: employee.realName || employee.employeeNo,
      account: employee.employeeNo,
      subtitle: employee.positions.join(' / '),
    },
    menus: employee.nav,
    actions: employee.grants ?? [],
  }
}
```

这里假设工号唯一且稳定，否则将 `subject` 换成实际的稳定身份标识。保留 `00021` 的前导零。头像、账号和副标题都可省略。多岗位的最终授权由后端计算，岗位名称只用于展示。用户列表、编辑表单、个人资料各自定义字段。

将 `auth.ts` 的演示导出换成提供以下方法的 `AuthApi`，调用方见 [认证 Store](../src/stores/auth.ts)。

| 方法                                       | 适配器职责                                                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `login(username, password)`                | 按实际接口提交，例如把 `username` 映射为 `employeeNo`。取得凭据、身份和菜单后返回 `Promise<Result<Session \| null>>`。后续取资料失败时清理刚建立的凭据 |
| `restore()`                                | 返回 `Promise<Session \| null>`。用当前凭据读取最新资料和授权，未登录返回 `null`。网络故障抛出异常，保留重试机会                                       |
| `logout()`                                 | 清理本项目的凭据。需要服务端注销时处理已失效的凭据，并保证本地清理完成                                                                                 |
| `changePassword(oldPassword, newPassword)` | 返回 `Promise<Result>`。现有安全设置页在修改成功后退出登录                                                                                             |

首次受保护导航会等待会话恢复。成功后保留原始深链，访问根路径时优先恢复可访问的页签，再取首个可用菜单。登录至少需要一个有效业务页面。恢复遇到网络异常时受保护页面进入可重试的 500 页。

[请求工具](../src/utils/request.ts) 使用 `VITE_BASE_API_URL`。默认的 `http` 从 [Token](../src/utils/token.ts) 读取同源 `localStorage` 中的 Bearer 凭据。选择 Token 时在认证适配器里对应保存和移除。需要不同标签页登录不同账号时，统一调整凭据读写范围。使用 Cookie 时停用默认 Bearer 读取，按部署方式配置凭据、跨域和 CSRF 防护。

[路由安装模块](../src/modules/router.ts) 对共享 `http.client` 注册了会话失效处理。当前已登录身份的 HTTP 401 会触发退出，普通 403 保留登录。若后端用 HTTP 200 内的业务码表示过期，在请求层按项目协议统一转换。避免让每个表单都处理跳转和重复提示。

## 2. 菜单和授权分开接

开发方随版本在后端菜单表中预置名称、层级、排序、路径或权限编码。客户管理员在角色管理中勾选已有页面，在用户管理中分配角色。前端没有菜单维护页，也不会扫描路由写入数据库。

| 用途         | 数据来源                                             | 前端使用方式                                                           |
| ------------ | ---------------------------------------------------- | ---------------------------------------------------------------------- |
| 登录与恢复   | 后端返回当前账号已获授权的导航树                     | 映射到 `Session.menus`，驱动导航、快捷搜索、路由与页签                 |
| 打开角色弹窗 | `MenuApi.fetchMenuList()` 返回操作者有权分配的菜单树 | 作为勾选范围。允许分配的范围可与本人导航不同                           |
| 角色回显     | 目标角色的 `menuIdList`                              | 当前示例从列表行读取。若接口单独返回角色详情，应在打开弹窗前补取       |
| 保存角色     | 提交角色资料及勾选的叶子 ID                          | 后端校验可分配范围、内置角色和目标角色的可编辑性，保存角色与菜单的关联 |

[Menu](../src/types/menu.ts) 的分组用 `children`，叶子用本地绝对路径，如 `/system/role`。叶子请省略 `children`。若接口只返回权限编码，在 API 层映射到已有路径。图标名对应 [图标表](../src/config/menu.ts)。示例树使用数字 ID，如果项目用字符串，需一起调整 Menu、Role.menuIdList 和 [授权树](../src/views/role/FormModal.vue) 的键类型及叶子筛选逻辑，不要把长整型或带前导零的编号强转成数字。

[路由](../src/router/routes) 决定本版本能打开哪些页面。[权限处理](../src/utils/permission.ts) 过滤未知菜单，保留后端顺序。分组路由设置 `menuGroup: true` 后会进入该路径下首个获授权页面。详情访问归属和操作码见 [供应商示例](first-page.md)。接口访问控制始终由服务端执行。

角色记录上的 `builtIn`、`current` 和 `editable` 分别控制内置保护、当前角色标记和编辑入口。目标角色含操作者无权分配的菜单时，可返回 `editable: false`，避免用部分勾选结果覆盖完整授权。真实系统改权后按服务端会话策略通知刷新或重新登录。演示中的同页通知和跨标签页存储事件只有浏览器本地效果。

## 3. 替换业务模块

- **请求与分页**　`http.get<T>` 等方法期望 `{ code, message?, data }`，成功码为 0。若返回 `msg` 或不同成功码，可用 `http.client.get<原始响应类型>` 取得 Axios 响应，在适配器中转换。列表统一成 `{ records, total, current? }`，传参由业务接口转换。保存时保留业务失败消息，`useRecordEditor` 只在成功后关窗。
- **个人资料**　`ProfileApi.fetchProfile()` 返回原始 `{ name, createTime?, updateTime? }`，时间为可选字符串。`updateProfile({ name?, avatar? })` 返回 `Result`。资料和头像保存后由个人页刷新当前身份，普通列表保存无需刷新会话。
- **用户与角色**　替换 `api/user.ts`、`api/role.ts`、`api/menu.ts`，同时调整查询类型、表格、表单和校验。示例的单角色 `roleId` 只属于用户管理。若已有多角色接口，编辑器改为多选并按接口提交。真实名称直接渲染，移除使用处的 `roleLabel`、`userLabel` 示例翻译。
- **工作台和品牌**　[工作台统计](../src/views/dashboard/Workspace.vue) 可单独替换或从首页移除。使用自己的汇总数据时同步改 `api/dashboard.ts`。品牌见 [APP_META](../src/config/meta.ts)，将 `github` 设为空字符串即可隐藏桌面和移动端链接。

## 4. 只保留 Layout 和登录

1. 接好认证和自己的业务路由，保证后端返回至少一个可用菜单。换用真实身份时同步撤下尚未接入的演示入口。
2. 不需要内置管理页时，移除 `routes/system.ts`、`views/user`、`views/role` 和对应专属 API。若业务页直接作为首页，移除 `routes/dashboard.ts`、`views/dashboard` 和 `api/dashboard.ts`。个人资料通过账号入口访问，可独立保留并接入 `api/profile.ts`。
3. 检查 `src/server/api` 下的演示导出已经替换完毕，再移除 `src/server/demo`。[预览入口](../src/server/api/preview.ts) 可保留，它会在演示文件缺失时关闭账号预填、权限预览和示例通知。同步核对登录校验和品牌文案。
4. 将 `tests/auth.test.ts`、`tests/demo.test.ts` 和依赖演示账号的浏览器用例换成自己的接口夹具。检查源码、自动导入声明与生产包中的残留引用。

```sh
rg 'server/demo|\.\./demo|PARFAIT_DEMO_V1|DEMO_PASSWORD' src tests
pnpm check
rg -l 'PARFAIT_DEMO_V1|123456|defaultMenus' dist/assets -g '*.js'
pnpm test:e2e --workers=3
```

检索结果按实际用途核对，预览入口允许保留可选文件路径。用已授权和未授权账号分别验证首次进入、刷新详情、切换页签、搜索、退出以及 HTTP 401。确认没有演示账号预填，侧栏和移动端使用相同的授权树。
