import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import appReducer from './slices/appSlice';
import materialReducer from './slices/materialSlice';
import productionReducer from './slices/productionSlice';
import dashboardReducer from './slices/dashboardSlice';

// 配置store
export const store = configureStore({
  reducer: {
    auth: authReducer,
    app: appReducer,
    material: materialReducer,
    production: productionReducer,
    dashboard: dashboardReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // 忽略非序列化的值，如Date对象
        ignoredActions: ['auth/login/fulfilled', 'auth/getProfile/fulfilled'],
        ignoredPaths: ['auth.user.created_at', 'material.materials.created_at'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// 导出类型
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// 导出store实例
export default store;