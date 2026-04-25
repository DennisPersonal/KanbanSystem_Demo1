import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

// 布局组件
import MainLayout from '../components/layout/MainLayout';

// 页面组件
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';

// 物料管理页面
import MaterialList from '../pages/materials/MaterialList';
import MaterialDetail from '../pages/materials/MaterialDetail';
import MaterialForm from '../pages/materials/MaterialForm';
import MaterialCategories from '../pages/materials/MaterialCategories';
import LowStockAlerts from '../pages/materials/LowStockAlerts';

// 供应商管理页面
import SupplierList from '../pages/suppliers/SupplierList';
import SupplierDetail from '../pages/suppliers/SupplierDetail';
import SupplierRatings from '../pages/suppliers/SupplierRatings';

// 生产管理页面
import ProductionOrderList from '../pages/production/ProductionOrderList';
import ProductionProgressPage from '../pages/production/ProductionProgress';
import ProductionOrderDetail from '../pages/production/ProductionOrderDetail';
import ProductionOrderForm from '../pages/production/ProductionOrderForm';
import ProductionSchedule from '../pages/production/ProductionSchedule';
import MaterialLocking from '../pages/production/MaterialLocking';
import AssemblyProcess from '../pages/production/AssemblyProcess';
import DeliveryRiskAssessment from '../pages/production/DeliveryRiskAssessment';

// 库存管理页面
import InventoryList from '../pages/inventory/InventoryList';
import FinishedGoodsWarehouse from '../pages/inventory/FinishedGoodsWarehouse';
import InventoryTransferPage from '../pages/inventory/InventoryTransfer';
import InventoryCountPage from '../pages/inventory/InventoryCount';
import InventoryAlerts from '../pages/inventory/InventoryAlerts';

// 质量管理页面
import QualityInspectionList from '../pages/quality/QualityInspectionList';
import QualityInspectionForm from '../pages/quality/QualityInspectionForm';
import QualityInspectionDetail from '../pages/quality/QualityInspectionDetail';
import AIAnalysis from '../pages/quality/AIAnalysis';
import TestDataTrace from '../pages/quality/TestDataTrace';
import QualityIssues from '../pages/quality/QualityIssues';
import QualityStandards from '../pages/quality/QualityStandards';
import QualityStatistics from '../pages/quality/QualityStatistics';

// 出货管理页面
import ShipmentLoading from '../pages/shipments/ShipmentLoading';
import ShipmentPlanning from '../pages/shipments/ShipmentPlanning';
import LogisticsTracking from '../pages/shipments/LogisticsTracking';
import ShipmentDocuments from '../pages/shipments/ShipmentDocuments';

// 用户管理页面
import UserList from '../pages/users/UserList';
import UserManagement from '../pages/users/UserManagement';
import RolePermissions from '../pages/users/RolePermissions';
import OperationLogs from '../pages/users/OperationLogs';

// 报表页面
import Reports from '../pages/reports/Reports';

// 其他独立页面
import NotificationsPage from '../pages/Notifications';
import DocumentCenter from '../pages/DocumentCenter';
import SystemSettings from '../pages/SystemSettings';
import Profile from '../pages/Profile';

