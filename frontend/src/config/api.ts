// API端点配置
export const API_ENDPOINTS = {
  // 认证相关
  auth: {
    login: '/api/v1/auth/login',
    logout: '/api/v1/auth/logout',
    refresh: '/api/v1/auth/refresh',
    profile: '/api/v1/auth/profile',
  },
  
  // 用户管理
  users: {
    list: '/api/v1/users',
    detail: (id: string) => `/api/v1/users/${id}`,
    create: '/api/v1/users',
    update: (id: string) => `/api/v1/users/${id}`,
    delete: (id: string) => `/api/v1/users/${id}`,
  },
  
  // 物料管理
  materials: {
    list: '/api/v1/materials',
    detail: (id: string) => `/api/v1/materials/${id}`,
    create: '/api/v1/materials',
    update: (id: string) => `/api/v1/materials/${id}`,
    delete: (id: string) => `/api/v1/materials/${id}`,
    categories: '/api/v1/materials/categories',
    lowStock: '/api/v1/materials/low-stock',
  },
  
  // 生产管理
  production: {
    orders: {
      list: '/api/v1/production/orders',
      detail: (id: string) => `/api/v1/production/orders/${id}`,
      create: '/api/v1/production/orders',
      update: (id: string) => `/api/v1/production/orders/${id}`,
      delete: (id: string) => `/api/v1/production/orders/${id}`,
    },
    workOrders: {
      list: '/api/v1/production/work-orders',
      detail: (id: string) => `/api/v1/production/work-orders/${id}`,
      create: '/api/v1/production/work-orders',
      update: (id: string) => `/api/v1/production/work-orders/${id}`,
      delete: (id: string) => `/api/v1/production/work-orders/${id}`,
    },
    lines: '/api/v1/production/lines',
  },
  
  // 库存管理
  inventory: {
    stock: {
      list: '/api/v1/inventory/stock',
      detail: (id: string) => `/api/v1/inventory/stock/${id}`,
      update: (id: string) => `/api/v1/inventory/stock/${id}`,
    },
    transactions: {
      list: '/api/v1/inventory/transactions',
      create: '/api/v1/inventory/transactions',
    },
    warehouses: '/api/v1/inventory/warehouses',
  },
  
  // 质量管理
  quality: {
    inspections: {
      list: '/api/v1/quality/inspections',
      detail: (id: string) => `/api/v1/quality/inspections/${id}`,
      create: '/api/v1/quality/inspections',
      update: (id: string) => `/api/v1/quality/inspections/${id}`,
    },
    issues: '/api/v1/quality/issues',
    standards: '/api/v1/quality/standards',
  },
  
  // 出货管理
  shipments: {
    list: '/api/v1/shipments',
    detail: (id: string) => `/api/v1/shipments/${id}`,
    create: '/api/v1/shipments',
    update: (id: string) => `/api/v1/shipments/${id}`,
    delete: (id: string) => `/api/v1/shipments/${id}`,
  },
  
  // 报表
  reports: {
    production: '/api/v1/reports/production',
    quality: '/api/v1/reports/quality',
    inventory: '/api/v1/reports/inventory',
  },
  
  // 仪表板
  dashboard: {
    overview: '/api/v1/dashboard/overview',
    production: '/api/v1/dashboard/production',
    inventory: '/api/v1/dashboard/inventory',
    quality: '/api/v1/dashboard/quality',
  },
  
  // 系统
  system: {
    health: '/api/v1/health',
    metrics: '/api/v1/metrics',
  },
} as const