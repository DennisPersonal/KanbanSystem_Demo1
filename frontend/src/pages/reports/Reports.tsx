import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  DatePicker,
  Select,
  Button,
  Space,
  Table,
  Progress,
  Tag,
  Tabs,
  Tooltip,
  Empty,
  Spin,
} from 'antd';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  DashboardOutlined,
  DownloadOutlined,
  ReloadOutlined,
  FileTextOutlined,
  BarChartOutlined,
  PieChartOutlined,
  LineChartOutlined,
  CalendarOutlined,
  FilterOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { TabPane } = Tabs;

const Reports: React.FC = () => {
  // 本地状态
  const [dateRange, setDateRange] = useState<any>([null, null]);
  const [reportType, setReportType] = useState('production');
  const [timeRange, setTimeRange] = useState('week');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  // 模拟数据
  const mockData = {
    production: {
      title: '生产报表',
      stats: [
        { label: '总订单数', value: 156, change: '+12%', color: '#1890ff' },
        { label: '完成订单', value: 128, change: '+8%', color: '#52c41a' },
        { label: '进行中', value: 18, change: '-3%', color: '#faad14' },
        { label: '平均完成率', value: 92.5, change: '+2.3%', color: '#722ed1', suffix: '%' },
      ],
      trendData: [
        { date: '04-15', orders: 12, completed: 10, efficiency: 85 },
        { date: '04-16', orders: 15, completed: 13, efficiency: 88 },
        { date: '04-17', orders: 18, completed: 16, efficiency: 90 },
        { date: '04-18', orders: 14, completed: 12, efficiency: 86 },
        { date: '04-19', orders: 20, completed: 18, efficiency: 92 },
        { date: '04-20', orders: 16, completed: 15, efficiency: 94 },
        { date: '04-21', orders: 22, completed: 20, efficiency: 91 },
      ],
      categoryData: [
        { category: '智能手表', quantity: 450, percentage: 35 },
        { category: '无线耳机', quantity: 320, percentage: 25 },
        { category: '智能音箱', quantity: 280, percentage: 22 },
        { category: '平板电脑', quantity: 180, percentage: 14 },
        { category: '其他', quantity: 50, percentage: 4 },
      ],
      efficiencyData: [
        { station: '组装线', efficiency: 95, target: 90 },
        { station: '测试线', efficiency: 92, target: 95 },
        { station: '包装线', efficiency: 98, target: 95 },
        { station: '质检线', efficiency: 96, target: 95 },
      ],
    },
    inventory: {
      title: '库存报表',
      stats: [
        { label: '物料种类', value: 156, change: '+5%', color: '#1890ff' },
        { label: '库存总量', value: 12560, change: '+8%', color: '#52c41a', suffix: '件' },
        { label: '低库存', value: 12, change: '-2%', color: '#faad14' },
        { label: '缺货物料', value: 3, change: '0%', color: '#f5222d' },
      ],
      trendData: [
        { date: '04-15', in: 450, out: 320, balance: 12560 },
        { date: '04-16', in: 380, out: 410, balance: 12530 },
        { date: '04-17', in: 520, out: 480, balance: 12570 },
        { date: '04-18', in: 410, out: 390, balance: 12590 },
        { date: '04-19', in: 480, out: 520, balance: 12550 },
        { date: '04-20', in: 550, out: 510, balance: 12590 },
        { date: '04-21', in: 490, out: 470, balance: 12610 },
      ],
      categoryData: [
        { category: '原材料', quantity: 4500, percentage: 36, value: 225000 },
        { category: '半成品', quantity: 3200, percentage: 25, value: 160000 },
        { category: '成品', quantity: 2800, percentage: 22, value: 420000 },
        { category: '包装材料', quantity: 1500, percentage: 12, value: 45000 },
        { category: '其他', quantity: 610, percentage: 5, value: 30500 },
      ],
      turnoverData: [
        { material: '不锈钢板', turnover: 12.5, days: 29 },
        { material: '电子元件', turnover: 8.2, days: 44 },
        { material: '塑料外壳', turnover: 15.3, days: 24 },
        { material: '包装盒', turnover: 6.8, days: 54 },
      ],
    },
    quality: {
      title: '质量报表',
      stats: [
        { label: '检验总数', value: 2450, change: '+15%', color: '#1890ff' },
        { label: '合格数', value: 2380, change: '+14%', color: '#52c41a' },
        { label: '不合格数', value: 70, change: '+5%', color: '#f5222d' },
        { label: '合格率', value: 97.1, change: '+0.8%', color: '#722ed1', suffix: '%' },
      ],
      trendData: [
        { date: '04-15', inspections: 320, passed: 312, rate: 97.5 },
        { date: '04-16', inspections: 350, passed: 340, rate: 97.1 },
        { date: '04-17', inspections: 380, passed: 370, rate: 97.4 },
        { date: '04-18', inspections: 310, passed: 300, rate: 96.8 },
        { date: '04-19', inspections: 400, passed: 390, rate: 97.5 },
        { date: '04-20', inspections: 370, passed: 360, rate: 97.3 },
        { date: '04-21', inspections: 420, passed: 410, rate: 97.6 },
      ],
      defectData: [
        { category: '外观缺陷', count: 28, percentage: 40 },
        { category: '尺寸偏差', count: 18, percentage: 26 },
        { category: '功能故障', count: 12, percentage: 17 },
        { category: '包装问题', count: 8, percentage: 11 },
        { category: '其他', count: 4, percentage: 6 },
      ],
      productQualityData: [
        { product: '智能手表', rate: 98.5, defects: 8 },
        { product: '无线耳机', rate: 96.8, defects: 15 },
        { product: '智能音箱', rate: 97.2, defects: 12 },
        { product: '平板电脑', rate: 98.1, defects: 6 },
      ],
    },
  };

  // 加载报表数据
  useEffect(() => {
    loadReportData();
  }, [reportType, timeRange]);

  const loadReportData = () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      setReportData(mockData[reportType as keyof typeof mockData]);
      setLoading(false);
    }, 800);
  };

  // 导出报表
  const handleExport = () => {
    message.success('报表导出功能开发中...');
  };

  // 刷新数据
  const handleRefresh = () => {
    loadReportData();
  };

  // 生产报表图表颜色
  const PRODUCTION_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  const INVENTORY_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  const QUALITY_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载报表数据中...</div>
      </div>
    );
  }

  if (!reportData) {
    return <Empty description="暂无报表数据" />;
  }

  return (
    <div>
      {/* 标题和筛选器 */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={12}>
            <Space>
              <DashboardOutlined style={{ fontSize: 24, color: '#1890ff' }} />
              <Title level={2} style={{ margin: 0 }}>{reportData.title}</Title>
            </Space>
          </Col>
          <Col xs={24} md={12}>
            <Space style={{ float: 'right' }}>
              <Select
                value={reportType}
                onChange={setReportType}
                style={{ width: 120 }}
                suffixIcon={<FileTextOutlined />}
              >
                <Option value="production">生产报表</Option>
                <Option value="inventory">库存报表</Option>
                <Option value="quality">质量报表</Option>
              </Select>
              <Select
                value={timeRange}
                onChange={setTimeRange}
                style={{ width: 100 }}
                suffixIcon={<CalendarOutlined />}
              >
                <Option value="day">今日</Option>
                <Option value="week">本周</Option>
                <Option value="month">本月</Option>
                <Option value="quarter">本季</Option>
                <Option value="year">本年</Option>
              </Select>
              <RangePicker
                style={{ width: 240 }}
                suffixIcon={<CalendarOutlined />}
                value={dateRange}
                onChange={setDateRange}
              />
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
                loading={loading}
              >
                刷新
              </Button>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={handleExport}
              >
                导出
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {reportData.stats.map((stat: any, index: number) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card size="small">
              <Statistic
                title={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                valueStyle={{ color: stat.color }}
              />
              <Text type={stat.change.startsWith('+') ? 'success' : 'danger'} style={{ fontSize: 12 }}>
                {stat.change} 较上周
              </Text>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 图表区域 */}
      <Tabs defaultActiveKey="trend">
        <TabPane
          tab={
            <span>
              <LineChartOutlined />
              趋势分析
            </span>
          }
          key="trend"
        >
          <Card>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={reportData.trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                {reportType === 'production' && (
                  <>
                    <Line type="monotone" dataKey="orders" stroke="#8884d8" name="订单数" />
                    <Line type="monotone" dataKey="completed" stroke="#82ca9d" name="完成数" />
                    <Line type="monotone" dataKey="efficiency" stroke="#ffc658" name="效率(%)" />
                  </>
                )}
                {reportType === 'inventory' && (
                  <>
                    <Line type="monotone" dataKey="in" stroke="#82ca9d" name="入库数" />
                    <Line type="monotone" dataKey="out" stroke="#8884d8" name="出库数" />
                    <Area type="monotone" dataKey="balance" stroke="#ffc658" fill="#ffc658" fillOpacity={0.3} name="库存余额" />
                  </>
                )}
                {reportType === 'quality' && (
                  <>
                    <Line type="monotone" dataKey="inspections" stroke="#8884d8" name="检验数" />
                    <Line type="monotone" dataKey="passed" stroke="#82ca9d" name="合格数" />
                    <Line type="monotone" dataKey="rate" stroke="#ffc658" name="合格率(%)" />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </TabPane>

        <TabPane
          tab={
            <span>
              <PieChartOutlined />
              分类分析
            </span>
          }
          key="category"
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card title="分类分布">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={reportData.categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percentage }) => `${category}: ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="percentage"
                    >
                      {(reportType === 'production' ? PRODUCTION_COLORS : 
                        reportType === 'inventory' ? INVENTORY_COLORS : QUALITY_COLORS).map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card title="详细数据">
                <Table
                  columns={[
                    { title: '分类', dataIndex: 'category', key: 'category' },
                    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
                    { title: '占比', dataIndex: 'percentage', key: 'percentage', render: (text) => `${text}%` },
                    reportType === 'inventory' && { title: '价值', dataIndex: 'value', key: 'value', render: (text) => `¥${text.toLocaleString()}` },
                  ].filter(Boolean)}
                  dataSource={reportData.categoryData}
                  rowKey="category"
                  pagination={false}
                  size="small"
                />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane
          tab={
            <span>
              <BarChartOutlined />
              详细分析
            </span>
          }
          key="detail"
        >
          {reportType === 'production' && (
            <Card title="产线效率分析">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.efficiencyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="station" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Bar dataKey="efficiency" fill="#8884d8" name="实际效率(%)" />
                  <Bar dataKey="target" fill="#82ca9d" name="目标效率(%)" />
                </BarChart>
              </ResponsiveContainer>
              <Table
                columns={[
                  { title: '产线', dataIndex: 'station', key: 'station' },
                  { 
                    title: '效率', 
                    dataIndex: 'efficiency', 
                    key: 'efficiency',
                    render: (text, record) => (
                      <div>
                        <Progress percent={text} size="small" />
                        <Text type={text >= record.target ? 'success' : 'danger'} style={{ fontSize: 12 }}>
                          {text}% (目标: {record.target}%)
                        </Text>
                      </div>
                    ),
                  },
                  { 
                    title: '状态', 
                    key: 'status',
                    render: (_, record) => (
                      <Tag color={record.efficiency >= record.target ? 'green' : 'red'}>
                        {record.efficiency >= record.target ? '达标' : '未达标'}
                      </Tag>
                    ),
                  },
                ]}
                dataSource={reportData.efficiencyData}
                rowKey="station"
                pagination={false}
                size="small"
              />
            </Card>
          )}

          {reportType === 'inventory' && (
            <Card title="物料周转分析">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.turnoverData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="material" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="turnover" fill="#8884d8" name="周转率(次/年)" />
                  <Line yAxisId="right" type="monotone" dataKey="days" stroke="#ffc658" name="周转天数" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {reportType === 'quality' && (
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="缺陷分类">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.defectData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8884d8" name="缺陷数量" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="产品质量">
                  <Table
                    columns={[
                      { title: '产品', dataIndex: 'product', key: 'product' },
                      { 
                        title: '合格率', 
                        dataIndex: 'rate', 
                        key: 'rate',
                        render: (text) => (
                          <Progress percent={text} size="small" status={text >= 97 ? 'success' : 'normal'} />
                        ),
                      },
                      { title: '缺陷数', dataIndex: 'defects', key: 'defects' },
                      { 
                        title: '等级', 
                        key: 'level',
                        render: (_, record) => {
                          let level = 'A';
                          let color = 'green';
                          if (record.rate < 95) {
                            level = 'C';
                            color = 'red';
                          } else if (record.rate < 97) {
                            level = 'B';
                            color = 'orange';
                          }
                          return <Tag color={color}>{level}级</Tag>;
                        },
                      },
                    ]}
                    dataSource={reportData.productQualityData}
                    rowKey="product"
                    pagination={false}
                    size="small"
                  />
                </Card>
              </Col>
            </Row>
          )}
        </TabPane>
      </Tabs>

      {/* 数据汇总 */}
      <Card title="数据汇总" style={{ marginTop: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={8}>
            <Card size="small" title="关键指标">
              <Space direction="vertical" style={{ width: '100%' }}>
                {reportData.stats.map((stat: any, index: number) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>{stat.label}</Text>
                    <Text strong style={{ color: stat.color }}>
                      {stat.value}{stat.suffix || ''}
                    </Text>
                  </div>
                ))}
              </Space>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card size="small" title="趋势分析">
              <Space direction="vertical" style={{ width: '100%' }}>
                {reportData.trendData.slice(-3).map((item: any, index: number) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>{item.date}</Text>
                    <Text>
                      {reportType === 'production' && `订单: ${item.orders}, 完成: ${item.completed}`}
                      {reportType === 'inventory' && `入库: ${item.in}, 出库: ${item.out}`}
                      {reportType === 'quality' && `检验: ${item.inspections}, 合格: ${item.passed}`}
                    </Text>
                  </div>
                ))}
              </Space>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card size="small" title="建议措施">
              <Space direction="vertical" style={{ width: '100%' }}>
                {reportType === 'production' && (
                  <>
                    <Text>• 提高组装线效率至目标水平</Text>
                    <Text>• 优化生产计划，减少等待时间</Text>
                    <Text>• 加强设备维护，减少故障停机</Text>
                  </>
                )}
                {reportType === 'inventory' && (
                  <>
                    <Text>• 优化包装盒库存，提高周转率</Text>
                    <Text>• 建立安全库存预警机制</Text>
                    <Text>• 实施ABC分类管理</Text>
                  </>
                )}
                {reportType === 'quality' && (
                  <>
                    <Text>• 加强无线耳机外观检查</Text>
                    <Text>• 优化尺寸检测流程</Text>
                    <Text>• 提高质检员培训频率</Text>
                  </>
                )}
              </Space>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default Reports;