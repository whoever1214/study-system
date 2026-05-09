export const menus = [
  {
    id: 1,
    name: '首页',
    path: '/admin/dashboard',
    icon: 'Odometer',
    parentId: null,
    order: 1,
    permission: 'dashboard:view',
  },
  {
    id: 2,
    name: '系统管理',
    path: null,
    icon: 'Setting',
    parentId: null,
    order: 10,
    permission: '',
  },
  { id: 21, name: '用户管理', path: '/admin/system/user', icon: 'User', parentId: 2, order: 1, permission: 'user:read' },
  { id: 22, name: '角色管理', path: '/admin/system/role', icon: 'Key', parentId: 2, order: 2, permission: 'role:read' },
  { id: 23, name: '菜单管理', path: '/admin/system/menu', icon: 'Menu', parentId: 2, order: 3, permission: 'menu:read' },
  {
    id: 3,
    name: 'AI服务管理',
    path: null,
    icon: 'Cpu',
    parentId: null,
    order: 20,
    permission: '',
  },
  { id: 31, name: 'API Keys', path: '/admin/settings/api-keys', icon: 'Connection', parentId: 3, order: 1, permission: 'ai:provider:read' },
  { id: 32, name: 'Prompt 模板', path: '/admin/ai/prompt', icon: 'Document', parentId: 3, order: 2, permission: 'ai:prompt:read' },
  { id: 33, name: '场景绑定', path: '/admin/ai/binding', icon: 'Share', parentId: 3, order: 3, permission: 'ai:binding:read' },
  { id: 34, name: 'AI 监控', path: '/admin/ai/monitor', icon: 'DataAnalysis', parentId: 3, order: 4, permission: 'ai:monitor:view' },
  { id: 35, name: '调用日志', path: '/admin/ai/log', icon: 'List', parentId: 3, order: 5, permission: 'ai:log:view' },
  { id: 36, name: 'AI 测试', path: '/admin/ai/chat', icon: 'ChatDotRound', parentId: 3, order: 6, permission: 'ai:chat:test' },
]

let nextMenuId = 50

const sortMenus = items => [...items].sort((a, b) => (a.order || 0) - (b.order || 0))

export const buildMenuTree = () => {
  const sortedMenus = sortMenus(menus)
  const nodeMap = new Map(
    sortedMenus.map(menu => [
      menu.id,
      {
        ...menu,
        children: [],
      },
    ])
  )

  const roots = []

  for (const menu of sortedMenus) {
    const node = nodeMap.get(menu.id)
    if (menu.parentId == null) {
      roots.push(node)
      continue
    }

    const parent = nodeMap.get(menu.parentId)
    if (parent) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  }

  return roots.map(node => ({
    ...node,
    ...(node.children.length === 0 ? { children: undefined } : { children: sortMenus(node.children) }),
  }))
}

export const createMenu = (menuData) => {
  const menu = {
    id: nextMenuId++,
    name: menuData.name,
    path: menuData.path ?? null,
    icon: menuData.icon ?? '',
    parentId: menuData.parentId ?? null,
    order: menuData.order ?? 0,
    permission: menuData.permission ?? '',
    createTime: new Date().toISOString()
  }
  menus.push(menu)
  return menu
}

export const updateMenu = (id, menuData) => {
  const index = menus.findIndex(m => m.id === parseInt(id))
  if (index === -1) return null
  menus[index] = {
    ...menus[index],
    ...(menuData.name !== undefined ? { name: menuData.name } : {}),
    ...(menuData.path !== undefined ? { path: menuData.path } : {}),
    ...(menuData.icon !== undefined ? { icon: menuData.icon } : {}),
    ...(menuData.parentId !== undefined ? { parentId: menuData.parentId } : {}),
    ...(menuData.order !== undefined ? { order: menuData.order } : {}),
    ...(menuData.permission !== undefined ? { permission: menuData.permission } : {}),
  }
  return menus[index]
}

export const deleteMenu = (id) => {
  const index = menus.findIndex(m => m.id === parseInt(id))
  if (index === -1) return false
  menus.splice(index, 1)
  return true
}

export const findMenuById = (id) => menus.find(m => m.id === parseInt(id))
