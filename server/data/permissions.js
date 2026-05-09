export const permissionTree = [
  {
    id: 'dashboard',
    name: '控制台',
    children: [
      { id: 'dashboard:view', name: '查看控制台' },
    ],
  },
  {
    id: 'system',
    name: '系统管理',
    children: [
      { id: 'user:read', name: '查看用户' },
      { id: 'user:write', name: '编辑用户' },
      { id: 'role:read', name: '查看角色' },
      { id: 'role:write', name: '编辑角色' },
      { id: 'menu:read', name: '查看菜单' },
      { id: 'menu:write', name: '编辑菜单' },
    ],
  },
  {
    id: 'ai',
    name: 'AI 服务管理',
    children: [
      { id: 'ai:provider:read', name: '查看供应商' },
      { id: 'ai:provider:manage', name: '管理供应商' },
      { id: 'ai:chat:test', name: '执行 AI 测试' },
      { id: 'ai:prompt:read', name: '查看 Prompt 模板' },
      { id: 'ai:prompt:manage', name: '管理 Prompt 模板' },
      { id: 'ai:binding:read', name: '查看场景绑定' },
      { id: 'ai:binding:manage', name: '管理场景绑定' },
      { id: 'ai:monitor:view', name: '查看监控概览' },
      { id: 'ai:log:view', name: '查看调用日志' },
    ],
  },
]

export const flattenPermissions = (nodes = permissionTree) =>
  nodes.flatMap(node => {
    if (!node.children?.length) {
      return [node.id]
    }
    return flattenPermissions(node.children)
  })
