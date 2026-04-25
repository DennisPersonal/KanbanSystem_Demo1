import React, { useState, useEffect } from 'react';
import { Layout, theme, Spin } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

import SiderMenu from './SiderMenu';
import Header from './Header';
import { selectIsAuthenticated, selectUser } from '../../store/slices/authSlice';

const { Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 从Redux获取认证状态
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  // 检查认证状态
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, navigate]);

  // 处理菜单折叠
  const handleCollapse = (collapsed: boolean) => {
    setCollapsed(collapsed);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: '16px' }}>
        <Spin size="large" />
        <span style={{ color: '#999', fontSize: '14px' }}>加载中...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // 重定向到登录页
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 侧边栏菜单 */}
      <SiderMenu collapsed={collapsed} />

      <Layout>
        {/* 顶部导航栏 */}
        <Header collapsed={collapsed} onCollapse={handleCollapse} />

        {/* 主要内容区域 */}
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>

        {/* 页脚 */}
        {/* <Footer style={{ textAlign: 'center' }}>
          MES制造执行系统 ©2026 Created by OpenClaw
        </Footer> */}
      </Layout>
    </Layout>
  );
};

export default MainLayout;