import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../api';
import type { Material, PaginationParams, PaginationResult } from '../../types';

// 异步thunks
export const fetchMaterials = createAsyncThunk(
  'material/fetchMaterials',
  async (params: PaginationParams & { search?: string; status?: string } = {}, { rejectWithValue }) => {
    try {
      const result = await api.material.getMaterials(params);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchMaterialDetail = createAsyncThunk(
  'material/fetchMaterialDetail',
  async (id: number, { rejectWithValue }) => {
    try {
      const result = await api.material.getMaterialDetail(id);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const createMaterial = createAsyncThunk(
  'material/createMaterial',
  async (data: Partial<Material>, { rejectWithValue }) => {
    try {
      const result = await api.material.createMaterial(data);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const updateMaterial = createAsyncThunk(
  'material/updateMaterial',
  async ({ id, data }: { id: number; data: Partial<Material> }, { rejectWithValue }) => {
    try {
      const result = await api.material.updateMaterial(id, data);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const deleteMaterial = createAsyncThunk(
  'material/deleteMaterial',
  async (id: number, { rejectWithValue }) => {
    try {
      const result = await api.material.deleteMaterial(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

export const fetchLowStockMaterials = createAsyncThunk(
  'material/fetchLowStockMaterials',
  async (_, { rejectWithValue }) => {
    try {
      const result = await api.material.getLowStockMaterials();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

// 定义状态类型
interface MaterialState {
  materials: Material[];
  currentMaterial: Material | null;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  lowStockMaterials: Material[];
  loading: boolean;
  error: string | null;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
}

// 初始状态
const initialState: MaterialState = {
  materials: [],
  currentMaterial: null,
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
  lowStockMaterials: [],
  loading: false,
  error: null,
  creating: false,
  updating: false,
  deleting: false,
};

const materialSlice = createSlice({
  name: 'material',
  initialState,
  reducers: {
    // 清除错误
    clearError: (state) => {
      state.error = null;
    },
    
    // 设置当前物料
    setCurrentMaterial: (state, action: PayloadAction<Material | null>) => {
      state.currentMaterial = action.payload;
    },
    
    // 更新物料列表中的单个物料
    updateMaterialInList: (state, action: PayloadAction<Material>) => {
      const index = state.materials.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.materials[index] = action.payload;
      }
    },
    
    // 从列表中删除物料
    removeMaterialFromList: (state, action: PayloadAction<number>) => {
      state.materials = state.materials.filter(m => m.id !== action.payload);
      state.pagination.total -= 1;
    },
    
    // 重置状态
    resetMaterialState: () => initialState,
  },
  extraReducers: (builder) => {
    // fetchMaterials
    builder.addCase(fetchMaterials.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchMaterials.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false;
      const payload = action.payload;
      state.materials = payload.items || [];
      state.pagination = {
        page: payload.pagination?.page || 1,
        pageSize: payload.pagination?.per_page || 10,
        total: payload.pagination?.total || 0,
        totalPages: payload.pagination?.pages || 0,
      };
    });
    builder.addCase(fetchMaterials.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // fetchMaterialDetail
    builder.addCase(fetchMaterialDetail.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchMaterialDetail.fulfilled, (state, action: PayloadAction<Material>) => {
      state.loading = false;
      state.currentMaterial = action.payload;
    });
    builder.addCase(fetchMaterialDetail.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // createMaterial
    builder.addCase(createMaterial.pending, (state) => {
      state.creating = true;
      state.error = null;
    });
    builder.addCase(createMaterial.fulfilled, (state, action: PayloadAction<Material>) => {
      state.creating = false;
      // 添加到列表开头
      state.materials.unshift(action.payload);
      state.pagination.total += 1;
    });
    builder.addCase(createMaterial.rejected, (state, action) => {
      state.creating = false;
      state.error = action.payload as string;
    });

    // updateMaterial
    builder.addCase(updateMaterial.pending, (state) => {
      state.updating = true;
      state.error = null;
    });
    builder.addCase(updateMaterial.fulfilled, (state, action: PayloadAction<Material>) => {
      state.updating = false;
      // 更新当前物料
      if (state.currentMaterial?.id === action.payload.id) {
        state.currentMaterial = action.payload;
      }
      // 更新列表中的物料
      const index = state.materials.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.materials[index] = action.payload;
      }
    });
    builder.addCase(updateMaterial.rejected, (state, action) => {
      state.updating = false;
      state.error = action.payload as string;
    });

    // deleteMaterial
    builder.addCase(deleteMaterial.pending, (state) => {
      state.deleting = true;
      state.error = null;
    });
    builder.addCase(deleteMaterial.fulfilled, (state, action: PayloadAction<number>) => {
      state.deleting = false;
      // 从列表中删除
      state.materials = state.materials.filter(m => m.id !== action.payload);
      state.pagination.total -= 1;
      // 如果删除的是当前物料，清空当前物料
      if (state.currentMaterial?.id === action.payload) {
        state.currentMaterial = null;
      }
    });
    builder.addCase(deleteMaterial.rejected, (state, action) => {
      state.deleting = false;
      state.error = action.payload as string;
    });

    // fetchLowStockMaterials
    builder.addCase(fetchLowStockMaterials.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchLowStockMaterials.fulfilled, (state, action: PayloadAction<Material[]>) => {
      state.loading = false;
      state.lowStockMaterials = action.payload;
    });
    builder.addCase(fetchLowStockMaterials.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

// 导出actions
export const {
  clearError,
  setCurrentMaterial,
  updateMaterialInList,
  removeMaterialFromList,
  resetMaterialState,
} = materialSlice.actions;

// 导出selectors
export const selectMaterials = (state: { material: MaterialState }) => state.material.materials;
export const selectCurrentMaterial = (state: { material: MaterialState }) => state.material.currentMaterial;
export const selectMaterialPagination = (state: { material: MaterialState }) => state.material.pagination;
export const selectLowStockMaterials = (state: { material: MaterialState }) => state.material.lowStockMaterials;
export const selectMaterialLoading = (state: { material: MaterialState }) => state.material.loading;
export const selectMaterialError = (state: { material: MaterialState }) => state.material.error;
export const selectMaterialCreating = (state: { material: MaterialState }) => state.material.creating;
export const selectMaterialUpdating = (state: { material: MaterialState }) => state.material.updating;
export const selectMaterialDeleting = (state: { material: MaterialState }) => state.material.deleting;

// 导出计算selectors
export const selectMaterialById = (id: number) => (state: { material: MaterialState }) => {
  return state.material.materials.find(m => m.id === id) || state.material.currentMaterial;
};

export const selectMaterialStats = (state: { material: MaterialState }) => {
  const materials = state.material.materials;
  return {
    total: materials.length,
    totalQuantity: materials.reduce((sum, m) => sum + m.stock_quantity, 0),
    lowStock: materials.filter(m => m.stock_quantity < m.min_stock).length,
    outOfStock: materials.filter(m => m.stock_quantity === 0).length,
    categories: Array.from(new Set(materials.map(m => m.category || '未分类'))).map(category => ({
      category,
      count: materials.filter(m => (m.category || '未分类') === category).length,
      quantity: materials.filter(m => (m.category || '未分类') === category).reduce((sum, m) => sum + m.stock_quantity, 0),
    })),
  };
};

export default materialSlice.reducer;