import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Select,
  Tag,
  message,
  Typography,
  Row,
  Col,
  Statistic,
  DatePicker,
} from 'antd';

const { Option } = Select;
import {
  ScheduleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CarOutlined,
  ReloadOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;
const { RangePicker } = DatePicker;

interface ShipmentPlan {
  id: number;
  plan_number: string;
  order_number: string;
  customer: string;
  product: string;
  quantity: number;
  unit: string;
  planned_date: string;
  warehouse: string;
  status: 'draft' | 'confirmed' | 'loading' | 'shipped';
  priority: string;
  sales_person: string;
}

const ShipmentPlanning: React.FC = () => {
  const [data, setData] = useState<ShipmentPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: ShipmentPlan[] = [
        { id: 1, plan_number: 'SP-2026-0030', order_number: 'SO-2026-0030', customer: '深圳华强科技', product: '智能电表 A100', quantity: 500, unit: '台', planned_date: '2026-04-25', warehouse: '成品仓', status: 'confirmed', priority: '高', sales_person: '张三' },
        { id: 2, plan_number: 'SP-2026-0031', order_number: 'SO-2026-0031', customer: '广州电力设备', product: '工业传感器 B200', quantity: 200, unit: '台', planned_date: '2026-04-24', warehouse: '成品仓', status: 'loading', priority: '高', sales_person: '李四' },
        { id: 3, plan_number: 'SP-2026-0032', order_number: 'SO-2026-0032', customer: '东莞精密制造', product: '变频器 V300', quantity: 100, unit: '套', planned_date: '2026-04-26', warehouse: '成品仓', status: 'draft', priority: '中', sales_person: '张三' },
        { id: 4, plan_number: 'SP-2026-0033', order_number: 'SO-2026-0033', customer: '上海电气集团', product: '控制器 C500', quantity: 300, unit: '台', planned_date: '2026-04-23', warehouse: '成品仓', status: 'shipped', priority: '紧急', sales_person: '王五' },
        { id: 5, plan_number: 'SP-2026-0034', order_number: 'SO-2026-0034', customer: '深圳华强科技', product: '智能电表 A100', quantity: 200, unit: '台', planned_date: '2026-04-28', warehouse: '成品仓', status: 'draft', priority: '低', sales_person: '赵六' },
        { id: 6, plan_number: 'SP-2026-0035', order_number: 'SO-2026-0035', customer: '佛山照明', product: 'LED驱动模组 D400', quantity: 1000, unit: '个', planned_date: '2026-04-24', warehouse: '成品仓', status: 'confirmed', priority: '高', sales_person: '李四' },
      ];

      let filtered = mockData;
      if (filterStatus !== 'all') filtered = mockData.filter(d => d.status === filterStatus);
      setData(filtered);
    } catch (error) {
      message.error('获取出货计划失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterStatus]);

  const getStatusTag = (s: string) => {
    const m: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      confirmed: { color: 'blue', text: '已确认' },
      loading: { color: 'processing', text: '装车中' },
      shipped: { color: 'success', text: '已发货' },
    };
    return <Tag color={m[s]?.color}>{m[s]?.text}</Tag>;
  };

  const getPriorityTag = (p: string) => {
    const m: Record<string, string> = { '紧急': '#f50', '高': 'error', '中': 'warning', '低': 'default' };
    return <Tag color={m[p]}>{p}</Tag>;
  };

  const columns: ColumnsType<ShipmentPlan> = [
    { title: '计划编号', dataIndex: 'plan_number', key: 'plan_number', width: 140, render: (t) => <Text code>{t}</Text> },
    { title: '订单号', dataIndex: 'order_number', key: 'order_number', width: 130 },
    { title: '客户', dataIndex: 'customer', key: 'customer', width: 140, ellipsis: true },
    { title: '产品', dataIndex: 'product', key: 'product', width: 140 },
    { title: '数量', key: 'qty', width: 100, render: (_, r) => `${r.quantity.toLocaleString()} ${r.unit}` },
    { title: '计划日期', dataIndex: 'planned_date', key: 'planned_date', width: 100 },
    { title: '仓库', dataIndex: 'warehouse', key: 'warehouse', width: 80 },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 70, render: (p) => getPriorityTag(p) },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => getStatusTag(s) },
    { title: '业务员', dataIndex: 'sales_person', key: 'sales_person', width: 70 },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="本月计划" value={42} suffix="单" prefix={<ScheduleOutlined />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="待发货" value={data.filter(d => d.status === 'confirmed').length} prefix={<ClockCircleOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="装车中" value={data.filter(d => d.status === 'loading').length} prefix={<CarOutlined />} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已发货" value={data.filter(d => d.status === 'shipped').length} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
      </Row>

      <Card
        title={<Space><ScheduleOutlined />出货计划</Space>}
        extra={
          <Space>
            <Select value={filterStatus} onChange={setFilterStatus} style={{ width: 110 }}>
              <Option value="all">全部状态</Option>
              <Option value="draft">草稿</Option>
              <Option value="confirmed">已确认</Option>
              <Option value="loading">装车中</Option>
              <Option value="shipped">已发货</Option>
            </Select>
            <RangePicker size="small" />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />}>新建计划</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1200 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>
    </div>
  );
};

export default ShipmentPlanning;
