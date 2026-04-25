import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../api';
import type { ProductionOrder, PaginationParams, PaginationResult } from '../../types';

// 异步thunks
export const fetchProductionOrders = createAsyncThunk(
  'production/fetchProductionOrders',
  async (params: PaginationParams & { 
    search?: string; 
    status?: string;
    startDate?: string;
    endDate?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const result = await api.production.getProductionOrders(params);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchProductionOrderDetail = createAsyncThunk(
  'production/fetchProductionOrderDetail',
  async (id: number, { rejectWithValue }) => {
    try {
      const result = await api.production.getProductionOrderDetail(id);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const createProductionOrder = createAsyncThunk(
  'production/createProductionOrder',
  async (data: Partial<ProductionOrder>, { rejectWithValue }) => {
    try {
      const result = await api.production.createProductionOrder(data);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const updateProductionOrder = createAsyncThunk(
  'production/updateProductionOrder',
  async ({ id, data }: { id: number; data: Partial<ProductionOrder> }, { rejectWithValue }) => {
    try {
      const result = await api.production.updateProductionOrder(id, data);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const deleteProductionOrder = createAsyncThunk(
  'production/deleteProductionOrder',
  async (id: number, { rejectWithValue }) => {
    try {
      const result = await api.production.deleteProductionOrder(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const updateProductionOrderStatus = createAsyncThunk(
  'production/updateOrderStatus',
  async ({ id, status }: { id: number; status: string }, { rejectWithValue }) => {
    try {
      const result = await api.production.updateOrderStatus(id, status);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchProductionStatistics = createAsyncThunk(
  'production/fetchProductionStatistics',
  async (params?: { startDate?: string; endDate?: string }, { rejectWithValue }) => {
    try {
      const result = await api.production.getProductionStatistics(params);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

// 定义状态类型
interface ProductionState {
  orders: ProductionOrder[];
  currentOrder: ProductionOrder | null;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  statistics: any;
  loading: boolean;
  error: string | null;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
  updatingStatus: boolean;
}

// 初始状态
const initialState: ProductionState = {
  orders: [],
  currentOrder: null,
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
  statistics: null,
  loading: false,
  error: null,
  creating: false,
  updating: false,
  deleting: false,
  updatingStatus: false,
};

const productionSlice = createSlice({
  name: 'production',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    
    // 设置当前订单
    setCurrentOrder: (state, action: PayloadAction<ProductionOrder | null>) => {
      state.currentOrder = action.payload;
    },
    
    // 更新订单列表中的单个订单
    updateOrderInList: (state, action: PayloadAction<ProductionOrder>) => {
      const index = state.orders.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
    },
    
    // 从列表中删除订单
    removeOrderFromList: (state, action: PayloadAction<number>) => {
      state.orders = state.orders.filter(o => o.id !== action.payload);
      state.pagination.total -= 1;
    },
    
    // 重置状态
    resetProductionState: () => initialState,
    
    // 更新订单进度（模拟实时更新）
    updateOrderProgress: (state, action: PayloadAction<{ id: number; progress: number }>) => {
      const order = state.orders.find(o => o.id === action.payload.id);
      if (order) {
        order.progress = action.payload.progress;
      }
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder.progress = action.payload.progress;
      }
    },
  },
  extraReducers: (builder) => {
    // fetchProductionOrders
    builder.addCase(fetchProductionOrders.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProductionOrders.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false;
      const payload = action.payload;
      state.orders = payload.items || [];
      state.pagination = {
        page: payload.pagination?.page || 1,
        pageSize: payload.pagination?.per_page || 10,
        total: payload.pagination?.total || 0,
        totalPages: payload.pagination?.pages || 0,
      };
    });
    builder.addCase(fetchProductionOrders.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // fetchProductionOrderDetail
    builder.addCase(fetchProductionOrderDetail.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProductionOrderDetail.fulfilled, (state, action: PayloadAction<ProductionOrder>) => {
      state.loading = false;
      state.currentOrder = action.payload;
    });
    builder.addCase(fetchProductionOrderDetail.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // createProductionOrder
    builder.addCase(createProductionOrder.pending, (state) => {
      state.creating = true;
      state.error = null;
    });
    builder.addCase(createProductionOrder.fulfilled, (state, action: PayloadAction<ProductionOrder>) => {
      state.creating = false;
      // 添加到列表开头
      state.orders.unshift(action.payload);
      state.pagination.total += 1;
    });
    builder.addCase(createProductionOrder.rejected, (state, action) => {
      state.creating = false;
      state.error = action.payload as string;
    });

    // updateProductionOrder
    builder.addCase(updateProductionOrder.pending, (state) => {
      state.updating = true;
      state.error = null;
    });
    builder.addCase(updateProductionOrder.fulfilled, (state, action: PayloadAction<ProductionOrder>) => {
      state.updating = false;
      // 更新当前订单
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder = action.payload;
      }
      // 更新列表中的订单
      const index = state.orders.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
    });
    builder.addCase(updateProductionOrder.rejected, (state, action) => {
      state.updating = false;
      state.error = action.payload as string;
    });

    // deleteProductionOrder
    builder.addCase(deleteProductionOrder.pending, (state) => {
      state.deleting = true;
      state.error = null;
    });
    builder.addCase(deleteProductionOrder.fulfilled, (state, action: PayloadAction<number>) => {
      state.deleting = false;
      // 从列表中删除
      state.orders = state.orders.filter(o => o.id !== action.payload);
      state.pagination.total -= 1;
      // 如果删除的是当前订单，清空当前订单
      if (state.currentOrder?.id === action.payload) {
        state.currentOrder = null;
      }
    });
    builder.addCase(deleteProductionOrder.rejected, (state, action) => {
      state.deleting = false;
      state.error = action.payload as string;
    });

    // updateProductionOrderStatus
    builder.addCase(updateProductionOrderStatus.pending, (state) => {
      state.updatingStatus = true;
      state.error = null;
    });
    builder.addCase(updateProductionOrderStatus.fulfilled, (state, action: PayloadAction<ProductionOrder>) => {
      state.updatingStatus = false;
      // 更新当前订单
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder = action.payload;
      }
      // 更新列表中的订单
      const index = state.orders.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
    });
    builder.addCase(updateProductionOrderStatus.rejected, (state, action) => {
      state.updatingStatus = false;
      state.error = action.payload as string;
    });

    // fetchProductionStatistics
    builder.addCase(fetchProductionStatistics.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProductionStatistics.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.statistics = action.payload;
    });
    builder.addCase(fetchProductionStatistics.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

// 导出actions
export const {
  clearError,
  setCurrentOrder,
  updateOrderInList,
  removeOrderFromList,
  resetProductionState,
  updateOrderProgress,
} = productionSlice.actions;

// 导出selectors
export const selectProductionOrders = (state: { production: ProductionState }) => state.production.orders;
export const selectCurrentProductionOrder = (state: { production: ProductionState }) => state.production.currentOrder;
export const selectProductionPagination = (state: { production: ProductionState }) => state.production.pagination;
export const selectProductionStatistics = (state: { production: ProductionState }) => state.production.statistics;
export const selectProductionLoading = (state: { production: ProductionState }) => state.production.loading;
export const selectProductionError = (state: { production: ProductionState }) => state.production.error;
export const selectProductionCreating = (state: { production: ProductionState }) => state.production.creating;
export const selectProductionUpdating = (state: { production: ProductionState }) => state.production.updating;
export const selectProductionDeleting = (state: { production: ProductionState }) => state.production.deleting;
export const selectProductionUpdatingStatus = (state: { production: ProductionState }) => state.production.updatingStatus;

// 导出计算selectors
export const selectProductionOrderById = (id: number) => (state: { production: ProductionState }) => {
  return state.production.orders.find(o => o.id === id) || state.production.currentOrder;
};

export const selectProductionStats = (state: { production: ProductionState }) => {
  const orders = state.production.orders;
  return {
    total: orders.length,
    totalQuantity: orders.reduce((sum, o) => sum + o.quantity, 0),
    completed: orders.filter(o => o.status === 'COMPLETED').length,
    inProgress: orders.filter(o => o.status === 'IN_PROGRESS').length,
    planned: orders.filter(o => o.status === 'PLANNED').length,
    cancelled: orders.filter(o => o.status === 'CANCELLED').length,
    completionRate: orders.length > 0 
      ? Math.round((orders.filter(o => o.status === 'COMPLETED').length / orders.length) * 100) 
      : 0,
    todayOrders: orders.filter(o => {
      const today = new Date().toISOString().split('T')[0];
      return o.created_at.startsWith(today);
    }).length,
    statusDistribution: (() => {
      const statusCount: Record<string, number> = {};
      orders.forEach(o => { statusCount[o.status] = (statusCount[o.status] || 0) + 1; });
      return Object.entries(statusCount).map(([status, count]) => ({ status, count }));
    })(),
  };
};

export const selectOrdersByStatus = (status: string) => (state: { production: ProductionState }) => {
  return state.production.orders.filter(o => o.status === status);
};

export const selectUrgentOrders = (state: { production: ProductionState }) => {
  return state.production.orders.filter(o => o.priority === 'URGENT' && o.status !== 'COMPLETED');
};

export default productionSlice.reducer;