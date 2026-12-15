import type { TableColumnData } from '@arco-design/web-vue'

export const columns = [
  {
    title: '序号',
    dataIndex: 'id',
    slotName: 'id',
    align: 'center',
    width: 64,
  },
  {
    title: '用户账号',
    dataIndex: 'username',
    slotName: 'username',
    width: 210,
    ellipsis: true,
    tooltip: true,
  },
  {
    title: '用户名称',
    dataIndex: 'name',
    slotName: 'name',
    ellipsis: true,
    tooltip: true,
  },
  {
    title: '角色',
    dataIndex: 'roleId',
    slotName: 'roleId',
    width: 124,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    slotName: 'createTime',
    width: 168,
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    slotName: 'updateTime',
    width: 168,
  },
  {
    title: '操作',
    dataIndex: 'action',
    slotName: 'action',
    align: 'right',
    width: 136,
  },
] satisfies TableColumnData[]
