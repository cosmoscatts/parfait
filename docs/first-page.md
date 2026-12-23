# 第一个业务页 · 供应商管理

从 [角色页](../src/views/role/index.vue) 借用查询、表格和弹窗的写法。供应商用字符串编号 `001`，有名称和状态。采购员能维护供应商，访客能看列表和详情。这个练习使用虚构接口，仓库默认演示不包含供应商模块。

## 1. 约定接口

假定 `VITE_BASE_API_URL=/api`。接口统一返回 `{ code, message?, data }`，成功码为 0。以下路径省略 `/api`。

| 请求                    | 入参或返回                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| `GET /suppliers`        | `pageNo` 从 1 开始，`size` 为每页条数，可传 `name` 和 `status`。返回 `data: { list, total }` |
| `GET /suppliers/001`    | 返回 `data: { supplierCode: '001', name: '企业1', status: '启用' }`                          |
| `POST /suppliers`       | 提交编号、名称和状态，新增记录排在第一页                                                     |
| `PUT /suppliers/001`    | 提交修改后的记录，编辑时锁定编号                                                             |
| `DELETE /suppliers/001` | 被订单引用时返回 `{ code: 1, message: '已被订单引用', data: null }`                          |

在 `src/server/api/supplier.ts` 处理差异。请求失败可能没有数据，先检查业务码，再读取列表。

```ts
import type { PageData, Pagination, Result } from '~/types'
import { http } from '~/utils/request'

export interface Supplier {
  supplierCode: string
  name: string
  status: string
}

export interface SupplierQuery extends Partial<Pagination> {
  name?: string
  status?: string
}

interface SupplierPageData {
  list: Supplier[]
  total: number
}

function itemUrl(code: string) {
  return '/suppliers/' + encodeURIComponent(code)
}

export const SupplierApi = {
  async list({ current, pageSize, name, status }: SupplierQuery): Promise<Result<PageData<Supplier> | null>> {
    const { code, message, data } = await http.get<SupplierPageData | null>('/suppliers', {
      pageNo: current,
      size: pageSize,
      name,
      status,
    })
    if (code !== 0 || !data) return { code, message, data: null }
    return { code, data: { records: data.list, total: data.total } }
  },
  detail: (code: string) => http.get<Supplier | null>(itemUrl(code)),
  add: (body: Supplier) => http.post('/suppliers', body),
  edit: (body: Supplier) => http.put(itemUrl(body.supplierCode), body),
  remove: (code: string) => http.delete(itemUrl(code)),
}
```

## 2. 注册页面并分配权限

新建 `src/router/routes/supplier.ts`，路由模块会自动加载。

```ts
import { BASE_LAYOUT } from '~/router/constants'

export default {
  path: '/suppliers',
  component: BASE_LAYOUT,
  children: [
    {
      path: '',
      name: 'SupplierPage',
      component: () => import('~/views/supplier/index.vue'),
      meta: { title: '供应商管理', requiresAuth: true, cached: true },
    },
    {
      path: ':code',
      name: 'SupplierDetailPage',
      component: () => import('~/views/supplier/Detail.vue'),
      meta: {
        title: '供应商详情',
        requiresAuth: true,
        accessMenu: '/suppliers',
        activeMenu: '/suppliers',
      },
    },
  ],
}
```

随版本在后端菜单表预置“采购 → 档案 → 供应商管理”，叶子路径为 `/suppliers`。管理员在角色页勾选该菜单，再给用户分配角色。详情沿用列表授权，不单独入菜单。`activeMenu` 只控制高亮。若详情还要求单独的操作码，在详情路由的 `meta.action` 写入约定的码。

本地练习可用测试夹具向 [会话](backend.md) 提供以下数据。只读账号的 `actions` 为 `[]`，无权账号只返回其他已授权菜单。单独添加路由不会让默认演示账号看到新页面。

```json
{
  "subject": "00021",
  "user": { "displayName": "李华", "subtitle": "职员 / 采购员" },
  "menus": [
    {
      "id": 10,
      "title": "采购",
      "children": [
        {
          "id": 11,
          "title": "档案",
          "children": [
            { "id": 12, "title": "供应商管理", "path": "/suppliers" }
          ]
        }
      ]
    }
  ],
  "actions": ["supplier:write", "supplier:delete"]
}
```

