/**
 * MES系统类型定义
 */

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
  timestamp?: string;
}

// 分页参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 'ascend' | 'descend';
}

// 分页结果
export interface PaginationResult<T = any> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 用户相关类型
export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: UserInfo;
}

export interface UserInfo {
  id: number;
  username: string;
  full_name: string;
  email?: string;
  phone?: string;
  role: string;
  department?: string;
  position?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

// 物料相关类型
export interface Material {
  id: number;
  material_code: string;
  material_name: string;
  description?: string;
  unit: string;
  category?: string;
  stock_quantity: number;
  min_stock: number;
  max_stock: number;
  safety_stock: number;
  unit_price?: number;
  supplier?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
  location?: string;
  created_at: string;
  updated_at?: string;
  
  // 计算字段
  stock_status?: '充足' | '不足' | '缺货';
  stock_percentage?: number;
}

// 生产订单相关类型
export interface ProductionOrder {
  id: number;
  order_number: string;
  product_name: string;
  product_code?: string;
  quantity: number;
  planned_quantity?: number;
  completed_quantity?: number;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'ON_HOLD';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  planned_start_date: string;
  planned_end_date: string;
  actual_start_date?: string;
  actual_end_date?: string;
  production_line?: string;
  operator?: string;
  materials?: ProductionMaterial[];
  quality_status?: 'PASS' | 'FAIL' | 'PENDING';
  notes?: string;
  created_at: string;
  updated_at?: string;
  
  // 计算字段
  progress?: number;
  duration_days?: number;
  remaining_days?: number;
}

export interface ProductionMaterial {
  material_id: number;
  material_code: string;
  material_name: string;
  required_quantity: number;
  actual_quantity?: number;
  unit: string;
}

// 仪表板数据类型
export interface DashboardData {
  materials: {
    total: number;
    total_quantity: number;
    low_stock: number;
    out_of_stock: number;
    categories: Array<{
      name: string;
      count: number;
      quantity: number;
    }>;
  };
  production: {
    total_orders: number;
    completed_orders: number;
    in_progress_orders: number;
    planned_orders: number;
    total_quantity: number;
    completion_rate: number;
    today_orders: number;
    weekly_trend: Array<{
      date: string;
      orders: number;
      quantity: number;
    }>;
  };
  quality: {
    pass_rate: number;
    total_inspections: number;
    today_defects: number;
    defect_categories: Array<{
      category: string;
      count: number;
      percentage: number;
    }>;
  };
  inventory: {
    total_value: number;
    turnover_rate: number;
    aging_analysis: Array<{
      range: string;
      count: number;
      value: number;
    }>;
  };
  system: {
    uptime: string;
    response_time: string;
    api_health: string;
    last_backup?: string;
  };
}

// 库存相关类型
export interface InventoryItem {
  id: number;
  material_id: number;
  material_code: string;
  material_name: string;
  warehouse: string;
  location: string;
  quantity: number;
  unit: string;
  batch_number?: string;
  production_date?: string;
  expiry_date?: string;
  status: 'AVAILABLE' | 'RESERVED' | 'DAMAGED' | 'EXPIRED';
  last_count_date?: string;
  last_count_quantity?: number;
  created_at: string;
  updated_at?: string;
}

export interface InventoryTransfer {
  id: number;
  transfer_number: string;
  from_warehouse: string;
  to_warehouse: string;
  material_id: number;
  material_code: string;
  material_name: string;
  quantity: number;
  unit: string;
  transfer_date: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  operator: string;
  notes?: string;
  created_at: string;
}

// 质量相关类型
export interface QualityInspection {
  id: number;
  inspection_number: string;
  order_id: number;
  order_number: string;
  product_name: string;
  inspector: string;
  inspection_date: string;
  inspection_type: 'INCOMING' | 'IN_PROCESS' | 'FINAL';
  sample_size: number;
  defect_count: number;
  defect_types: Array<{
    type: string;
    count: number;
    description?: string;
  }>;
  result: 'PASS' | 'FAIL' | 'CONDITIONAL';
  status: 'PENDING' | 'COMPLETED' | 'REVIEW';
  notes?: string;
  corrective_action?: string;
  created_at: string;
}

export interface QualityIssue {
  id: number;
  issue_number: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  reported_by: string;
  reported_date: string;
  assigned_to?: string;
  due_date?: string;
  resolution?: string;
  closed_date?: string;
  created_at: string;
}

// 报表相关类型
export interface ProductionReport {
  period: string;
  total_orders: number;
  total_quantity: number;
  completed_orders: number;
  completion_rate: number;
  average_cycle_time: number;
  top_products: Array<{
    product_name: string;
    quantity: number;
    orders: number;
  }>;
  daily_data: Array<{
    date: string;
    orders: number;
    quantity: number;
    completed: number;
  }>;
}

export interface InventoryReport {
  report_date: string;
  total_items: number;
  total_value: number;
  low_stock_items: number;
  out_of_stock_items: number;
  aging_summary: Array<{
    range: string;
    items: number;
    value: number;
    percentage: number;
  }>;
  category_summary: Array<{
    category: string;
    items: number;
    value: number;
    percentage: number;
  }>;
}

export interface QualityReport {
  period: string;
  total_inspections: number;
  pass_rate: number;
  defect_rate: number;
  defect_summary: Array<{
    defect_type: string;
    count: number;
    percentage: number;
  }>;
  trend_data: Array<{
    date: string;
    inspections: number;
    defects: number;
    pass_rate: number;
  }>;
}

// 系统配置类型
export interface SystemConfig {
  id: number;
  key: string;
  value: string;
  description?: string;
  category: string;
  is_editable: boolean;
  created_at: string;
  updated_at?: string;
}

// 菜单项类型
export interface MenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  path?: string;
  children?: MenuItem[];
  permission?: string;
}

