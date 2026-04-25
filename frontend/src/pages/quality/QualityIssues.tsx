import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Tag,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Modal,
  Form,
  Select,
  DatePicker,
  InputNumber,
  Descriptions,
  Divider,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  WarningOutlined,
  FlagOutlined,
  BugOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface QualityIssue {
  id: number;
  issue_number: string;
  title: string;
  description: string;
  category: string;
  source: string;
  priority: string;
  status: string;
  reported_by: string;
  reported_date: string;
  assigned_to: string;
  due_date: string;
  product: string;
  batch: string;
}

const QualityIssues: React.FC = () => {
  const [data, setData] = useState<QualityIssue[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<QualityIssue | null>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: QualityIssue[] = [
        { id: 1, issue_number: 'QI-2026-001', title: '贴片电阻焊接虚焊', description: '产线A反馈贴片电阻焊接后有虚焊现象，占比约2%', category: '制程不良', source: 'IPQC巡检', priority: 'HIGH', status: 'in_progress', reported_by: '张三', reported_date: '2026-04-20', assigned_to: '李四', due_date: '2026-04-25', product: '智能电表 A100', batch: 'B20260415' },
        { id: 2, issue_number: 'QI-2026-002', title: '不锈钢螺丝滑丝', description: '装配工位反馈M6螺丝拧入时滑丝，怀疑硬度不达标', category: '来料不良', source: 'IQC', priority: 'CRITICAL', status: 'open', reported_by: '王五', reported_date: '2026-04-22', assigned_to: '赵六', due_date: '2026-04-24', product: '工业传感器 B200', batch: 'B20260418' },
        { id: 3, issue_number: 'QI-2026-003', title: '密封圈尺寸偏大', description: '塑胶密封圈外径偏大0.3mm，安装困难', category: '来料不良', source: '产线反馈', priority: 'MEDIUM', status: 'resolved', reported_by: '钱七', reported_date: '2026-04-18', assigned_to: '孙八', due_date: '2026-04-22', product: '变频器 V300', batch: 'B20260410' },
        { id: 4, issue_number: 'QI-2026-004', title: '电容耐压不达标', description: '100μF电容实测耐压仅12V，未达16V规格', category: '来料不良', source: 'IQC', priority: 'CRITICAL', status: 'open', reported_by: '张三', reported_date: '2026-04-23', assigned_to: '', due_date: '2026-04-26', product: '智能电表 A100', batch: 'B20260420' },
        { id: 5, issue_number: 'QI-2026-005', title: '成品外观划痕', description: '成品外壳有运输划痕，需改善包装', category: '出货不良', source: 'OQC', priority: 'LOW', status: 'closed', reported_by: '周九', reported_date: '2026-04-15', assigned_to: '吴十', due_date: '2026-04-20', product: '控制器 C500', batch: 'B20260412' },
      ];

      let filtered = mockData;
      if (filterStatus !== 'all') filtered = mockData.filter(d => d.status === filterStatus);
      if (searchText) filtered = filtered.filter(d => d.title.includes(searchText) || d.issue_number.includes(searchText) || d.description.includes(searchText));
      setData(filtered);
    } catch (error) {
      message.error('获取质量问题数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterStatus, searchText]);

  const getPriorityTag = (p: string) => {
    const map: Record<string, { color: string; text: string }> = {
      CRITICAL: { color: '#f50', text: '紧急' },
      HIGH: { color: 'error', text: '高' },
      MEDIUM: { color: 'warning', text: '中' },
      LOW: { color: 'default', text: '低' },
    };
    return <Tag color={map[p]?.color}>{map[p]?.text}</Tag>;
  };

  const getStatusTag = (s: string) => {
    const map: Record<string, { color: string; text: string }> = {
      open: { color: 'error', text: '待处理' },
      in_progress: { color: 'processing', text: '处理中' },
      resolved: { color: 'success', text: '已解决' },
      closed: { color: 'default', text: '已关闭' },
    };
    return <Tag color={map[s]?.color}>{map[s]?.text}</Tag>;
  };

  const openCount = data.filter(d => d.status === 'open').length;
  const criticalCount = data.filter(d => d.priority === 'CRITICAL').length;

  const columns: ColumnsType<QualityIssue> = [
    { title: '编号', dataIndex: 'issue_number', key: 'issue_number', width: 130, render: (t) => <Text code>{t}</Text> },
    { title: '问题标题', dataIndex: 'title', key: 'title', width: 200, render: (t, r) => <a onClick={() => { setSelectedIssue(r); setDetailVisible(true); }}>{t}</a> },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
    { title: '来源', dataIndex: 'source', key: 'source', width: 100 },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80, render: (p) => getPriorityTag(p) },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => getStatusTag(s) },
    { title: '报单人', dataIndex: 'reported_by', key: 'reported_by', width: 70 },
    { title: '负责人', dataIndex: 'assigned_to', key: 'assigned_to', width: 70, render: (t) => t || '-' },
    { title: '截止日期', dataIndex: 'due_date', key: 'due_date', width: 100 },
    { title: '产品', dataIndex: 'product', key: 'product', width: 140, ellipsis: true },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="待处理" value={openCount} prefix={<WarningOutlined />} valueStyle={{ color: '#f5222d' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="处理中" value={data.filter(d => d.status === 'in_progress').length} prefix={<FlagOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="紧急问题" value={criticalCount} prefix={<BugOutlined />} valueStyle={{ color: '#f50' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="本月总计" value={data.length} prefix={<FlagOutlined />} /></Card></Col>
      </Row>

      <Card
        title={<Space><BugOutlined />质量问题跟踪</Space>}
        extra={
          <Space>
            <Select value={filterStatus} onChange={setFilterStatus} style={{ width: 110 }}>
              <Option value="all">全部状态</Option>
              <Option value="open">待处理</Option>
              <Option value="in_progress">处理中</Option>
              <Option value="resolved">已解决</Option>
              <Option value="closed">已关闭</Option>
            </Select>
            <Input.Search placeholder="搜索..." allowClear enterButton={<SearchOutlined />} style={{ width: 250 }} onSearch={setSearchText} />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalVisible(true); }}>新建问题</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1300 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal title="新建质量问题" open={modalVisible} onOk={() => form.submit()} onCancel={() => { setModalVisible(false); form.resetFields(); }} width={600} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={() => { message.success('问题已提交'); setModalVisible(false); }}>
          <Form.Item name="title" label="问题标题" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select><Option value="来料不良">来料不良</Option><Option value="制程不良">制程不良</Option><Option value="出货不良">出货不良</Option><Option value="客诉">客诉</Option></Select>
          </Form.Item>
          <Form.Item name="priority" label="优先级"><Select><Option value="CRITICAL">紧急</Option><Option value="HIGH">高</Option><Option value="MEDIUM">中</Option><Option value="LOW">低</Option></Select></Form.Item>
          <Form.Item name="description" label="问题描述"><TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>

      <Modal title="问题详情" open={detailVisible} onCancel={() => { setDetailVisible(false); setSelectedIssue(null); }} width={600} footer={null}>
        {selectedIssue && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="编号">{selectedIssue.issue_number}</Descriptions.Item>
            <Descriptions.Item label="状态">{getStatusTag(selectedIssue.status)}</Descriptions.Item>
            <Descriptions.Item label="标题" span={2}>{selectedIssue.title}</Descriptions.Item>
            <Descriptions.Item label="分类">{selectedIssue.category}</Descriptions.Item>
            <Descriptions.Item label="来源">{selectedIssue.source}</Descriptions.Item>
            <Descriptions.Item label="优先级">{getPriorityTag(selectedIssue.priority)}</Descriptions.Item>
            <Descriptions.Item label="关联产品">{selectedIssue.product}</Descriptions.Item>
            <Descriptions.Item label="批次">{selectedIssue.batch}</Descriptions.Item>
            <Descriptions.Item label="报单人">{selectedIssue.reported_by}</Descriptions.Item>
            <Descriptions.Item label="负责人">{selectedIssue.assigned_to || '-'}</Descriptions.Item>
            <Descriptions.Item label="描述" span={2}>{selectedIssue.description}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default QualityIssues;