// 创建路由配置
const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      // 物料管理路由
      {
        path: 'materials',
        children: [
          {
            index: true,
            element: <MaterialList />,
          },
          {
            path: 'add',
            element: <MaterialForm />,
          },
          {
            path: ':id',
            element: <MaterialDetail />,
          },
          {
            path: ':id/edit',
            element: <MaterialForm />,
          },
          {
            path: 'categories',
            element: <MaterialCategories />,
          },
          {
            path: 'low-stock',
            element: <LowStockAlerts />,
          },
        ],
      },
      // 供应商管理路由
      {
        path: 'suppliers',
        children: [
          {
            index: true,
            element: <SupplierList />,
          },
          {
            path: 'add',
            element: <SupplierList />,
          },
          {
            path: ':id',
            element: <SupplierDetail />,
          },
          {
            path: ':id/edit',
            element: <SupplierList />,
          },
          {
            path: 'ratings',
            element: <SupplierRatings />,
          },
        ],
      },
      // 生产管理路由
      {
        path: 'production',
        children: [
          {
            path: 'orders',
            children: [
              {
                index: true,
                element: <ProductionOrderList />,
              },
              {
                path: 'add',
                element: <ProductionOrderForm />,
              },
              {
                path: ':id',
                element: <ProductionOrderDetail />,
              },
              {
                path: ':id/edit',
                element: <ProductionOrderForm />,
              },
            ],
          },
          {
            path: 'schedule',
            element: <ProductionSchedule />,
          },
          {
            path: 'material-locking',
            element: <MaterialLocking />,
          },
          {
            path: 'assembly-process',
            element: <AssemblyProcess />,
          },
          {
            path: 'delivery-risk',
            element: <DeliveryRiskAssessment />,
          },
          {
            path: 'progress',
            element: <ProductionProgressPage />,
          },
        ],
      },
      // 库存管理路由
      {
        path: 'inventory',
        children: [
          {
            index: true,
            element: <InventoryList />,
          },
          {
            path: 'finished-goods',
            element: <FinishedGoodsWarehouse />,
          },
          {
            path: 'transfer',
            element: <InventoryTransferPage />,
          },
          {
            path: 'count',
            element: <InventoryCountPage />,
          },
          {
            path: 'alerts',
            element: <InventoryAlerts />,
          },
        ],
      },
      // 质量管理路由
      {
        path: 'quality',
        children: [
          {
            path: 'inspections',
            children: [
              {
                index: true,
                element: <QualityInspectionList />,
              },
              {
                path: 'add',
                element: <QualityInspectionForm />,
              },
              {
                path: ':id',
                element: <QualityInspectionDetail />,
              },
              {
                path: ':id/edit',
                element: <QualityInspectionForm />,
              },
            ],
          },
          {
            path: 'ai-analysis',
            element: <AIAnalysis />,
          },
          {
            path: 'test-trace',
            element: <TestDataTrace />,
          },
          {
            path: 'issues',
            element: <QualityIssues />,
          },
          {
            path: 'standards',
            element: <QualityStandards />,
          },
          {
            path: 'statistics',
            element: <QualityStatistics />,
          },
        ],
      },
      // 用户管理路由
      {
        path: 'users',
        children: [
          {
            index: true,
            element: <UserList />,
          },
          {
            path: 'add',
            element: <UserManagement />,
          },
          {
            path: ':id',
            element: <UserManagement />,
          },
          {
            path: ':id/edit',
            element: <UserManagement />,
          },
          {
            path: 'roles',
            element: <RolePermissions />,
          },
          {
            path: 'logs',
            element: <OperationLogs />,
          },
        ],
      },
      // 报表系统路由
      {
        path: 'reports',
        children: [
          {
            index: true,
            element: <Reports />,
          },
          {
            path: 'production',
            element: <Reports />,
          },
          {
            path: 'inventory',
            element: <Reports />,
          },
          {
            path: 'quality',
            element: <Reports />,
          },
          {
            path: 'custom',
            element: <Reports />,
          },
        ],
      },
      // 出货管理路由
      {
        path: 'shipments',
        children: [
          {
            index: true,
            element: <ShipmentLoading />,
          },
          {
            path: 'planning',
            element: <ShipmentPlanning />,
          },
          {
            path: 'tracking',
            element: <LogisticsTracking />,
          },
          {
            path: 'documents',
            element: <ShipmentDocuments />,
          },
        ],
      },
      
      // 其他功能路由
      {
        path: 'notifications',
        element: <NotificationsPage />,
      },
      {
        path: 'documents',
        element: <DocumentCenter />,
      },
      {
        path: 'settings',
        element: <SystemSettings />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },
      // 404路由
      {
        path: '*',
        element: <div>404 - 页面未找到</div>,
      },
    ],
  },
]);

export default router;