// 表格列配置
export interface TableColumn<T = any> {
  title: string;
  dataIndex: string;
  key: string;
  width?: number;
  fixed?: 'left' | 'right';
  align?: 'left' | 'center' | 'right';
  sorter?: boolean;
  render?: (text: any, record: T, index: number) => React.ReactNode;
}

// 表单配置
export interface FormField {
  name: string;
  label: string;
  type: 'input' | 'select' | 'date' | 'number' | 'textarea' | 'switch' | 'radio' | 'checkbox';
  required?: boolean;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  rules?: any[];
  props?: Record<string, any>;
}

// 图表数据
export interface ChartData {
  x: string;
  y: number;
  [key: string]: any;
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'area';
  data: ChartData[];
  xField: string;
  yField: string;
  seriesField?: string;
  title?: string;
  height?: number;
  color?: string[];
}

// 通知消息
export interface Notification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// 操作日志
export interface OperationLog {
  id: number;
  user_id: number;
  username: string;
  operation: string;
  module: string;
  ip_address?: string;
  user_agent?: string;
  parameters?: string;
  result: 'SUCCESS' | 'FAILURE';
  error_message?: string;
  duration: number;
  created_at: string;
}

// 供应商相关类型
export interface Supplier {
  id: number;
  code: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address?: string;
  establishedDate?: string;
  rating: number;
  materialCount?: number;
  status: 'active' | 'inactive';
  description?: string;
  created_at: string;
  updated_at?: string;
}

// 导出所有类型
export type {
  ApiResponse,
  PaginationParams,
  PaginationResult,
  LoginParams,
  LoginResult,
  UserInfo,
  Material,
  ProductionOrder,
  ProductionMaterial,
  DashboardData,
  InventoryItem,
  InventoryTransfer,
  QualityInspection,
  QualityIssue,
  ProductionReport,
  InventoryReport,
  QualityReport,
  SystemConfig,
  MenuItem,
  TableColumn,
  FormField,
  ChartData,
  ChartConfig,
  Notification,
  OperationLog,
  Supplier
};