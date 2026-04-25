import React, { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Typography, Tooltip } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  AppstoreOutlined,
  ShoppingCartOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  UserOutlined,
  BarChartOutlined,
  SettingOutlined,
  TeamOutlined,
  BellOutlined,
  FileTextOutlined,
  RobotOutlined,
  LineChartOutlined,
  ContainerOutlined,
  TruckOutlined,
  RadarChartOutlined,
  AlertOutlined,
} from '@ant-design/icons';

import { selectUser } from '../../store/slices/authSlice';

const { Sider } = Layout;
const { Text } = Typography;

interface SiderMenuProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

const SiderMenu: React.FC<SiderMenuProps> = ({ collapsed, onCollapse }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  // 根据当前路径设置选中的菜单项
  useEffect(() => {
    const path = location.pathname;
    const keys: string[] = [];

    if (path === '/') {
      keys.push('dashboard');
    } else if (path.startsWith('/materials')) {
      keys.push('materials');
    } else if (path.startsWith('/suppliers')) {
      keys.push('suppliers');
    } else if (path.startsWith('/production')) {
      keys.push('production');
    } else if (path.startsWith('/inventory')) {
      keys.push('inventory');
    } else if (path.startsWith('/quality')) {
      keys.push('quality');
    } else if (path.startsWith('/users')) {
      keys.push('users');
    } else if (path.startsWith('/reports')) {
      keys.push('reports');
    } else if (path.startsWith('/settings')) {
      keys.push('settings');
    }

    setSelectedKeys(keys);

    // 如果路径包含子路径，展开对应的父菜单
    if (path.includes('/materials/')) {
      setOpenKeys(['materials']);
    } else if (path.includes('/suppliers/')) {
      setOpenKeys(['suppliers']);
    } else if (path.includes('/production/')) {
      setOpenKeys(['production']);
    } else if (path.includes('/inventory/')) {
      setOpenKeys(['inventory']);
    } else if (path.includes('/quality/')) {
      setOpenKeys(['quality']);
    } else if (path.includes('/users/')) {
      setOpenKeys(['users']);
    }
  }, [location.pathname]);

  // 菜单项配置
  const menuItems: MenuProps['items'] = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: '仪表板',
      onClick: () => navigate('/'),
    },
    {
      key: 'materials',
      icon: <AppstoreOutlined />,
      label: '物料管理',
      children: [
        {
          key: 'materials-list',
          label: '物料列表',
          onClick: () => navigate('/materials'),
        },
        {
          key: 'materials-add',
          label: '新增物料',
          onClick: () => navigate('/materials/add'),
        },
        {
          key: 'materials-categories',
          label: '物料分类',
          onClick: () => navigate('/materials/categories'),
        },
        {
          key: 'materials-low-stock',
          label: '低库存预警',
          onClick: () => navigate('/materials/low-stock'),
        },
      ],
    },
    {
      key: 'suppliers',
      icon: <TeamOutlined />,
      label: '供应商管理',
      children: [
        {
          key: 'suppliers-list',
          label: '供应商列表',
          onClick: () => navigate('/suppliers'),
        },
        {
          key: 'suppliers-add',
          label: '新增供应商',
          onClick: () => navigate('/suppliers/add'),
        },
        {
          key: 'suppliers-ratings',
          label: '供应商评级',
          onClick: () => navigate('/suppliers/ratings'),
        },
      ],
    },
    {
      key: 'production',
      icon: <ShoppingCartOutlined />,
      label: '生产管理',
      children: [
        {
          key: 'production-orders',
          label: '生产订单',
          onClick: () => navigate('/production/orders'),
        },
        {
          key: 'production-add',
          label: '新建订单',
          onClick: () => navigate('/production/orders/add'),
        },
        {
          key: 'production-schedule',
          label: '生产计划',
          onClick: () => navigate('/production/schedule'),
        },
        {
          key: 'production-material-locking',
          label: '车间领料锁料',
          onClick: () => navigate('/production/material-locking'),
        },
        {
          key: 'production-assembly',
          label: '组装工序进度',
          icon: <LineChartOutlined />,
          onClick: () => navigate('/production/assembly-process'),
        },
        {
          key: 'production-delivery-risk',
          label: '交期风险评估',
          icon: <AlertOutlined />,
          onClick: () => navigate('/production/delivery-risk'),
        },
        {
          key: 'production-progress',
          label: '生产进度',
          onClick: () => navigate('/production/progress'),
        },
      ],
    },
    {
      key: 'inventory',
      icon: <InboxOutlined />,
      label: '库存管理',
      children: [
        {
          key: 'inventory-list',
          label: '库存列表',
          onClick: () => navigate('/inventory'),
        },
        {
          key: 'inventory-finished-goods',
          label: '成品入库管理',
          icon: <ContainerOutlined />,
          onClick: () => navigate('/inventory/finished-goods'),
        },
        {
          key: 'inventory-transfer',
          label: '库存调拨',
          onClick: () => navigate('/inventory/transfer'),
        },
        {
          key: 'inventory-count',
          label: '库存盘点',
          onClick: () => navigate('/inventory/count'),
        },
        {
          key: 'inventory-alerts',
          label: '库存预警',
          onClick: () => navigate('/inventory/alerts'),
        },
      ],
    },
    {
      key: 'quality',
      icon: <CheckCircleOutlined />,
      label: '质量管理',
      children: [
        {
          key: 'quality-inspections',
          label: '质量检验',
          onClick: () => navigate('/quality/inspections'),
        },
        {
          key: 'quality-ai-analysis',
          label: '不良品AI分析',
          icon: <RobotOutlined />,
          onClick: () => navigate('/quality/ai-analysis'),
        },
        {
          key: 'quality-test-trace',
          label: '测试数据追溯',
          icon: <RadarChartOutlined />,
          onClick: () => navigate('/quality/test-trace'),
        },
        {
          key: 'quality-issues',
          label: '质量问题',
          onClick: () => navigate('/quality/issues'),
        },
        {
          key: 'quality-standards',
          label: '质量标准',
          onClick: () => navigate('/quality/standards'),
        },
        {
          key: 'quality-statistics',
          label: '质量统计',
          onClick: () => navigate('/quality/statistics'),
        },
      ],
    },
    {
      key: 'users',
      icon: <TeamOutlined />,
      label: '用户管理',
      children: [
        {
          key: 'users-list',
          label: '用户列表',
          onClick: () => navigate('/users'),
        },
        {
          key: 'users-add',
          label: '新增用户',
          onClick: () => navigate('/users/add'),
        },
        {
          key: 'users-roles',
          label: '角色权限',
          onClick: () => navigate('/users/roles'),
        },
        {
          key: 'users-logs',
          label: '操作日志',
          onClick: () => navigate('/users/logs'),
        },
      ],
    },
    {
      key: 'reports',
      icon: <BarChartOutlined />,
      label: '报表系统',
      children: [
        {
          key: 'reports-production',
          label: '生产报表',
          onClick: () => navigate('/reports/production'),
        },
        {
          key: 'reports-inventory',
          label: '库存报表',
          onClick: () => navigate('/reports/inventory'),
        },
        {
          key: 'reports-quality',
          label: '质量报表',
          onClick: () => navigate('/reports/quality'),
        },
        {
          key: 'reports-custom',
          label: '自定义报表',
          onClick: () => navigate('/reports/custom'),
        },
      ],
    },
    {
      key: 'shipments',
      icon: <TruckOutlined />,
      label: '出货管理',
      children: [
        {
          key: 'shipments-loading',
          label: '出货计划装车',
          onClick: () => navigate('/shipments'),
        },
        {
          key: 'shipments-planning',
          label: '出货计划',
          onClick: () => navigate('/shipments/planning'),
        },
        {
          key: 'shipments-tracking',
          label: '物流跟踪',
          onClick: () => navigate('/shipments/tracking'),
        },
        {
          key: 'shipments-documents',
          label: '出货文档',
          onClick: () => navigate('/shipments/documents'),
        },
      ],
    },
    {
      key: 'notifications',
      icon: <BellOutlined />,
      label: '通知中心',
      onClick: () => navigate('/notifications'),
    },
    {
      key: 'documents',
      icon: <FileTextOutlined />,
      label: '文档中心',
      onClick: () => navigate('/documents'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
      onClick: () => navigate('/settings'),
    },
  ];

  // 处理菜单展开/收起
  const handleOpenChange = (keys: string[]) => {
    setOpenKeys(keys);
  };

  // 用户信息区域
  const userInfo = (
    <div
      style={{
        padding: collapsed ? '16px 8px' : '16px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'flex-start',
        gap: collapsed ? 0 : 12,
      }}
    >
      <Avatar
        size={collapsed ? 32 : 40}
        icon={<UserOutlined />}
        src={user?.avatar}
        style={{ backgroundColor: '#1890ff' }}
      />
      {!collapsed && (
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text strong style={{ display: 'block', fontSize: '14px' }}>
            {user?.full_name || user?.username || '用户'}
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {user?.role === 'admin' ? '系统管理员' : 
             user?.role === 'manager' ? '生产经理' : '操作员'}
          </Text>
        </div>
      )}
    </div>
  );

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={240}
      collapsedWidth={80}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0,
        boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
      }}
      theme="light"
    >
      {/* 用户信息 */}
      {collapsed ? (
        <Tooltip title={`${user?.full_name || '用户'} (${user?.role})`} placement="right">
          {userInfo}
        </Tooltip>
      ) : (
        userInfo
      )}

      {/* 菜单 */}
      <Menu
        mode="inline"
        selectedKeys={selectedKeys}
        openKeys={openKeys}
        onOpenChange={handleOpenChange}
        items={menuItems}
        style={{ borderRight: 0 }}
        inlineIndent={16}
      />

      {/* 折叠提示 */}
      {!collapsed && (
        <div
          style={{
            padding: '16px',
            borderTop: '1px solid #f0f0f0',
            textAlign: 'center',
          }}
        >
          <Text type="secondary" style={{ fontSize: '12px' }}>
            点击图标收起菜单
          </Text>
        </div>
      )}
    </Sider>
  );
};

export default SiderMenu;