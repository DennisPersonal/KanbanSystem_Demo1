import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Progress,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Select,
  DatePicker,
  Timeline,
  Badge,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  LineChartOutlined,
  WarningOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface ProductionProgress {
  id: number;
  order_number: string;
  product_name: string;
  planned_quantity: number;
  completed_quantity: number;
  progress: number;
  current_step: number;
  total_steps: number;
  current_step_name: string;
  status: string;
  planned_start: string;
  planned_end: string;
  actual_start: string;
  production_line: string;
  operator: string;
  quality_status: string;
  bottleneck: boolean;
  delay_days: number;
}

const ProductionProgress: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<ProductionProgress[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: ProductionProgress[] = [
        { id: 1, order_number: 'MO-2026-0001', product_name: '智能电表 A100', planned_quantity: 1000, completed_quantity: 650, progress: 65, current_step: 13, total_steps: 20, current_step_name: '组装-线束连接', status: 'in_progress', planned_start: '2026-04-10', planned_end: '2026-04-25', actual_start: '2026-04-10', production_line: '产线A', operator: '张三', quality_status: 'good', bottleneck: false, delay_days: 0 },
        { id: 2, order_number: 'MO-2026-0002', product_name: '工业传感器 B200', planned_quantity: 500, completed_quantity: 500, progress: 100, current_step: 20, total_steps: 20, current_step_name: '终检包装', status: 'completed', planned_start: '2026-04-08', planned_end: '2026-04-20', actual_start: '2026-04-08', production_line: '产线B', operator: '李四', quality_status: 'good', bottleneck: false, delay_days: 0 },
        { id: 3, order_number: 'MO-2026-0003', product_name: '变频器 V300', planned_quantity: 200, completed_quantity: 80, progress: 40, current_step: 8, total_steps: 20, current_step_name: '组装-主板安装', status: 'in_progress', planned_start: '2026-04-12', planned_end: '2026-04-28', actual_start: '2026-04-12', production_line: '产线A', operator: '王五', quality_status: 'warning', bottleneck: false, delay_days: 0 },
        { id: 4, order_number: 'MO-2026-0004', product_name: '控制器 C500', planned_quantity: 300, completed_quantity: 0, progress: 0, current_step: 1, total_steps: 20, current_step_name: '备料', status: 'planned', planned_start: '2026-04-25', planned_end: '2026-05-10', actual_start: '', production_line: '产线C', operator: '赵六', quality_status: 'pending', bottleneck: false, delay_days: 0 },
        { id: 5, order_number: 'MO-2026-0005', product_name: '智能电表 A100', planned_quantity: 800, completed_quantity: 720, progress: 90, current_step: 18, total_steps: 20, current_step_name: '测试-老化测试', status: 'in_progress', planned_start: '2026-04-05', planned_end: '2026-04-22', actual_start: '2026-04-05', production_line: '产线A', operator: '张三', quality_status: 'good', bottleneck: true, delay_days: -2 },
        { id: 6, order_number: 'MO-2026-0006', product_name: '工业传感器 B200', planned_quantity: 400, completed_quantity: 150, progress: 37, current_step: 7, total_steps: 20, current_step_name: '组装-传感器校准', status: 'in_progress', planned_start: '2026-04-14', planned_end: '2026-04-26', actual_start: '2026-04-15', production_line: '产线B', operator: '李四', quality_status: 'warning', bottleneck: false, delay_days: 1 },
        { id: 7, order_number: 'MO-2026-0007', product_name: '驱动器 D800', planned_quantity: 150, completed_quantity: 0, progress: 0, current_step: 0, total_steps: 20, current_step_name: '待排产', status: 'planned', planned_start: '2026-05-01', planned_end: '2026-05-15', actual_start: '', production_line: '', operator: '', quality_status: 'pending', bottleneck: false, delay_days: 0 },
        { id: 8, order_number: 'MO-2026-0008', product_name: '智能电表 A100', planned_quantity: 1200, completed_quantity: 300, progress: 25, current_step: 5, total_steps: 20, current_step_name: 'SMT贴片', status: 'in_progress', planned_start: '2026-04-18', planned_end: '2026-05-05', actual_start: '2026-04-19', production_line: '产线A', operator: '王五', quality_status: 'good', bottleneck: true, delay_days: 1 },
      ];

      let filtered = mockData;
      if (filterStatus !== 'all') filtered = mockData.filter(d => d.status === filterStatus);
      setData(filtered);
    } catch (error) {
      message.error('获取生产进度数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterStatus]);

  const getStatusTag = (status: string) => {
    const map: Record<string, { color: string; text: string; icon: any }> = {
      planned: { color: 'default', text: '待排产', icon: <ClockCircleOutlined /> },
      in_progress: { color: 'processing', text: '生产中', icon: <SyncOutlined spin /> },
      completed: { color: 'success', text: '已完成', icon: <CheckCircleOutlined /> },
      cancelled: { color: 'error', text: '已取消', icon: <CloseCircleOutlined /> },
    };
    return <Tag icon={map[status]?.icon} color={map[status]?.color}>{map[status]?.text}</Tag>;
  };

  const inProgressCount = data.filter(d => d.status === 'in_progress').length;
  const completedCount = data.filter(d => d.status === 'completed').length;
  const totalQty = data.reduce((s, d) => s + d.planned_quantity, 0);
  const completedQty = data.reduce((s, d) => s + d.completed_quantity, 0);
  const delayCount = data.filter(d => d.delay_days > 0).length;

  const columns: ColumnsType<ProductionProgress> = [
    { title: '工单号', dataIndex: 'order_number', key: 'order_number', width: 140, render: (t) => <Text code>{t}</Text> },
    { title: '产品名称', dataIndex: 'product_name', key: 'product_name', width: 150, render: (t) => <Text strong>{t}</Text> },
    { title: '计划/完成', key: 'qty', width: 140, render: (_, r) => `${r.completed_quantity} / ${r.planned_quantity}` },
    {
      title: '生产进度', dataIndex: 'progress', key: 'progress', width: 160,
      sorter: (a, b) => a.progress - b.progress,
      render: (p, r) => (
        <div>
          <Progress percent={p} size="small"
            strokeColor={p === 100 ? '#52c41a' : p >= 50 ? '#1890ff' : p >= 25 ? '#faad14' : '#f5222d'}
            status={p === 100 ? 'success' : 'active'} />
        </div>
      ),
    },
    { title: '工序进度', key: 'step', width: 130, render: (_, r) => `${r.current_step} / ${r.total_steps} 道` },
    { title: '当前工序', dataIndex: 'current_step_name', key: 'current_step_name', width: 160, ellipsis: true },
    { title: '状态', dataIndex: 'status', key: 'status', width: 90, render: (s) => getStatusTag(s) },
    {
      title: '交期状态', key: 'delivery', width: 110,
      render: (_, r) => {
        if (r.status === 'completed') return <Tag color="success">已按时</Tag>;
        if (r.delay_days > 3) return <Tag color="error">延迟 {r.delay_days} 天</Tag>;
        if (r.delay_days > 0) return <Tag color="warning">延迟 {r.delay_days} 天</Tag>;
        if (r.delay_days < 0) return <Tag color="blue">提前 {-r.delay_days} 天</Tag>;
        return <Tag>正常</Tag>;
      },
    },
    {
      title: '瓶颈', key: 'bottleneck', width: 70,
      render: (_, r) => r.bottleneck ? <Badge count="瓶颈" style={{ backgroundColor: '#f5222d' }} /> : null,
    },
    { title: '产线', dataIndex: 'production_line', key: 'production_line', width: 80, render: (t) => t || '-' },
    { title: '负责人', dataIndex: 'operator', key: 'operator', width: 80, render: (t) => t || '-' },
    {
      title: '质量', dataIndex: 'quality_status', key: 'quality_status', width: 80,
      render: (s) => {
        const map: Record<string, { color: string; text: string }> = {
          good: { color: 'success', text: '良好' },
          warning: { color: 'warning', text: '需关注' },
          bad: { color: 'error', text: '异常' },
          pending: { color: 'default', text: '待质检' },
        };
        return <Tag color={map[s]?.color}>{map[s]?.text}</Tag>;
      },
    },
    { title: '起止日期', key: 'date', width: 150, render: (_, r) => `${r.planned_start} ~ ${r.planned_end.substring(5)}` },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={4}><Card size="small"><Statistic title="生产工单" value={data.length} suffix="单" prefix={<BarChartOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="生产中" value={inProgressCount} suffix="单" prefix={<SyncOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="已完成" value={completedCount} suffix="单" prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="总产量" value={`${completedQty} / ${totalQty}`} suffix="件" valueStyle={{ color: '#722ed1' }} /></Card></Col>
        <Col span={4}><Card size="small">
          <Statistic title="综合完成率" value={totalQty > 0 ? Math.round((completedQty / totalQty) * 100) : 0} suffix="%" prefix={<LineChartOutlined />} valueStyle={{ color: '#13c2c2' }} />
        </Card></Col>
        <Col span={4}><Card size="small">
          <Statistic title="延期工单" value={delayCount} suffix="单" prefix={<WarningOutlined />} valueStyle={{ color: '#f5222d' }} />
        </Card></Col>
      </Row>

      <Card
        title={<Space><LineChartOutlined />生产进度总览</Space>}
        extra={
          <Space>
            <RangePicker />
            <Select value={filterStatus} onChange={setFilterStatus} style={{ width: 110 }}>
              <Option value="all">全部状态</Option>
              <Option value="planned">待排产</Option>
              <Option value="in_progress">生产中</Option>
              <Option value="completed">已完成</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1800 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }}
          onRow={(record) => ({
            style: { cursor: 'pointer' },
            onClick: () => navigate(`/production/orders/${record.id}`),
          })}
        />
      </Card>
    </div>
  );
};

export default ProductionProgress;
