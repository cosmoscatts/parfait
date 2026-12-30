# 接入已有后端

默认运行 `pnpm dev` 时，[业务 API](../src/server/api) 通过 Axios 请求同源的 `/api`。仓库只提供前端。可以在 `.env.development.local` 设置 `VITE_BASE_API_URL=http://localhost:8080/api`，重启开发服务后连接自己的后端。跨域时由后端允许开发地址，生产环境可将 `/api` 反向代理至业务服务。只想体验页面时运行 `pnpm dev:demo`。

## 默认 HTTP 接口

下表省略 `/api` 前缀。JSON 响应为 `{ code, message?, data }`，成功码为 0。写操作成功时可以返回 `data: null`。已有后端使用其他字段、路径或成功码时，在各模块 API 中转换。

| 方法与路径                                             | 入参和返回数据                                                                                                                                             |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/login`                                     | 提交 `{ username, password }`，返回 `{ token }`                                                                                                            |
| `GET /auth/me`                                         | 携带 Bearer 凭据，返回 [Session](../src/types/session.ts)。凭据失效返回 HTTP 401                                                                           |
| `POST /auth/logout`                                    | 注销当前凭据                                                                                                                                               |
| `PUT /auth/password`                                   | 提交 `{ oldPassword, newPassword }`                                                                                                                        |
| `GET /users`、`GET /roles`                             | 查询参数为 `current`、`pageSize`、`name`、`createTime`、`updateTime`。用户另有 `username`、`roleId`。数组使用同名参数，返回 `{ records, total, current? }` |
| `POST /users`、`PUT /users/{id}`、`DELETE /users/{id}` | 新增和更新提交 [UserForm](../src/types/user.ts)，删除只传路径 ID                                                                                           |
| `POST /roles`、`PUT /roles/{id}`、`DELETE /roles/{id}` | 新增和更新提交 [Role](../src/types/role.ts) 的名称、描述和叶子菜单 ID 等表单字段，删除只传路径 ID                                                          |
| `GET /roles/options`                                   | 返回 `{ value, label, disabled? }[]`，供用户表单选择角色                                                                                                   |
| `GET /menus`                                           | 返回当前操作者可以分配的 [Menu](../src/types/menu.ts) 树                                                                                                   |
| `GET /profile`、`PUT /profile`                         | 返回 `{ name, createTime?, updateTime? }`，更新时提交 `{ name?, avatar? }`                                                                                 |

首次联调可以只接登录和当前身份。下面是 `GET /auth/me` 的最小可用响应。

```json
{
  "code": 0,
  "data": {
    "subject": "00021",
    "user": { "displayName": "李华" },
    "menus": [{ "id": 1, "title": "首页", "path": "/dashboard" }]
  }
}
```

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

这里假设工号唯一且稳定，否则将 `subject` 换成实际的稳定身份标识。保留 `00021` 的前导零。多岗位的最终授权由后端计算，岗位名称只用于展示。

- `subject` 和 `user.displayName` 须为非空字符串，`menus` 须为菜单数组。
- `user.account`、`user.avatar` 和 `user.subtitle` 可省略或返回 `null`。
- `actions` 为操作码字符串数组。省略或返回 `null` 时按空数组处理，不授予任何操作码。

[AuthApi](../src/server/api/auth.ts) 提供以下方法，调用方见 [认证 Store](../src/stores/auth.ts)。

| 方法                                       | 适配器职责                                                                                                                                     |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `login(username, password)`                | 按实际接口提交，例如把 `username` 映射为 `employeeNo`。取得凭据、身份和菜单后返回 `Promise<Result<Session \| null>>`。默认取得资料后才保存凭据 |
| `restore()`                                | 返回 `Promise<Session \| null>`。用当前凭据读取最新资料和授权，未登录返回 `null`。网络故障抛出异常，保留重试机会                               |
| `logout()`                                 | 清理本项目的凭据。需要服务端注销时处理已失效的凭据，并保证本地清理完成                                                                         |
| `changePassword(oldPassword, newPassword)` | 返回 `Promise<Result>`。现有安全设置页在修改成功后退出登录                                                                                     |

首次受保护导航会等待会话恢复。成功后保留原始深链，访问根路径时优先恢复可访问的页签，再取首个可用菜单。登录至少需要一个有效业务页面。`/auth/me` 返回成功但身份数据无效时，登录不会保存凭据，已登录的会话则统一退出。临时网络故障会保留凭据，首次恢复遇到网络异常时受保护页面进入可重试的 500 页。

[请求工具](../src/utils/request.ts) 使用 `VITE_BASE_API_URL`。默认的 `http` 从 [Token](../src/utils/token.ts) 读取当前标签页 `sessionStorage` 中的 Bearer 凭据。刷新页面可恢复登录，各标签页后续登录和退出互不覆盖。旧的 `localStorage` 凭据不会迁移，升级后需要重新登录。使用 Cookie 时停用默认 Bearer 读取，按部署方式配置凭据、跨域和 CSRF 防护。

[路由安装模块](../src/modules/router.ts) 对共享 `http.client` 注册了会话失效处理。当前已登录身份的 HTTP 401 会触发退出，普通 403 保留登录。若后端用 HTTP 200 内的业务码表示过期，在请求层按项目协议统一转换。避免让每个表单都处理跳转和重复提示。

## 2. 菜单和授权分开接

开发方随版本在后端菜单表中预置名称、层级、排序、路径或权限编码。客户管理员在角色管理中勾选已有页面，在用户管理中分配角色。前端没有菜单维护页，也不会扫描路由写入数据库。

| 用途         | 数据来源                                             | 前端使用方式                                                           |
| ------------ | ---------------------------------------------------- | ---------------------------------------------------------------------- |
| 登录与恢复   | 后端返回当前账号已获授权的导航树                     | 映射到 `Session.menus`，驱动导航、快捷搜索、路由与页签                 |
| 打开角色弹窗 | `MenuApi.fetchMenuList()` 返回操作者有权分配的菜单树 | 作为勾选范围。允许分配的范围可与本人导航不同                           |
| 角色回显     | 目标角色的 `menuIdList`                              | 当前示例从列表行读取。若接口单独返回角色详情，应在打开弹窗前补取       |
| 保存角色     | 提交角色资料及勾选的叶子 ID                          | 后端校验可分配范围、内置角色和目标角色的可编辑性，保存角色与菜单的关联 |

[Menu](../src/types/menu.ts) 的分组用 `children`，叶子用本地绝对路径，如 `/system/role`。`/auth/me` 与 `/menus` 使用相同的解析规则。每个节点须有安全整数 `id` 和非空 `title`，`path` 和 `icon` 可省略或为 `null`。叶子节点的 `children` 可省略，也可以返回 `null` 或 `[]`。若接口只返回权限编码，在 API 层映射到已有路径。图标名对应 [图标表](../src/config/menu.ts)。示例树使用数字 ID，如果项目用字符串，需一起调整 Menu、Role.menuIdList 和 [授权树](../src/views/role/FormModal.vue) 的键类型及叶子筛选逻辑，不要把长整型或带前导零的编号强转成数字。

[路由](../src/router/routes) 决定本版本能打开哪些页面。[权限处理](../src/utils/permission.ts) 过滤未知菜单，保留后端顺序。分组路由设置 `menuGroup: true` 后会进入该路径下首个获授权页面。详情访问归属和操作码见 [供应商示例](first-page.md)。接口访问控制始终由服务端执行。

角色记录上的 `builtIn`、`current` 和 `editable` 分别控制内置保护、当前角色标记和编辑入口。目标角色含操作者无权分配的菜单时，可返回 `editable: false`，避免用部分勾选结果覆盖完整授权。真实系统改权后按服务端会话策略通知刷新或重新登录。演示中的同页通知和跨标签页存储事件只有浏览器本地效果。

## 3. 适配业务模块

`GET /users` 的 `records` 中，每条 [UserRow](../src/types/user.ts) 可按下例返回。角色列优先读取 `roleName`，也支持 `role.name`。只返回 `roleId` 时表格无法显示角色名称。`builtIn` 标识内置用户，编辑时限制账号和角色变更。

```json
{
  "id": 21,
  "username": "worker21",
  "name": "李华",
  "roleId": 9,
  "roleName": "采购员",
  "builtIn": false
}
```

`GET /roles` 的 `records` 中，每条 [RoleRow](../src/types/role.ts) 可按下例返回。`menuIdList` 存放已授权的叶子菜单 ID，用于编辑时回显。

```json
{
  "id": 9,
  "name": "采购员",
  "description": "负责采购管理",
  "menuIdList": [101, 10201],
  "builtIn": false,
  "current": false,
  "editable": true
}
```

两张表默认展示 `name`，角色描述使用 `description`。如需独立的展示文本，可选提供 `displayName` 和角色的 `displayDescription`。编辑表单始终读取原始名称和描述。默认表单新增时不带 ID，更新时 URL 路径和请求体携带同一个 ID，删除时只在路径中传 ID。

- **请求与分页**　`http.get<T>` 等方法期望 `{ code, message?, data }`，成功码为 0。若返回 `msg` 或不同成功码，可用 `http.client.get<原始响应类型>` 取得 Axios 响应，在适配器中转换。列表统一成 `{ records, total, current? }`，传参由业务接口转换。保存时保留业务失败消息，`useRecordEditor` 只在成功后关窗。
- **个人资料**　`ProfileApi.fetchProfile()` 返回原始 `{ name, createTime?, updateTime? }`，时间为可选字符串。`updateProfile({ name?, avatar? })` 返回 `Result`。资料和头像保存后由个人页刷新当前身份，普通列表保存无需刷新会话。
- **用户与角色**　核对 `api/user.ts`、`api/role.ts`、`api/menu.ts`，同时调整查询类型、表格、表单和校验。示例的单角色 `roleId` 只属于用户管理。若已有多角色接口，编辑器改为多选并按接口提交。列表行 `UserRow` 和 `RoleRow` 必须带有效的数字 ID。更新和删除前由 [recordPath](../src/server/recordPath.ts) 检查主键。如果后端使用字符串 ID，请同步调整类型和路径校验，保留原值。
- **工作台和品牌**　[首页](../src/views/dashboard/index.vue) 默认只有欢迎区与快捷入口，可直接添加业务组件。品牌见 [APP_META](../src/config/meta.ts)，将 `github` 设为空字符串即可隐藏仓库链接。

## 4. 移除演示和验证

正式模式可以直接删除仓库根目录的 `demo/`，无需修改 `src`、路由或 Vite 配置。演示模式通过 [Vite Alias](../vite.config.ts) 替换五个 API 模块、登录页、首页、顶栏操作区和根组件，新增的业务接口仍走 HTTP。正式业务请使用默认命令。

```sh
pnpm check
pnpm test:e2e --workers=3
```

[浏览器用例](../tests/backend.e2e.ts) 在浏览器中拦截默认的 `/api` 请求，验证登录、刷新和授权等行为。修改接口约定后同步调整测试。真实后端仍需验证服务端授权、凭据失效和数据持久化。

若只需 Layout 和登录，可继续移除 `routes/system.ts`、`views/user`、`views/role` 及其专属 API。将业务页作为首页时，一并移除 `routes/dashboard.ts` 和 `views/dashboard`，保证后端至少返回一个有效菜单。个人资料通过账号入口访问，可独立保留。
