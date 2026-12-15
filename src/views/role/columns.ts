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
    title: '角色名称',
    dataIndex: 'name',
    slotName: 'name',
    width: 184,
  },
  {
    title: '角色描述',
    dataIndex: 'description',
    slotName: 'description',
    ellipsis: true,
    tooltip: true,
  },
  {
    title: '授权页面',
    dataIndex: 'menuIdList',
    slotName: 'menuIdList',
    width: 112,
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
