// 应用配置
export const APP_CONFIG = {
  name: 'MES制造执行系统',
  version: '1.0.0',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  env: import.meta.env.MODE,
} as const

// API配置
export const API_CONFIG = {
  timeout: 30000,
  retryCount: 3,
  retryDelay: 1000,
} as const

// 路由配置
export const ROUTE_CONFIG = {
  basename: '/',
  authRoutes: ['/login', '/register'],
  publicRoutes: ['/login', '/register', '/forgot-password'],
} as const

// 主题配置
export const THEME_CONFIG = {
  primaryColor: '#1890ff',
  borderRadius: 6,
  compact: false,
} as const

// 本地存储键名
export const STORAGE_KEYS = {
  token: 'mes_token',
  user: 'mes_user',
  theme: 'mes_theme',
  language: 'mes_language',
} as const