import React, { useState } from 'react';
import { Layout, Button, Avatar, Dropdown, Badge, Input, Space, Tooltip, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { MenuProps } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  DashboardOutlined,
  SyncOutlined,
} from '@ant-design/icons';

import { logout, selectUser } from '../../store/slices/authSlice';
import { fetchDashboardData } from '../../store/slices/dashboardSlice';
import { AppDispatch } from '../../store';

const { Header: AntHeader } = Layout;
const { Text } = Typography;
const { Search } = Input;

interface HeaderProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

const AppHeader: React.FC<HeaderProps> = ({ collapsed, onCollapse }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector(selectUser);
  const [searchValue, setSearchValue] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // 通知数量（模拟数据）
  const notificationCount = 3;

  // 用户下拉菜单
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '账户设置',
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        dispatch(logout())
          .unwrap()
          .then(() => {
            navigate('/login');
          })
          .catch((error) => {
            console.error('登出失败:', error);
            navigate('/login');
          });
      },
    },
  ];

  // 通知下拉菜单
  const notificationMenuItems: MenuProps['items'] = [
    {
      key: 'notification-1',
      label: (
        <div>
          <Text strong style={{ fontSize: '12px' }}>
            生产订单完成
          </Text>
          <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>
            订单 PO2024042201 已完成生产
          </Text>
          <Text type="secondary" style={{ fontSize: '10px' }}>
            2小时前
          </Text>
        </div>
      ),
    },
    {
      key: 'notification-2',
      label: (
        <div>
          <Text strong style={{ fontSize: '12px' }}>
            库存预警
          </Text>
          <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>
            不锈钢板库存低于安全库存
          </Text>
          <Text type="secondary" style={{ fontSize: '10px' }}>
            5小时前
          </Text>
        </div>
      ),
    },
    {
      key: 'notification-3',
      label: (
        <div>
          <Text strong style={{ fontSize: '12px' }}>
            系统更新
          </Text>
          <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>
            系统已更新至版本 1.0.0
          </Text>
          <Text type="secondary" style={{ fontSize: '10px' }}>
            1天前
          </Text>
        </div>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: 'view-all',
      label: '查看所有通知',
      onClick: () => navigate('/notifications'),
    },
  ];

  // 处理搜索
  const handleSearch = (value: string) => {
    if (value.trim()) {
      // 这里可以实现全局搜索功能
      console.log('搜索:', value);
      // 可以根据搜索内容跳转到相应页面
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    setRefreshing(true);
    dispatch(fetchDashboardData())
      .unwrap()
      .then(() => {
        // 可以添加成功提示
      })
      .catch((error) => {
        console.error('刷新失败:', error);
      })
      .finally(() => {
        setRefreshing(false);
      });
  };

  // 获取帮助
  const handleHelp = () => {
    window.open('https://docs.mes-system.com', '_blank');
  };

  return (
    <AntHeader
      style={{
        padding: '0 16px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* 左侧：菜单切换和面包屑 */}
      <Space size="middle">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => onCollapse(!collapsed)}
          style={{ fontSize: '16px' }}
        />
        
        <Space>
          <DashboardOutlined style={{ color: '#1890ff' }} />
          <Text strong style={{ fontSize: '16px' }}>
            MES制造执行系统
          </Text>
        </Space>
      </Space>

      {/* 中间：搜索框 */}
      <div style={{ flex: 1, maxWidth: '400px', margin: '0 24px' }}>
        <Search
          placeholder="搜索物料、订单、用户..."
          allowClear
          enterButton={<SearchOutlined />}
          size="middle"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onSearch={handleSearch}
        />
      </div>

      {/* 右侧：操作按钮和用户信息 */}
      <Space size="middle">
        {/* 刷新按钮 */}
        <Tooltip title="刷新数据">
          <Button
            type="text"
            icon={<SyncOutlined spin={refreshing} />}
            onClick={handleRefresh}
            loading={refreshing}
          />
        </Tooltip>

        {/* 帮助按钮 */}
        <Tooltip title="获取帮助">
          <Button
            type="text"
            icon={<QuestionCircleOutlined />}
            onClick={handleHelp}
          />
        </Tooltip>

        {/* 通知 */}
        <Dropdown menu={{ items: notificationMenuItems }} placement="bottomRight">
          <Badge count={notificationCount} size="small">
            <Button
              type="text"
              icon={<BellOutlined />}
              style={{ fontSize: '16px' }}
            />
          </Badge>
        </Dropdown>

        {/* 用户信息 */}
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <Space style={{ cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', hover: { background: '#f5f5f5' } }}>
            <Avatar
              size="small"
              icon={<UserOutlined />}
              src={user?.avatar}
              style={{ backgroundColor: '#1890ff' }}
            />
            {!collapsed && (
              <>
                <Text strong style={{ fontSize: '14px' }}>
                  {user?.full_name || user?.username}
                </Text>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  {user?.role === 'admin' ? '管理员' : 
                   user?.role === 'manager' ? '经理' : '操作员'}
                </Text>
              </>
            )}
          </Space>
        </Dropdown>
      </Space>
    </AntHeader>
  );
};

export default AppHeader;