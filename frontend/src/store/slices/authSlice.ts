import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../api';
import type { UserInfo, LoginParams, LoginResult } from '../../types';

// 从localStorage获取token
const getStoredToken = (): string | null => {
  return localStorage.getItem('token');
};

const getStoredUser = (): UserInfo | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

// 异步thunks
export const login = createAsyncThunk(
  'auth/login',
  async (params: LoginParams, { rejectWithValue }) => {
    try {
      const res = await api.auth.login(params);
      // res 是 axios 响应，通过拦截器将 data 替换为后端返回的 data.data
      // 所以 res.data 就是 { access_token, refresh_token, token, token_type, user, expires_in }
      const loginData = res?.data;
      if (loginData && loginData.token) {
        // 保存token和用户信息到localStorage
        localStorage.setItem('token', loginData.token);
        localStorage.setItem('user', JSON.stringify(loginData.user));
        return loginData;
      } else {
        return rejectWithValue((loginData as any)?.message || '登录失败');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.auth.logout();
      // 清除localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    } catch (error: any) {
      // 即使API调用失败，也清除本地存储
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return rejectWithValue(error.message || '登出失败');
    }
  }
);

export const getProfile = createAsyncThunk(
  'auth/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.auth.getProfile();
      if (response.success && response.data) {
        // 更新localStorage中的用户信息
        localStorage.setItem('user', JSON.stringify(response.data));
        return response.data;
      } else {
        return rejectWithValue(response.message || '获取用户信息失败');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

// 定义状态类型
interface AuthState {
  user: UserInfo | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// 初始状态
const initialState: AuthState = {
  user: getStoredUser(),
  token: getStoredToken(),
  isAuthenticated: !!getStoredToken(),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    
    // 更新用户信息
    updateUser: (state, action: PayloadAction<Partial<UserInfo>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        // 更新localStorage
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    
    // 设置token（用于从其他地方设置）
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload);
    },
    
    // 清除认证状态（用于强制登出）
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
  },
  extraReducers: (builder) => {
    // login
    builder.addCase(login.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(login.fulfilled, (state, action: PayloadAction<LoginResult>) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.error = null;
    });
    builder.addCase(login.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // logout
    builder.addCase(logout.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(logout.fulfilled, (state) => {
      state.loading = false;
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    });
    builder.addCase(logout.rejected, (state, action) => {
      state.loading = false;
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = action.payload as string;
    });

    // getProfile
    builder.addCase(getProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getProfile.fulfilled, (state, action: PayloadAction<UserInfo>) => {
      state.loading = false;
      state.user = action.payload;
      state.error = null;
    });
    builder.addCase(getProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      // 如果获取用户信息失败，清除认证状态
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.user);
    });
  },
});

// 导出actions
export const { clearError, updateUser, setToken, clearAuth } = authSlice.actions;

// 导出selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.loading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;

// 导出权限检查函数
export const hasPermission = (permission: string) => (state: { auth: AuthState }) => {
  const user = state.auth.user;
  if (!user) return false;
  
  // 根据用户角色检查权限
  // 这里可以根据实际需求实现更复杂的权限检查
  const rolePermissions: Record<string, string[]> = {
    admin: ['*'], // 管理员有所有权限
    manager: [
      'material.view', 'material.manage',
      'production.view', 'production.manage',
      'inventory.view', 'inventory.manage',
      'quality.view', 'quality.manage',
      'report.view',
    ],
    operator: [
      'material.view',
      'production.view',
      'inventory.view',
      'quality.view',
    ],
  };
  
  const permissions = rolePermissions[user.role] || [];
  return permissions.includes('*') || permissions.includes(permission);
};

// 导出角色检查函数
export const isAdmin = (state: { auth: AuthState }) => {
  return state.auth.user?.role === 'admin';
};

export const isManager = (state: { auth: AuthState }) => {
  return state.auth.user?.role === 'manager';
};

export const isOperator = (state: { auth: AuthState }) => {
  return state.auth.user?.role === 'operator';
};

export default authSlice.reducer;