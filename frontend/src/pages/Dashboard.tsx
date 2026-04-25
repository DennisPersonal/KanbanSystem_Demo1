import React, { useEffect } from 'react';
import { Row, Col, Card, Statistic, Progress, Alert, Space, Typography, Button, Tooltip, message } from 'antd';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  Area, AreaChart
} from 'recharts';
import { useDispatch, useSelector } from 'react-redux';
import {
  DashboardOutlined,
  ShoppingCartOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  SyncOutlined,
} from '@ant-design/icons';


import { AppDispatch } from '../store';
import {
  fetchDashboardData,
  selectDashboardOverview,
  selectKeyMetrics,
  selectProductionCompletionRate,
  selectLowStockMaterialsCount,
  selectQualityPassRate,
  selectSystemHealth,
  selectRecentProductionTrend,
  selectDefectCategories,
  selectMaterialCategories,
  selectDashboardLoading,
  selectDashboardRefreshing,
  selectDashboardLastUpdated,
} from '../store/slices/dashboardSlice';
import {
  fetchLowStockMaterials,
  selectLowStockMaterials,
} from '../store/slices/materialSlice';
import {
  fetchProductionOrders,
  selectUrgentOrders,
} from '../store/slices/productionSlice';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  
  // 从Redux获取数据
  const overview = useSelector(selectDashboardOverview);
  const keyMetrics = useSelector(selectKeyMetrics);
  const productionCompletionRate = useSelector(selectProductionCompletionRate);
  const lowStockMaterialsCount = useSelector(selectLowStockMaterialsCount);
  const qualityPassRate = useSelector(selectQualityPassRate);
  const systemHealth = useSelector(selectSystemHealth);
  const productionTrend = useSelector(selectRecentProductionTrend);
  const defectCategories = useSelector(selectDefectCategories);
  const materialCategories = useSelector(selectMaterialCategories);
  const loading = useSelector(selectDashboardLoading);
  const refreshing = useSelector(selectDashboardRefreshing);
  const lastUpdated = useSelector(selectDashboardLastUpdated);
  
  const lowStockMaterials = useSelector(selectLowStockMaterials);
  const urgentOrders = useSelector(selectUrgentOrders);

  // 初始化加载数据
  useEffect(() => {
    dispatch(fetchDashboardData());
    dispatch(fetchLowStockMaterials());
    dispatch(fetchProductionOrders({ status: 'IN_PROGRESS' }));
  }, [dispatch]);

  // 刷新数据
  const handleRefresh = () => {
    dispatch(fetchDashboardData());
    dispatch(fetchLowStockMaterials());
  };

  // Chart colors
  const CHART_COLORS = ['#1890ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16'];

  // 格式化时间
  const formatTime = (timeString: string | null) => {
    if (!timeString) return '--';
    const date = new Date(timeString);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div>
      {/* 标题和刷新按钮 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space>
          <DashboardOutlined style={{ fontSize: 24, color: '#1890ff' }} />
          <Title level={2} style={{ margin: 0 }}>系统仪表板</Title>
        </Space>
        <Space>
          <Text type="secondary">
            最后更新: {formatTime(lastUpdated)}
          </Text>
          <Button
            icon={<SyncOutlined spin={refreshing} />}
            onClick={handleRefresh}
            loading={refreshing}
          >
            刷新
          </Button>
        </Space>
      </div>

      {/* 系统健康状态 */}
      {systemHealth && systemHealth.status !== 'healthy' && (
        <Alert
          message={systemHealth.message}
          type={systemHealth.status === 'warning' ? 'warning' : 'error'}
          showIcon
          icon={systemHealth.status === 'warning' ? <WarningOutlined /> : undefined}
          style={{ marginBottom: 24 }}
          action={
            <Button size="small" type="primary">
              查看详情
            </Button>
          }
        />
      )}

      {/* 关键指标卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {keyMetrics?.map((metric, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={metric.title}
                value={metric.value}
                prefix={<span style={{ fontSize: 24 }}>{metric.icon}</span>}
                suffix={
                  <Text type={metric.change.startsWith('+') ? 'success' : 'danger'}>
                    {metric.change}
                  </Text>
                }
                valueStyle={{ color: metric.color }}
              />
              <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                {metric.detail}
              </Text>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 生产进度和质量 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="生产完成率">
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="dashboard"
                percent={productionCompletionRate}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
                size={200}
                format={(percent) => `${percent}%`}
              />
              <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
                已完成 {overview?.production.completed_orders || 0} / 总计 {overview?.production.total_orders || 0} 个订单
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="质量合格率">
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="dashboard"
                percent={qualityPassRate}
                strokeColor={{
                  '0%': '#ff4d4f',
                  '100%': '#52c41a',
                }}
                size={200}
                format={(percent) => `${percent}%`}
              />
              <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
                检验总数: {overview?.quality.total_inspections || 0} | 今日缺陷: {overview?.quality.today_defects || 0}
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card styles={{ body: { padding: '24px' } }} title="生产趋势">
            {productionTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={productionTrend}>
                  <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1890ff" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickCount={5} />
                  <YAxis tickFormatter={(v: number) => `${v} 单`} />
                  <RechartsTooltip formatter={(value: any, name: any) => [`${value} 单`, '生产订单']} />
                  <Area type="monotone" dataKey="orders" stroke="#1890ff" fill="url(#trendGradient)" strokeWidth={2} dot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Text type="secondary">暂无数据</Text>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card styles={{ body: { padding: '24px' } }} title="缺陷分类">
            {defectCategories.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={defectCategories}
                    dataKey="percentage"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ category, percentage }) => `${category} ${percentage}`}
                  >
                    {defectCategories.map((_: any, idx: number) => (
                      <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Text type="secondary">暂无数据</Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card styles={{ body: { padding: '24px' } }} title="物料分类库存">
            {materialCategories.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={materialCategories}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis tickFormatter={(v: number) => `${v} 件`} />
                  <RechartsTooltip />
                  <Bar dataKey="quantity" fill="#52c41a" label={{ position: 'top', fill: '#666' }} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Text type="secondary">暂无数据</Text>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card styles={{ body: { padding: '24px' } }} title="系统健康度">
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <Progress
                type="dashboard"
                percent={systemHealth?.status === 'healthy' ? 90 : systemHealth?.status === 'warning' ? 60 : 30}
                strokeColor={systemHealth?.color || '#1890ff'}
                format={() => systemHealth?.status === 'healthy' ? '健康' : systemHealth?.status === 'warning' ? '警告' : '严重'}
              />
              <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
                {systemHealth?.message || '系统运行正常'}
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 紧急通知区域 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card 
            title={
              <Space>
                <WarningOutlined style={{ color: '#faad14' }} />
                <span>低库存物料 ({lowStockMaterialsCount})</span>
              </Space>
            }
            extra={<Button type="link" size="small">查看全部</Button>}
          >
            {lowStockMaterials.length > 0 ? (
              <div>
                {lowStockMaterials.slice(0, 5).map((material) => (
                  <div
                    key={material.id}
                    style={{
                      padding: '8px 0',
                      borderBottom: '1px solid #f0f0f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <Text strong>{material.material_name}</Text>
                      <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                        {material.material_code} | 当前: {material.current_stock || material.stock_quantity} {material.unit}
                      </Text>
                    </div>
                    <Progress
                      percent={Math.round((parseFloat(material.current_stock || material.stock_quantity || 0) / parseFloat(material.safety_stock || material.min_stock || 1)) * 100)}
                      size="small"
                      status="exception"
                      style={{ width: 100 }}
                    />
                  </div>
                ))}
                {lowStockMaterials.length > 5 && (
                  <div style={{ textAlign: 'center', marginTop: 8 }}>
                    <Text type="secondary">还有 {lowStockMaterials.length - 5} 个物料库存不足</Text>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginBottom: 8 }} />
                <div>所有物料库存充足</div>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title={
              <Space>
                <ShoppingCartOutlined style={{ color: '#1890ff' }} />
                <span>紧急生产订单 ({urgentOrders.length})</span>
              </Space>
            }
            extra={<Button type="link" size="small">查看全部</Button>}
          >
            {urgentOrders.length > 0 ? (
              <div>
                {urgentOrders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    style={{
                      padding: '8px 0',
                      borderBottom: '1px solid #f0f0f0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text strong>{order.order_number}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {order.status === 'IN_PROGRESS' ? '进行中' : '计划中'}
                      </Text>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {order.product_name} × {order.quantity}
                      </Text>
                      <Progress
                        percent={order.progress || 0}
                        size="small"
                        style={{ width: 80 }}
                      />
                    </div>
                    {order.planned_end_date && (
                      <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 4 }}>
                        计划完成: {order.planned_end_date}
                      </Text>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginBottom: 8 }} />
                <div>暂无紧急订单</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;