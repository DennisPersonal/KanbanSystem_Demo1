import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Tag,
  Rate,
  Progress,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Select,
  Modal,
  Form,
  InputNumber,
  DatePicker,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  StarOutlined,
  TrophyOutlined,
  RiseOutlined,
  FallOutlined,
  MinusOutlined,
  HistoryOutlined,
  EditOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface SupplierRating {
  id: number;
  supplier_code: string;
  supplier_name: string;
  current_rating: number;
  previous_rating: number;
  trend: 'up' | 'down' | 'stable';
  grade: string;
  total_orders: number;
  on_time_rate: number;
  quality_rate: number;
  price_score: number;
  service_score: number;
  delivery_score: number;
  last_eval_date: string;
  eval_cycle: string;
  status: 'active' | 'inactive';
}

const SupplierRatings: React.FC = () => {
  const [ratings, setRatings] = useState<SupplierRating[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterGrade, setFilterGrade] = useState<string>('all');
  const [evalModalVisible, setEvalModalVisible] = useState(false);
  const [editingRating, setEditingRating] = useState<SupplierRating | null>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      // TODO: 对接后端API
      const mockData: SupplierRating[] = [
        { id: 1, supplier_code: 'SUP-001', supplier_name: '深圳华强电子科技有限公司', current_rating: 4.8, previous_rating: 4.6, trend: 'up', grade: 'A', total_orders: 892, on_time_rate: 96.5, quality_rate: 98.2, price_score: 4.5, service_score: 4.8, delivery_score: 4.7, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
        { id: 2, supplier_code: 'SUP-002', supplier_name: '东莞五金制品有限公司', current_rating: 4.2, previous_rating: 4.3, trend: 'down', grade: 'B', total_orders: 456, on_time_rate: 92.0, quality_rate: 95.5, price_score: 4.3, service_score: 4.1, delivery_score: 4.0, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
        { id: 3, supplier_code: 'SUP-003', supplier_name: '浙江塑胶科技有限公司', current_rating: 3.8, previous_rating: 3.5, trend: 'up', grade: 'B', total_orders: 312, on_time_rate: 88.5, quality_rate: 92.0, price_score: 3.8, service_score: 3.6, delivery_score: 3.5, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
        { id: 4, supplier_code: 'SUP-004', supplier_name: '上海电子元件有限公司', current_rating: 3.2, previous_rating: 3.5, trend: 'down', grade: 'C', total_orders: 234, on_time_rate: 82.0, quality_rate: 88.5, price_score: 3.5, service_score: 3.0, delivery_score: 3.2, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
        { id: 5, supplier_code: 'SUP-005', supplier_name: '深圳线缆工厂', current_rating: 2.5, previous_rating: 2.8, trend: 'down', grade: 'D', total_orders: 98, on_time_rate: 75.0, quality_rate: 80.0, price_score: 3.0, service_score: 2.5, delivery_score: 2.0, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
        { id: 6, supplier_code: 'SUP-006', supplier_name: '本地纸箱厂', current_rating: 4.5, previous_rating: 4.5, trend: 'stable', grade: 'A', total_orders: 567, on_time_rate: 95.0, quality_rate: 97.0, price_score: 4.5, service_score: 4.5, delivery_score: 4.5, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
        { id: 7, supplier_code: 'SUP-007', supplier_name: '哈尔滨轴承厂', current_rating: 4.0, previous_rating: 3.8, trend: 'up', grade: 'B', total_orders: 189, on_time_rate: 90.0, quality_rate: 94.0, price_score: 4.0, service_score: 3.8, delivery_score: 3.5, last_eval_date: '2026-04-01', eval_cycle: '月度', status: 'active' },
      ];

      let filtered = mockData;
      if (filterGrade !== 'all') filtered = filtered.filter(r => r.grade === filterGrade);
      if (searchText) filtered = filtered.filter(r => r.supplier_name.includes(searchText) || r.supplier_code.includes(searchText));
      setRatings(filtered);
    } catch (error) {
      message.error('获取评级数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterGrade, searchText]);

  const getGradeTag = (grade: string) => {
    const map: Record<string, { color: string }> = {
      A: { color: '#52c41a' },
      B: { color: '#1890ff' },
      C: { color: '#faad14' },
      D: { color: '#f5222d' },
    };
    return <Tag color={map[grade]?.color} style={{ fontSize: 14, padding: '2px 12px' }}>{grade}级</Tag>;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <RiseOutlined style={{ color: '#52c41a' }} />;
    if (trend === 'down') return <FallOutlined style={{ color: '#f5222d' }} />;
    return <MinusOutlined style={{ color: '#d9d9d9' }} />;
  };

  const handleEditRating = (record: SupplierRating) => {
    setEditingRating(record);
    form.setFieldsValue({
      ...record,
    });
    setEvalModalVisible(true);
  };

  const handleSubmitEval = async (values: any) => {
    try {
      message.success('评级更新成功');
      setEvalModalVisible(false);
      form.resetFields();
      setEditingRating(null);
      fetchData();
    } catch (error) {
      message.error('评级更新失败');
    }
  };

  const columns: ColumnsType<SupplierRating> = [
    {
      title: '供应商',
      key: 'supplier',
      width: 200,
      render: (_, record) => (
        <div>
          <Text strong>{record.supplier_name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>{record.supplier_code}</Text>
        </div>
      ),
    },
    {
      title: '当前评级',
      dataIndex: 'current_rating',
      key: 'current_rating',
      width: 160,
      sorter: (a, b) => a.current_rating - b.current_rating,
      render: (rating, record) => (
        <Space>
          <Rate disabled value={Math.floor(rating)} allowHalf />
          <Text strong>{rating}</Text>
        </Space>
      ),
    },
    {
      title: '等级',
      dataIndex: 'grade',
      key: 'grade',
      width: 80,
      render: (grade) => getGradeTag(grade),
    },
    {
      title: '趋势',
      dataIndex: 'trend',
      key: 'trend',
      width: 70,
      render: (trend, record) => (
        <Tooltip title={`上次评级 ${record.previous_rating}`}>
          <Space>{getTrendIcon(trend)}</Space>
        </Tooltip>
      ),
    },
    {
      title: '准时交货率',
      dataIndex: 'on_time_rate',
      key: 'on_time_rate',
      width: 120,
      render: (rate) => (
        <div>
          <Progress percent={rate} size="small" strokeColor={rate >= 90 ? '#52c41a' : rate >= 80 ? '#faad14' : '#f5222d'} />
        </div>
      ),
    },
    {
      title: '质量合格率',
      dataIndex: 'quality_rate',
      key: 'quality_rate',
      width: 120,
      render: (rate) => (
        <div>
          <Progress percent={rate} size="small" strokeColor={rate >= 95 ? '#52c41a' : rate >= 85 ? '#faad14' : '#f5222d'} />
        </div>
      ),
    },
    {
      title: '价格分',
      dataIndex: 'price_score',
      key: 'price_score',
      width: 80,
      render: (s) => <Rate disabled value={s} />,
    },
    {
      title: '服务分',
      dataIndex: 'service_score',
      key: 'service_score',
      width: 80,
      render: (s) => <Rate disabled value={s} />,
    },
    {
      title: '交期分',
      dataIndex: 'delivery_score',
      key: 'delivery_score',
      width: 80,
      render: (s) => <Rate disabled value={s} />,
    },
    {
      title: '评估周期',
      dataIndex: 'eval_cycle',
      key: 'eval_cycle',
      width: 80,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Tooltip title="手动评估">
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEditRating(record)} />
        </Tooltip>
      ),
    },
  ];

  const gradeCount = (grade: string) => ratings.filter(r => r.grade === grade).length;

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small">
          <Statistic title="A级供应商" value={gradeCount('A')} prefix={<TrophyOutlined />} valueStyle={{ color: '#52c41a' }} />
        </Card></Col>
        <Col span={6}><Card size="small">
          <Statistic title="B级供应商" value={gradeCount('B')} prefix={<StarOutlined />} valueStyle={{ color: '#1890ff' }} />
        </Card></Col>
        <Col span={6}><Card size="small">
          <Statistic title="C级供应商" value={gradeCount('C')} prefix={<HistoryOutlined />} valueStyle={{ color: '#faad14' }} />
        </Card></Col>
        <Col span={6}><Card size="small">
          <Statistic title="D级供应商" value={gradeCount('D')} prefix={<FallOutlined />} valueStyle={{ color: '#f5222d' }} />
        </Card></Col>
      </Row>

      <Card
        title={<Space><StarOutlined />供应商评级管理</Space>}
        extra={
          <Space>
            <Select value={filterGrade} onChange={setFilterGrade} style={{ width: 110 }}>
              <Option value="all">全部等级</Option>
              <Option value="A">A级</Option>
              <Option value="B">B级</Option>
              <Option value="C">C级</Option>
              <Option value="D">D级</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<StarOutlined />} onClick={() => { setEditingRating(null); form.resetFields(); setEvalModalVisible(true); }}>
              发起评估
            </Button>
          </Space>
        }
      >
        <Space style={{ marginBottom: 16 }}>
          <Input.Search placeholder="搜索供应商..." allowClear enterButton={<SearchOutlined />} style={{ width: 300 }} onSearch={setSearchText} />
        </Space>
        <Table columns={columns} dataSource={ratings} rowKey="id" loading={loading} scroll={{ x: 1400 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal
        title={editingRating ? `手动评估 - ${editingRating.supplier_name}` : '发起新评估'}
        open={evalModalVisible}
        onOk={() => form.submit()}
        onCancel={() => { setEvalModalVisible(false); form.resetFields(); setEditingRating(null); }}
        width={520}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmitEval}>
          <Form.Item name="supplier_name" label="供应商"><Input disabled={!!editingRating} /></Form.Item>
          <Form.Item name="on_time_rate" label="准时交货率(%)" rules={[{ required: true }]}>
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="quality_rate" label="质量合格率(%)" rules={[{ required: true }]}>
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="price_score" label="价格评分(1-5)">
            <InputNumber min={1} max={5} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="service_score" label="服务评分(1-5)">
            <InputNumber min={1} max={5} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="delivery_score" label="交期评分(1-5)">
            <InputNumber min={1} max={5} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="eval_date" label="评估日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SupplierRatings;
