import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../api';
import type { DashboardData } from '../../types';

// 异步thunks
export const fetchDashboardData = createAsyncThunk(
  'dashboard/fetchDashboardData',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.dashboard.getOverview();
      // request.ts 拦截器已经返回 response.data = 后端返回的data.data
      // 对于 axios Response: response.data 就是后端返回的payload
      // 对于加工后的: response 本身可能就是payload
      const data = response.data || response;
      if (data && typeof data === 'object') {
        return data;
      }
      return rejectWithValue('响应数据格式异常');
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchProductionChartData = createAsyncThunk(
  'dashboard/fetchProductionChartData',
  async (params?: { period?: 'day' | 'week' | 'month' | 'year'; startDate?: string; endDate?: string }, { rejectWithValue }) => {
    try {
      const response = await api.dashboard.getProductionChartData(params);
      const data = response.data || response;
      if (data && typeof data === 'object') {
        return data;
      }
      return rejectWithValue('获取生产图表数据失败');
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchInventoryChartData = createAsyncThunk(
  'dashboard/fetchInventoryChartData',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.dashboard.getInventoryChartData();
      const data = response.data || response;
      if (data && typeof data === 'object') {
        return data;
      }
      return rejectWithValue('获取库存图表数据失败');
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchQualityChartData = createAsyncThunk(
  'dashboard/fetchQualityChartData',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.dashboard.getQualityChartData();
      const data = response.data || response;
      if (data && typeof data === 'object') {
        return data;
      }
      return rejectWithValue('获取质量图表数据失败');
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

// 定义状态类型
interface DashboardState {
  overview: DashboardData | null;
  productionChartData: any;
  inventoryChartData: any;
  qualityChartData: any;
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  lastUpdated: string | null;
}

// 初始状态
const initialState: DashboardState = {
  overview: null,
  productionChartData: null,
  inventoryChartData: null,
  qualityChartData: null,
  loading: false,
  error: null,
  refreshing: false,
  lastUpdated: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    
    // 开始刷新
    startRefresh: (state) => {
      state.refreshing = true;
    },
    
    // 结束刷新
    endRefresh: (state) => {
      state.refreshing = false;
    },
    
    // 更新最后更新时间
    updateLastUpdated: (state) => {
      state.lastUpdated = new Date().toISOString();
    },
    
    // 重置状态
    resetDashboardState: () => initialState,
    
    // 模拟实时数据更新
    updateRealTimeData: (state, action: PayloadAction<Partial<DashboardData>>) => {
      if (state.overview) {
        state.overview = {
          ...state.overview,
          ...action.payload,
        };
        state.lastUpdated = new Date().toISOString();
      }
    },
  },
  extraReducers: (builder) => {
    // fetchDashboardData
    builder.addCase(fetchDashboardData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchDashboardData.fulfilled, (state, action: PayloadAction<DashboardData>) => {
      state.loading = false;
      state.overview = action.payload;
      state.lastUpdated = new Date().toISOString();
      state.refreshing = false;
    });
    builder.addCase(fetchDashboardData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      state.refreshing = false;
    });

    // fetchProductionChartData
    builder.addCase(fetchProductionChartData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProductionChartData.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.productionChartData = action.payload;
    });
    builder.addCase(fetchProductionChartData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // fetchInventoryChartData
    builder.addCase(fetchInventoryChartData.pending, (state) => {
      state.loading = true;
      error: null;
    });
    builder.addCase(fetchInventoryChartData.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.inventoryChartData = action.payload;
    });
    builder.addCase(fetchInventoryChartData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // fetchQualityChartData
    builder.addCase(fetchQualityChartData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchQualityChartData.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.qualityChartData = action.payload;
    });
    builder.addCase(fetchQualityChartData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

// 导出actions
export const {
  clearError,
  startRefresh,
  endRefresh,
  updateLastUpdated,
  resetDashboardState,
  updateRealTimeData,
} = dashboardSlice.actions;

// 导出selectors
export const selectDashboardOverview = (state: { dashboard: DashboardState }) => state.dashboard.overview;
export const selectProductionChartData = (state: { dashboard: DashboardState }) => state.dashboard.productionChartData;
export const selectInventoryChartData = (state: { dashboard: DashboardState }) => state.dashboard.inventoryChartData;
export const selectQualityChartData = (state: { dashboard: DashboardState }) => state.dashboard.qualityChartData;
export const selectDashboardLoading = (state: { dashboard: DashboardState }) => state.dashboard.loading;
export const selectDashboardError = (state: { dashboard: DashboardState }) => state.dashboard.error;
export const selectDashboardRefreshing = (state: { dashboard: DashboardState }) => state.dashboard.refreshing;
export const selectDashboardLastUpdated = (state: { dashboard: DashboardState }) => state.dashboard.lastUpdated;

// 导出计算selectors (适配后端实际返回格式)
export const selectKeyMetrics = (state: { dashboard: DashboardState }) => {
  const overview = state.dashboard.overview;
  if (!overview) return null;
  
  const prod = overview.production || {};
  const inv = overview.inventory || {};
  const qual = overview.quality || {};
  const alerts = overview.alerts || {};
  
  return [
    {
      title: '今日产量',
      value: prod.today_production || 0,
      change: prod.production_change ? `${prod.production_change > 0 ? '+' : ''}${prod.production_change.toFixed(1)}%` : '0%',
      icon: '📊',
      color: '#1890ff',
      detail: `在制订单: ${prod.active_orders || 0} | 设备效率: ${prod.equipment_efficiency || 0}%`,
    },
    {
      title: '物料总数',
      value: inv.total_materials || 0,
      change: '',
      icon: '📦',
      color: '#52c41a',
      detail: `库存价值: ¥${(inv.inventory_value || 0).toFixed(2)}`,
    },
    {
      title: '质量合格率',
      value: `${(qual.today_yield_rate || 0).toFixed(1)}%`,
      change: '',
      icon: '✅',
      color: '#faad14',
      detail: `本周良品率: ${(qual.week_yield_rate || 0).toFixed(1)}%`,
    },
    {
      title: '低库存物料',
      value: inv.low_stock_materials || 0,
      change: '',
      icon: '⚠️',
      color: '#f5222d',
      detail: `物料短缺: ${alerts.material_shortage || 0} | 交期风险: ${alerts.delivery_risk || 0}`,
    },
  ];
};

export const selectProductionCompletionRate = (state: { dashboard: DashboardState }) => {
  const overview = state.dashboard.overview;
  if (!overview?.production?.today_production) return 0;
  return Math.min(Math.round(overview.production.today_production / 100), 100);
};

export const selectLowStockMaterialsCount = (state: { dashboard: DashboardState }) => {
  return state.dashboard.overview?.inventory?.low_stock_materials || 0;
};

export const selectQualityPassRate = (state: { dashboard: DashboardState }) => {
  return Math.round(state.dashboard.overview?.quality?.today_yield_rate || 0);
};

export const selectSystemHealth = (state: { dashboard: DashboardState }) => {
  const overview = state.dashboard.overview;
  if (!overview) return { status: 'unknown', message: '数据加载中...', icon: '⏳', color: '#999' };
  
  const inv = overview.inventory || {};
  const prod = overview.production || {};
  const qual = overview.quality || {};
  const alerts = overview.alerts || {};
  
  const issues = [];
  if (alerts.material_shortage > 0) {
    issues.push(`${alerts.material_shortage}个物料短缺`);
  }
  if (alerts.delivery_risk > 0) {
    issues.push(`${alerts.delivery_risk}个订单交期风险`);
  }
  if (alerts.quality_alerts > 0) {
    issues.push(`${alerts.quality_alerts}个质量预警`);
  }
  
  if (issues.length === 0) {
    return {
      status: 'healthy',
      message: '系统运行正常',
      icon: '✅',
      color: '#52c41a',
    };
  } else if (issues.length <= 2) {
    return {
      status: 'warning',
      message: `需要注意: ${issues.join('; ')}`,
      icon: '⚠️',
      color: '#faad14',
    };
  } else {
    return {
      status: 'critical',
      message: `需要立即处理: ${issues.join('; ')}`,
      icon: '🚨',
      color: '#f5222d',
    };
  }
};

export const selectRecentProductionTrend = (state: { dashboard: DashboardState }) => {
  const progress = state.dashboard.overview?.production?.production_progress;
  if (!progress || progress.length === 0) return [];
  return progress.map((item: any) => ({
    date: item.planned_end_date?.substring(0, 10) || 'N/A',
    orders: item.progress_percentage,
    quantity: item.completed_quantity,
  }));
};

export const selectDefectCategories = (state: { dashboard: DashboardState }) => {
  const issues = state.dashboard.overview?.quality?.quality_issues;
  if (!issues) return [];
  const result = [];
  if (issues.fail > 0) result.push({ category: '不合格', percentage: issues.fail });
  if (issues.pass > 0) result.push({ category: '合格', percentage: issues.pass });
  return result;
};

export const selectMaterialCategories = (state: { dashboard: DashboardState }) => {
  const inv = state.dashboard.overview?.inventory;
  if (!inv) return [];
  return [
    { category: '物料种类', quantity: inv.total_materials || 0 },
    { category: '低库存', quantity: inv.low_stock_materials || 0 },
  ];
};

export const selectInventoryAging = (state: { dashboard: DashboardState }) => {
  return [];
};

export default dashboardSlice.reducer;