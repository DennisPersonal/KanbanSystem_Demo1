/**
 * MES系统API接口封装
 */
import request from '../utils/request';
import type {
  LoginParams,
  LoginResult,
  UserInfo,
  Material,
  ProductionOrder,
  DashboardData,
  ApiResponse,
  PaginationParams,
  PaginationResult,
  Supplier
} from '../types';

// API基础配置
// 后端API前缀
const API_PREFIX = '/api';

/**
 * 认证相关API
 */
export const authApi = {
  /**
   * 用户登录
   */
  login: (params: LoginParams): Promise<ApiResponse<LoginResult>> => {
    return request.post(`${API_PREFIX}/auth/login`, params);
  },

  /**
   * 用户登出
   */
  logout: (): Promise<ApiResponse<void>> => {
    return request.post(`${API_PREFIX}/auth/logout`);
  },

  /**
   * 获取用户信息
   */
  getProfile: (): Promise<ApiResponse<UserInfo>> => {
    return request.get(`${API_PREFIX}/auth/profile`);
  },

  /**
   * 刷新token
   */
  refreshToken: (): Promise<ApiResponse<{ token: string }>> => {
    return request.post(`${API_PREFIX}/auth/refresh`);
  }
};

/**
 * 物料管理API
 */
export const materialApi = {
  /**
   * 获取物料列表
   */
  getMaterials: (params?: PaginationParams & {
    search?: string;
    status?: string;
  }): Promise<ApiResponse<PaginationResult<Material>>> => {
    return request.get(`${API_PREFIX}/materials`, { params });
  },

  /**
   * 获取物料详情
   */
  getMaterialDetail: (id: number): Promise<ApiResponse<Material>> => {
    return request.get(`${API_PREFIX}/materials/${id}`);
  },

  /**
   * 创建物料
   */
  createMaterial: (data: Partial<Material>): Promise<ApiResponse<Material>> => {
    return request.post(`${API_PREFIX}/materials`, data);
  },

  /**
   * 更新物料
   */
  updateMaterial: (id: number, data: Partial<Material>): Promise<ApiResponse<Material>> => {
    return request.put(`${API_PREFIX}/materials/${id}`, data);
  },

  /**
   * 删除物料
   */
  deleteMaterial: (id: number): Promise<ApiResponse<void>> => {
    return request.delete(`${API_PREFIX}/materials/${id}`);
  },

  /**
   * 批量删除物料
   */
  batchDeleteMaterials: (ids: number[]): Promise<ApiResponse<void>> => {
    return request.post(`${API_PREFIX}/materials/batch-delete`, { ids });
  },

  /**
   * 获取低库存物料
   */
  getLowStockMaterials: (): Promise<ApiResponse<Material[]>> => {
    return request.get(`${API_PREFIX}/materials/low-stock`);
  }
};

/**
 * 生产管理API
 */
export const productionApi = {
  /**
   * 获取生产订单列表
   */
  getProductionOrders: (params?: PaginationParams & {
    search?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<PaginationResult<ProductionOrder>>> => {
    return request.get(`${API_PREFIX}/production/orders`, { params });
  },

  /**
   * 获取生产订单详情
   */
  getProductionOrderDetail: (id: number): Promise<ApiResponse<ProductionOrder>> => {
    return request.get(`${API_PREFIX}/production/orders/${id}`);
  },

  /**
   * 创建生产订单
   */
  createProductionOrder: (data: Partial<ProductionOrder>): Promise<ApiResponse<ProductionOrder>> => {
    return request.post(`${API_PREFIX}/production/orders`, data);
  },

  /**
   * 更新生产订单
   */
  updateProductionOrder: (id: number, data: Partial<ProductionOrder>): Promise<ApiResponse<ProductionOrder>> => {
    return request.put(`${API_PREFIX}/production/orders/${id}`, data);
  },

  /**
   * 删除生产订单
   */
  deleteProductionOrder: (id: number): Promise<ApiResponse<void>> => {
    return request.delete(`${API_PREFIX}/production/orders/${id}`);
  },

  /**
   * 更新生产订单状态
   */
  updateOrderStatus: (id: number, status: string): Promise<ApiResponse<ProductionOrder>> => {
    return request.patch(`${API_PREFIX}/production/orders/${id}/status`, { status });
  },

  /**
   * 获取生产统计
   */
  getProductionStatistics: (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/production/statistics`, { params });
  }
};

/**
 * 仪表板API
 */
export const dashboardApi = {
  /**
   * 获取仪表板概览数据
   */
  getOverview: (): Promise<ApiResponse<DashboardData>> => {
    return request.get(`${API_PREFIX}/dashboard/stats`);
  },

  /**
   * 获取生产统计图表数据
   */
  getProductionChartData: (params?: {
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/dashboard/production-trend`, { params });
  },

  /**
   * 获取库存统计图表数据
   */
  getInventoryChartData: (): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/dashboard/inventory-status`);
  },

  /**
   * 获取质量统计图表数据
   */
  getQualityChartData: (): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/dashboard/quality-trend`);
  }
};

/**
 * 库存管理API
 */