## 3. 组装页面

在 `src/views/supplier/index.vue` 的 `<script setup lang="ts">` 中组织查询和保存。Vue 和项目组合式函数已自动导入，业务 API 显式导入。

```vue
<script setup lang="ts">
import { t } from '~/i18n'
import { type Supplier, SupplierApi, type SupplierQuery } from '~/server/api/supplier'

defineOptions({ name: 'SupplierPage' })

const query = ref<SupplierQuery>({ name: '', status: '' })
const { records, pagination, loading, search, loadPage, changePageSize }
  = usePagedList<Supplier, SupplierQuery>(SupplierApi.list)
const { saving, modalVisible, submit } = useRecordEditor()
const { hasPermission } = useActionPermission()

function resetQuery() {
  query.value = { name: '', status: '' }
  return search(query.value)
}

async function save(body: Supplier, adding: boolean) {
  const send = adding ? SupplierApi.add : SupplierApi.edit
  if (await submit(() => send(body), t('保存成功'))) {
    await loadPage(adding ? 1 : pagination.current)
  }
}

async function remove(code: string) {
  if (await submit(() => SupplierApi.remove(code), t('删除成功'))) {
    await loadPage(pagination.current)
  }
}

search(query.value)
</script>
```

| 文件                                                    | 接线要点                                                                                                                                                                                                                               |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [SearchForm.vue 范例](../src/views/role/SearchForm.vue) | 用 `defineModel<SupplierQuery>({ required: true })` 绑定名称、状态。父页用 `v-model="query" @search="search(query)" @reset="resetQuery"`。子组件挂载时不发请求                                                                         |
| [columns.ts 范例](../src/views/role/columns.ts)         | 保留编号、名称、状态、操作列。表格使用 `row-key="supplierCode"`、`:data="records"`、`:loading="loading"`、`:pagination="pagination"`、`@page-change="loadPage"` 和 `@page-size-change="changePageSize"`                                |
| [FormModal.vue 范例](../src/views/role/FormModal.vue)   | `v-model:visible="modalVisible"`，提交中使用 `saving`。编辑时复制原记录，校验后调用 `save`。失败保留弹窗和草稿。删除需确认后调用 `remove`                                                                                              |
| `index.vue` 操作区                                      | 新增和编辑按钮用 `v-if="hasPermission('supplier:write')"`，删除按钮用 `v-if="hasPermission('supplier:delete')"`。服务端独立校验每个写接口                                                                                              |
| `Detail.vue`                                            | 组件名 `SupplierDetailPage`。列表用命名路由传 `params: { code: record.supplierCode }`。详情监听 `route.params.code` 并立即请求，校验字符串后调用 `SupplierApi.detail`。处理业务错误、请求异常和快速切换编号。返回入口指向 `/suppliers` |
| [英文词条](../src/i18n/en.ts)                           | 补齐页面标题、表头、按钮和校验消息，保持 `t` 的键类型有效。供应商名称原样显示                                                                                                                                                          |

分页沿用上次**提交**的筛选条件。新查询从第一页开始，旧请求不会覆盖新结果。删除末页最后一条后，如果服务端已返回有效页，把页码映射到 `data.current`。若仍返回越界空页，`usePagedList` 最多补查一次。

## 4. 可直接交给 AI 的任务

> 阅读 AGENTS.md 和 docs/first-page.md，按这里的接口与会话样本实现供应商列表、查询、重置、新增、编辑、确认删除和可直接访问的详情。沿用角色页的交互，去掉角色专属逻辑。使用测试夹具提供接口和两种身份，不修改默认演示授权、Layout、认证 Store 或守卫。用 11 条数据验证翻页，编号从 001 到 011，最后一条停用。模拟名称为空时保存失败、001 被订单引用时删除失败，验证错误提示、草稿和记录保留。只读账号能刷新 #/suppliers/001，不能看到写操作。补充测试并执行 pnpm check 和基于最新构建的浏览器测试，报告改动文件、检查结果和未验证项。

验收时再撤掉供应商菜单，保留另一个可访问页面，确认直达详情进入 403。检查请求参数仍为 `001`，会话失效返回登录页。若要比较 AI 开发成本，使用相同模型和夹具，在独立上下文中分别记录首次检查结果、人工纠正次数、无关改动、耗时及可获得的 Token 数。
