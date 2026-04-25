import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Tag,
  Progress,
  Modal,
  message,
  Timeline,
  Statistic,
  Alert,
  Space,
  Typography,
  Input,
  Select,
  DatePicker,
  Form,
  Badge,
  Tooltip,
  Steps,
  List,
  Descriptions,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  LineChartOutlined,
  CalendarOutlined,
  AlertOutlined,
  BarChartOutlined,
  ThunderboltOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Step } = Steps;

interface OrderRisk {
  id: string;
  order_number: string;
  customer: string;
  product: string;
  quantity: number;
  delivery_date: string;
  current_progress: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  risk_score: number;
  delay_days: number;
  risk_factors: string[];
  mitigation_actions: string[];
  status: 'on_track' | 'at_risk' | 'delayed';
  responsible: string;
}

interface RiskSummary {
  total_orders: number;
  on_track: number;
  at_risk: number;
  delayed: number;
  avg_risk_score: number;
  total_delay_days: number;
  high_risk_orders: number;
}

const DeliveryRiskAssessment: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [orders, setOrders] = useState<OrderRisk[]>([]);
  const [summary, setSummary] = useState<RiskSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderRisk | null>(null);
  const [filteredOrders, setFilteredOrders] = useState<OrderRisk[]>([]);
  const [riskChartData, setRiskChartData] = useState<any[]>([]);

  // 模拟订单风险数据
  const mockOrders: OrderRisk[] = [
    {
      id: 'ORDER-001',
      order_number: 'PO-20240423-001',
      customer: '客户A',
      product: '产品A型',
      quantity: 1000,
      delivery_date: '2024-05-15',
      current_progress: 85,
      risk_level: 'low',
      risk_score: 25,
      delay_days: 0,
      risk_factors: ['物料充足', '产能正常'],
      mitigation_actions: ['正常生产'],
      status: 'on_track',
      responsible: '张三',
    },
    {
      id: 'ORDER-002',
      order_number: 'PO-20240423-002',
      customer: '客户B',
      product: '产品B型',
      quantity: 500,
      delivery_date: '2024-05-10',
      current_progress: 60,
      risk_level: 'medium',
      risk_score: 45,
      delay_days: 2,
      risk_factors: ['关键物料缺货', '设备维护中'],
      mitigation_actions: ['紧急采购物料', '加快设备维修'],
      status: 'at_risk',
      responsible: '李四',
    },
    {
      id: 'ORDER-003',
      order_number: 'PO-20240423-003',
      customer: '客户C',
      product: '产品C型',
      quantity: 2000,
      delivery_date: '2024-05-05',
      current_progress: 40,
      risk_level: 'high',
      risk_score: 68,
      delay_days: 5,
      risk_factors: ['供应商延迟', '生产线故障', '人员不足'],
      mitigation_actions: ['寻找替代供应商', '紧急维修', '加班生产'],
      status: 'at_risk',
      responsible: '王五',
    },
    {
      id: 'ORDER-004',
      order_number: 'PO-20240423-004',
      customer: '客户D',
      product: '产品D型',
      quantity: 800,
      delivery_date: '2024-04-30',
      current_progress: 30,
      risk_level: 'critical',
      risk_score: 85,
      delay_days: 10,
      risk_factors: ['质量事故', '关键设备损坏', '物料不合格'],
      mitigation_actions: ['质量整改', '设备更换', '紧急采购'],
      status: 'delayed',
      responsible: '赵六',
    },
    {
      id: 'ORDER-005',
      order_number: 'PO-20240423-005',
      customer: '客户E',
      product: '产品E型',
      quantity: 1200,
      delivery_date: '2024-05-20',
      current_progress: 95,
      risk_level: 'low',
      risk_score: 15,
      delay_days: 0,
      risk_factors: ['进度正常'],
      mitigation_actions: ['按期完成'],
      status: 'on_track',
      responsible: '钱七',
    },
    {
      id: 'ORDER-006',
      order_number: 'PO-20240423-006',
      customer: '客户F',
      product: '产品F型',
      quantity: 600,
      delivery_date: '2024-05-08',
      current_progress: 70,
      risk_level: 'medium',
      risk_score: 52,
      delay_days: 3,
      risk_factors: ['测试不合格', '返工率高'],
      mitigation_actions: ['加强质量控制', '优化工艺'],
      status: 'at_risk',
      responsible: '孙八',
    },
    {
      id: 'ORDER-007',
      order_number: 'PO-20240423-007',
      customer: '客户G',
      product: '产品G型',
      quantity: 1500,
      delivery_date: '2024-05-12',
      current_progress: 55,
      risk_level: 'high',
      risk_score: 72,
      delay_days: 7,
      risk_factors: ['物流延迟', '海关清关慢'],
      mitigation_actions: ['更换物流商', '加快清关'],
      status: 'at_risk',
      responsible: '周九',
    },
    {
      id: 'ORDER-008',
      order_number: 'PO-20240423-008',
      customer: '客户H',
      product: '产品H型',
      quantity: 900,
      delivery_date: '2024-04-28',
      current_progress: 20,
      risk_level: 'critical',
      risk_score: 92,
      delay_days: 15,
      risk_factors: ['设计变更', '模具损坏', '供应商破产'],
      mitigation_actions: ['紧急设计确认', '制作新模具', '寻找新供应商'],
      status: 'delayed',
      responsible: '吴十',
    },
  ];

  useEffect(() => {
    loadRiskData();
  }, []);

  const loadRiskData = () => {
    setLoading(true);
    setTimeout(() => {
      setOrders(mockOrders);
      setFilteredOrders(mockOrders);
      
      // 计算统计信息
      const total = mockOrders.length;
      const on_track = mockOrders.filter(o => o.status === 'on_track').length;
      const at_risk = mockOrders.filter(o => o.status === 'at_risk').length;
      const delayed = mockOrders.filter(o => o.status === 'delayed').length;
      const total_delay_days = mockOrders.reduce((sum, o) => sum + o.delay_days, 0);
      const avg_risk_score = mockOrders.reduce((sum, o) => sum + o.risk_score, 0) / total;
      const high_risk_orders = mockOrders.filter(o => o.risk_level === 'high' || o.risk_level === 'critical').length;
      
      setSummary({
        total_orders: total,
        on_track,
        at_risk,
        delayed,
        avg_risk_score,
        total_delay_days,
        high_risk_orders,
      });
      
      // 生成风险图表数据
      const chartData = [
        { month: '1月', risk: 35 },
        { month: '2月', risk: 42 },
        { month: '3月', risk: 38 },
        { month: '4月', risk: 55 },
        { month: '5月', risk: 48 },
        { month: '6月', risk: 62 },
      ];
      setRiskChartData(chartData);
      
      setLoading(false);
    }, 1000);
  };

  const handleSearch = (values: any) => {
    let filtered = [...mockOrders];
    
    if (values.order_number) {
      filtered = filtered.filter(o => o.order_number.includes(values.order_number));
    }
    
    if (values.customer) {
      filtered = filtered.filter(o => o.customer.includes(values.customer));
    }
    
    if (values.risk_level) {
      filtered = filtered.filter(o => o.risk_level === values.risk_level);
    }
    
    if (values.status) {
      filtered = filtered.filter(o => o.status === values.status);
    }
    
    if (values.delivery_date) {
      const [start, end] = values.delivery_date;
      filtered = filtered.filter(o => {
        const deliveryDate = dayjs(o.delivery_date);
        return deliveryDate.isAfter(start) && deliveryDate.isBefore(end);
      });
    }
    
    setFilteredOrders(filtered);
    message.success(`找到 ${filtered.length} 条订单记录`);
  };

  const handleViewDetail = (order: OrderRisk) => {
    setSelectedOrder(order);
    setDetailModalVisible(true);
  };

  const handleMitigation = (orderId: string) => {
    message.success(`已为订单 ${orderId} 启动应急措施`);
  };

  const handleReset = () => {
    searchForm.resetFields();
    setFilteredOrders(mockOrders);
  };

  // 风险等级颜色映射
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return '#52c41a';
      case 'medium': return '#faad14';
      case 'high': return '#ff4d4f';
      case 'critical': return '#cf1322';
      default: return '#d9d9d9';
    }
  };

  // 状态颜色映射
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_track': return 'green';
      case 'at_risk': return 'orange';
      case 'delayed': return 'red';
      default: return 'default';
    }
  };

  // 表格列定义
  const columns: ColumnsType<OrderRisk> = [
    {
      title: '订单号',
      dataIndex: 'order_number',
      key: 'order_number',
      width: 150,
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: '客户',
      dataIndex: 'customer',
      key: 'customer',
      width: 120,
    },
    {
      title: '产品',
      dataIndex: 'product',
      key: 'product',
      width: 120,
    },
    {
      title: '交期',
      dataIndex: 'delivery_date',
      key: 'delivery_date',
      width: 120,
      render: (date) => (
        <Space>
          <CalendarOutlined />
          <Text>{date}</Text>
        </Space>
      ),
    },
    {
      title: '进度',
      dataIndex: 'current_progress',
      key: 'current_progress',
      width: 150,
      render: (progress) => (
        <div>
          <Progress percent={progress} size="small" />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {progress}%
          </Text>
        </div>
      ),
    },
    {
      title: '风险等级',
      dataIndex: 'risk_level',
      key: 'risk_level',
      width: 120,
      render: (level) => {
        const color = getRiskColor(level);
        const icon = level === 'critical' ? <ExclamationCircleOutlined /> : 
                    level === 'high' ? <WarningOutlined /> : 
                    level === 'medium' ? <ClockCircleOutlined /> : <CheckCircleOutlined />;
        return (
          <Tag color={color} icon={icon}>
            {level === 'low' ? '低风险' : 
             level === 'medium' ? '中风险' : 
             level === 'high' ? '高风险' : '紧急'}
          </Tag>
        );
      },
    },
    {
      title: '风险评分',
      dataIndex: 'risk_score',
      key: 'risk_score',
      width: 100,
      render: (score) => {
        const color = score < 30 ? '#52c41a' : 
                     score < 60 ? '#faad14' : 
                     score < 80 ? '#ff4d4f' : '#cf1322';
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: 'bold',
              color 
            }}>
              {score}
            </div>
            <Progress 
              percent={score} 
              size="small" 
              showInfo={false}
              strokeColor={color}
            />
          </div>
        );
      },
    },
    {
      title: '延迟天数',
      dataIndex: 'delay_days',
      key: 'delay_days',
      width: 100,
      render: (days) => (
        <Tag color={days === 0 ? 'green' : days <= 3 ? 'orange' : 'red'}>
          {days === 0 ? '准时' : `延迟${days}天`}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const text = status === 'on_track' ? '正常' : 
                    status === 'at_risk' ? '有风险' : '已延迟';
        return (
          <Tag color={getStatusColor(status)}>
            {text}
          </Tag>
        );
      },
    },
    {
      title: '负责人',
      dataIndex: 'responsible',
      key: 'responsible',
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.risk_level !== 'low' && (
            <Button
              type="link"
              danger
              icon={<ThunderboltOutlined />}
              onClick={() => handleMitigation(record.id)}
            >
              应急
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>
        <AlertOutlined /> 交期风险智能评估
      </Title>
      
      {/* 风险概览卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总订单数"
              value={summary?.total_orders || 0}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="高风险订单"
              value={summary?.high_risk_orders || 0}
              valueStyle={{ color: '#cf1322' }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均风险分"
              value={summary?.avg_risk_score || 0}
              precision={1}
              valueStyle={{ color: '#faad14' }}
              prefix={<LineChartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总延迟天数"
              value={summary?.total_delay_days || 0}
              suffix="天"
              valueStyle={{ color: '#ff4d4f' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 风险分布 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card title="订单状态分布">
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="dashboard"
                percent={summary ? (summary.on_track / summary.total_orders * 100) : 0}
                strokeColor="#52c41a"
                format={() => `${summary?.on_track || 0}个`}
              />
              <Text type="secondary">正常订单</Text>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="风险订单分布">
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="dashboard"
                percent={summary ? (summary.at_risk / summary.total_orders * 100) : 0}
                strokeColor="#faad14"
                format={() => `${summary?.at_risk || 0}个`}
              />
              <Text type="secondary">有风险订单</Text>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="延迟订单分布">
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="dashboard"
                percent={summary ? (summary.delayed / summary.total_orders * 100) : 0}
                strokeColor="#ff4d4f"
                format={() => `${summary?.delayed || 0}个`}
              />
              <Text type="secondary">已延迟订单</Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 交期对比曲线图 */}
      <Card 
        title="交期风险趋势" 
        style={{ marginBottom: 16 }}
        extra={
          <Text type="secondary">最近6个月风险评分趋势</Text>
        }
      >
        <div style={{ height: '200px', padding: '20px' }}>
          {/* 这里应该是一个图表组件，暂时用模拟数据展示 */}
          <div style={{ display: 'flex', height: '100%', alignItems: 'flex-end' }}>
            {riskChartData.map((item, index) => (
              <div
                key={index}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  margin: '0 10px',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: `${item.risk * 2}px`,
                    backgroundColor: item.risk < 40 ? '#52c41a' : 
                                   item.risk < 60 ? '#faad14' : '#ff4d4f',
                    borderRadius: '4px 4px 0 0',
                    transition: 'all 0.3s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                />
                <div style={{ marginTop: '8px', fontSize: '12px' }}>
                  {item.month}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  {item.risk}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* 搜索和过滤 */}
      <Card 
        title="订单风险查询" 
        style={{ marginBottom: 16 }}
        extra={
          <Button icon={<FilterOutlined />} onClick={handleReset}>
            重置
          </Button>
        }
      >
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
        >
          <Form.Item name="order_number" label="订单号">
            <Input placeholder="输入订单号" style={{ width: 150 }} />
          </Form.Item>

          <Form.Item name="customer" label="客户">
            <Input placeholder="输入客户名称" style={{ width: 150 }} />
          </Form.Item>

          <Form.Item name="risk_level" label="风险等级">
            <Select placeholder="选择风险等级" style={{ width: 120 }}>
              <Option value="low">低风险</Option>
              <Option value="medium">中风险</Option>
              <Option value="high">高风险</Option>
              <Option value="critical">紧急</Option>
            </Select>
          </Form.Item>

          <Form.Item name="status" label="订单状态">
            <Select placeholder="选择状态" style={{ width: 120 }}>
              <Option value="on_track">正常</Option>
              <Option value="at_risk">有风险</Option>
              <Option value="delayed">已延迟</Option>
            </Select>
          </Form.Item>

          <Form.Item name="delivery_date" label="交期范围">
            <RangePicker />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              icon={<SearchOutlined />}
            >
              搜索
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 订单风险表格 */}
      <Card title="订单风险列表">
        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1500 }}
        />
      </Card>

      {/* 风险原因拆解 */}
      <Card 
        title="风险原因拆解清单" 
        style={{ marginTop: 16 }}
        extra={
          <Text type="secondary">按频率排序的风险因素</Text>
        }
      >
        <Row gutter={16}>
          <Col span={12}>
            <List
              header={<Text strong>高频风险因素</Text>}
              dataSource={[
                '物料供应延迟',
                '设备故障',
                '质量问题',
                '人员不足',
                '工艺问题',
              ]}
              renderItem={(item, index) => (
                <List.Item>
                  <Space>
                    <Badge count={index + 1} style={{ backgroundColor: '#ff4d4f' }} />
                    <Text>{item}</Text>
                    <Tag color="red">高频</Tag>
                  </Space>
                </List.Item>
              )}
            />
          </Col>
          <Col span={12}>
            <List
              header={<Text strong>应急措施建议</Text>}
              dataSource={[
                '建立备用供应商',
                '制定设备维护计划',
                '加强质量控制',
                '培训多能工',
                '优化工艺流程',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Space>
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    <Text>{item}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </Col>
        </Row>
      </Card>

      {/* 订单详情模态框 */}
      <Modal
        title="订单风险详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={800}
        footer={null}
      >
        {selectedOrder && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="订单号">{selectedOrder.order_number}</Descriptions.Item>
              <Descriptions.Item label="客户">{selectedOrder.customer}</Descriptions.Item>
              <Descriptions.Item label="产品">{selectedOrder.product}</Descriptions.Item>
              <Descriptions.Item label="数量">{selectedOrder.quantity}</Descriptions.Item>
              <Descriptions.Item label="交期">{selectedOrder.delivery_date}</Descriptions.Item>
              <Descriptions.Item label="当前进度">
                <Progress percent={selectedOrder.current_progress} />
              </Descriptions.Item>
              <Descriptions.Item label="风险等级">
                <Tag color={getRiskColor(selectedOrder.risk_level)}>
                  {selectedOrder.risk_level === 'low' ? '低风险' : 
                   selectedOrder.risk_level === 'medium' ? '中风险' : 
                   selectedOrder.risk_level === 'high' ? '高风险' : '紧急'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="风险评分">
                <Text strong style={{ color: getRiskColor(selectedOrder.risk_level) }}>
                  {selectedOrder.risk_score}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="延迟天数">
                <Tag color={selectedOrder.delay_days === 0 ? 'green' : 'red'}>
                  {selectedOrder.delay_days === 0 ? '准时' : `延迟${selectedOrder.delay_days}天`}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={getStatusColor(selectedOrder.status)}>
                  {selectedOrder.status === 'on_track' ? '正常' : 
                   selectedOrder.status === 'at_risk' ? '有风险' : '已延迟'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="负责人">{selectedOrder.responsible}</Descriptions.Item>
            </Descriptions>

            {/* 风险因素分析 */}
            <div style={{ marginTop: 24 }}>
              <Title level={5}>风险因素分析</Title>
              <Alert
                message={`发现 ${selectedOrder.risk_factors.length} 个风险因素`}
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Steps direction="vertical" size="small">
                {selectedOrder.risk_factors.map((factor, index) => (
                  <Step
                    key={index}
                    title={factor}
                    status="error"
                    description="需要立即处理"
                  />
                ))}
              </Steps>
            </div>

            {/* 应急措施 */}
            <div style={{ marginTop: 24 }}>
              <Title level={5}>应急措施建议</Title>
              <Timeline>
                {selectedOrder.mitigation_actions.map((action, index) => (
                  <Timeline.Item key={index} color="green">
                    <p>{action}</p>
                    <p style={{ fontSize: '12px', color: '#666' }}>
                      优先级: {index === 0 ? '高' : index === 1 ? '中' : '低'}
                    </p>
                  </Timeline.Item>
                ))}
              </Timeline>
            </div>

            {/* 行动计划 */}
            <div style={{ marginTop: 24 }}>
              <Title level={5}>行动计划</Title>
              <Alert
                message={
                  selectedOrder.risk_level === 'low' ? 
                  '风险较低，按计划执行即可' :
                  selectedOrder.risk_level === 'medium' ? 
                  '需要关注风险因素，制定预防措施' :
                  selectedOrder.risk_level === 'high' ? 
                  '需要立即采取应急措施' :
                  '紧急情况，需要启动应急预案'
                }
                type={
                  selectedOrder.risk_level === 'low' ? 'success' :
                  selectedOrder.risk_level === 'medium' ? 'info' :
                  selectedOrder.risk_level === 'high' ? 'warning' : 'error'
                }
                showIcon
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DeliveryRiskAssessment;