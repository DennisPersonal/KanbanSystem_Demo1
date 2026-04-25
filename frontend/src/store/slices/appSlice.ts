import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '@/config'

// 主题类型
export type ThemeMode = 'light' | 'dark'

// 语言类型
export type Language = 'zh-CN' | 'en-US'

// 初始状态
interface AppState {
  theme: ThemeMode
  language: Language
  collapsed: boolean // 侧边栏是否折叠
  loading: boolean // 全局加载状态
  notifications: Array<{
    id: string
    type: 'success' | 'error' | 'info' | 'warning'
    message: string
    description?: string
    timestamp: number
  }>
}

const initialState: AppState = {
  theme: (localStorage.getItem(STORAGE_KEYS.theme) as ThemeMode) || 'light',
  language: (localStorage.getItem(STORAGE_KEYS.language) as Language) || 'zh-CN',
  collapsed: false,
  loading: false,
  notifications: [],
}

// 创建slice
const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    // 切换主题
    toggleTheme: (state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light'
      state.theme = newTheme
      localStorage.setItem(STORAGE_KEYS.theme, newTheme)
    },
    
    // 设置主题
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload
      localStorage.setItem(STORAGE_KEYS.theme, action.payload)
    },
    
    // 切换语言
    toggleLanguage: (state) => {
      const newLanguage = state.language === 'zh-CN' ? 'en-US' : 'zh-CN'
      state.language = newLanguage
      localStorage.setItem(STORAGE_KEYS.language, newLanguage)
    },
    
    // 设置语言
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload
      localStorage.setItem(STORAGE_KEYS.language, action.payload)
    },
    
    // 切换侧边栏折叠状态
    toggleCollapsed: (state) => {
      state.collapsed = !state.collapsed
    },
    
    // 设置侧边栏折叠状态
    setCollapsed: (state, action: PayloadAction<boolean>) => {
      state.collapsed = action.payload
    },
    
    // 设置全局加载状态
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    
    // 添加通知
    addNotification: (state, action: PayloadAction<{
      type: 'success' | 'error' | 'info' | 'warning'
      message: string
      description?: string
    }>) => {
      const notification = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        ...action.payload,
      }
      state.notifications.unshift(notification)
      
      // 限制通知数量
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50)
      }
    },
    
    // 移除通知
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        notification => notification.id !== action.payload
      )
    },
    
    // 清除所有通知
    clearNotifications: (state) => {
      state.notifications = []
    },
    
    // 清除过期通知（30天前）
    clearExpiredNotifications: (state) => {
      const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
      state.notifications = state.notifications.filter(
        notification => notification.timestamp > thirtyDaysAgo
      )
    },
  },
})

// 导出actions
export const {
  toggleTheme,
  setTheme,
  toggleLanguage,
  setLanguage,
  toggleCollapsed,
  setCollapsed,
  setLoading,
  addNotification,
  removeNotification,
  clearNotifications,
  clearExpiredNotifications,
} = appSlice.actions

// 导出reducer
export default appSlice.reducer