export const inventoryApi = {
  /**
   * 获取库存列表
   */
  getInventoryList: (params?: PaginationParams): Promise<ApiResponse<PaginationResult<any>>> => {
    return request.get(`${API_PREFIX}/inventory`, { params });
  },

  /**
   * 库存调拨
   */
  transferInventory: (data: any): Promise<ApiResponse<void>> => {
    return request.post(`${API_PREFIX}/inventory/transfer`, data);
  },

  /**
   * 库存盘点
   */
  takeInventory: (data: any): Promise<ApiResponse<void>> => {
    return request.post(`${API_PREFIX}/inventory/take`, data);
  }
};

/**
 * 质量管理API
 */
export const qualityApi = {
  /**
   * 获取质量检验记录
   */
  getQualityInspections: (params?: PaginationParams): Promise<ApiResponse<PaginationResult<any>>> => {
    return request.get(`${API_PREFIX}/quality/inspections`, { params });
  },

  /**
   * 创建质量检验记录
   */
  createQualityInspection: (data: any): Promise<ApiResponse<any>> => {
    return request.post(`${API_PREFIX}/quality/inspections`, data);
  },

  /**
   * 获取质量问题统计
   */
  getQualityStatistics: (): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/quality/statistics`);
  }
};

/**
 * 用户管理API
 */
export const userApi = {
  /**
   * 获取用户列表
   */
  getUsers: (params?: PaginationParams): Promise<ApiResponse<PaginationResult<UserInfo>>> => {
    return request.get(`${API_PREFIX}/auth/users`, { params });
  },

  /**
   * 获取用户详情
   */
  getUserDetail: (id: number): Promise<ApiResponse<UserInfo>> => {
    return request.get(`${API_PREFIX}/auth/users/${id}`);
  },

  /**
   * 创建用户
   */
  createUser: (data: Partial<UserInfo>): Promise<ApiResponse<UserInfo>> => {
    return request.post(`${API_PREFIX}/auth/users`, data);
  },

  /**
   * 更新用户
   */
  updateUser: (id: number, data: Partial<UserInfo>): Promise<ApiResponse<UserInfo>> => {
    return request.put(`${API_PREFIX}/auth/users/${id}`, data);
  },

  /**
   * 删除用户
   */
  deleteUser: (id: number): Promise<ApiResponse<void>> => {
    return request.delete(`${API_PREFIX}/auth/users/${id}`);
  },

  /**
   * 更新用户状态
   */
  updateUserStatus: (id: number, isActive: boolean): Promise<ApiResponse<UserInfo>> => {
    return request.patch(`${API_PREFIX}/auth/users/${id}/status`, { is_active: isActive });
  }
};

/**
 * 供应商管理API
 */
export const supplierApi = {
  /**
   * 获取供应商列表
   */
  getSuppliers: (params?: PaginationParams & {
    search?: string;
    status?: string;
    ratingMin?: number;
    ratingMax?: number;
  }): Promise<ApiResponse<PaginationResult<Supplier>>> => {
    return request.get(`${API_PREFIX}/suppliers`, { params });
  },

  /**
   * 获取供应商详情
   */
  getSupplierDetail: (id: number): Promise<ApiResponse<Supplier>> => {
    return request.get(`${API_PREFIX}/suppliers/${id}`);
  },

  /**
   * 创建供应商
   */
  createSupplier: (data: Partial<Supplier>): Promise<ApiResponse<Supplier>> => {
    return request.post(`${API_PREFIX}/suppliers`, data);
  },

  /**
   * 更新供应商
   */
  updateSupplier: (id: number, data: Partial<Supplier>): Promise<ApiResponse<Supplier>> => {
    return request.put(`${API_PREFIX}/suppliers/${id}`, data);
  },

  /**
   * 删除供应商
   */
  deleteSupplier: (id: number): Promise<ApiResponse<void>> => {
    return request.delete(`${API_PREFIX}/suppliers/${id}`);
  },

  /**
   * 获取供应商评级统计
   */
  getSupplierRatings: (): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/suppliers/ratings`);
  },

  /**
   * 更新供应商评级
   */
  updateSupplierRating: (id: number, rating: number): Promise<ApiResponse<Supplier>> => {
    return request.patch(`${API_PREFIX}/suppliers/${id}/rating`, { rating });
  },

  /**
   * 批量删除供应商
   */
  batchDeleteSuppliers: (ids: (string|number)[]): Promise<ApiResponse<void>> => {
    return request.post(`${API_PREFIX}/suppliers/batch-delete`, { ids });
  }
};

/**
 * 报表API
 */
export const reportApi = {
  /**
   * 获取生产报表
   */
  getProductionReport: (params?: {
    startDate?: string;
    endDate?: string;
    format?: 'json' | 'csv' | 'excel';
  }): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/reports/production`, { params });
  },

  /**
   * 获取库存报表
   */
  getInventoryReport: (params?: {
    format?: 'json' | 'csv' | 'excel';
  }): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/reports/inventory`, { params });
  },

  /**
   * 获取质量报表
   */
  getQualityReport: (params?: {
    startDate?: string;
    endDate?: string;
    format?: 'json' | 'csv' | 'excel';
  }): Promise<ApiResponse<any>> => {
    return request.get(`${API_PREFIX}/reports/quality`, { params });
  }
};

// 导出所有API
export default {
  auth: authApi,
  material: materialApi,
  production: productionApi,
  dashboard: dashboardApi,
  inventory: inventoryApi,
  quality: qualityApi,
  user: userApi,
  report: reportApi
};