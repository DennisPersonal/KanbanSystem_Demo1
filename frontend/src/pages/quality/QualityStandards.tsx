import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface QualityStandard {
  id: number;
  standard_code: string;
  standard_name: string;
  category: string;
  product_type: string;
  inspection_items: string[];
  acceptance_criteria: string;
  sample_size: number;
  aql: number;
  severity: string;
  status: 'active' | 'inactive';
  version: string;
  effective_date: string;
  issuer: string;
}

const QualityStandards: React.FC = () => {
  const [data, setData] = useState<QualityStandard[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingStandard, setEditingStandard] = useState<QualityStandard | null>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: QualityStandard[] = [
        { id: 1, standard_code: 'STD-IQC-001', standard_name: '电子元件来料检验标准', category: '来料检验', product_type: '电子元器件', inspection_items: ['外观检查', '尺寸测量', '电气性能测试'], acceptance_criteria: '外观无损伤，尺寸公差±0.1mm，电气参数在规格范围内', sample_size: 125, aql: 0.65, severity: 'major', status: 'active', version: 'v2.1', effective_date: '2026-01-01', issuer: '品质部' },
        { id: 2, standard_code: 'STD-IQC-002', standard_name: '五金件来料检验标准', category: '来料检验', product_type: '五金件', inspection_items: ['外观检查', '尺寸测量', '硬度测试', '盐雾测试'], acceptance_criteria: '外观无锈蚀，尺寸公差±0.2mm', sample_size: 80, aql: 1.0, severity: 'major', status: 'active', version: 'v2.0', effective_date: '2026-01-01', issuer: '品质部' },
        { id: 3, standard_code: 'STD-IPQC-001', standard_name: 'SMT贴片制程检验标准', category: '制程检验', product_type: 'PCB板', inspection_items: ['锡膏厚度', '贴片位置精度', '焊接质量', '炉温曲线'], acceptance_criteria: 'IPC-A-610 Class 2标准', sample_size: 5, aql: 0.25, severity: 'critical', status: 'active', version: 'v1.3', effective_date: '2026-03-01', issuer: '工程部' },
        { id: 4, standard_code: 'STD-IPQC-002', standard_name: '组装工序检验标准', category: '制程检验', product_type: '半成品', inspection_items: ['螺丝扭矩', '接插件连接', '线束布线'], acceptance_criteria: '扭矩偏差±5%，连接稳固', sample_size: 10, aql: 0.65, severity: 'major', status: 'active', version: 'v1.1', effective_date: '2026-03-15', issuer: '生产部' },
        { id: 5, standard_code: 'STD-OQC-001', standard_name: '成品出货检验标准', category: '出货检验', product_type: '智能电表 A100', inspection_items: ['外观检查', '功能测试', '绝缘测试', '老化测试'], acceptance_criteria: '全部测试项目100%通过', sample_size: 50, aql: 0.0, severity: 'critical', status: 'active', version: 'v3.0', effective_date: '2026-02-01', issuer: '品质部' },
        { id: 6, standard_code: 'STD-OQC-002', standard_name: '成品出货检验标准', category: '出货检验', product_type: '工业传感器 B200', inspection_items: ['外观检查', '精度校准', '环境测试'], acceptance_criteria: '精度±0.5%', sample_size: 30, aql: 0.0, severity: 'critical', status: 'inactive', version: 'v2.0', effective_date: '2025-12-01', issuer: '品质部' },
      ];
      setData(mockData);
    } catch (error) {
      message.error('获取质量标准数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const getSeverityTag = (s: string) => {
    const map: Record<string, { color: string; text: string }> = {
      critical: { color: '#f50', text: '致命' },
      major: { color: 'error', text: '主要' },
      minor: { color: 'warning', text: '次要' },
    };
    return <Tag color={map[s]?.color}>{map[s]?.text}</Tag>;
  };

  const columns: ColumnsType<QualityStandard> = [
    { title: '标准编号', dataIndex: 'standard_code', key: 'standard_code', width: 150, render: (t) => <Text code>{t}</Text> },
    { title: '标准名称', dataIndex: 'standard_name', key: 'standard_name', width: 220, render: (t) => <Text strong>{t}</Text> },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
    { title: '适用产品', dataIndex: 'product_type', key: 'product_type', width: 130 },
    { title: '检验项数', key: 'items', width: 90, render: (_, r) => `${r.inspection_items.length} 项` },
    { title: '抽检数', dataIndex: 'sample_size', key: 'sample_size', width: 80, render: (s) => `${s}` },
    { title: 'AQL值', dataIndex: 'aql', key: 'aql', width: 70, render: (a) => a.toFixed(2) },
    { title: '严重程度', dataIndex: 'severity', key: 'severity', width: 80, render: (s) => getSeverityTag(s) },
    { title: '版本', dataIndex: 'version', key: 'version', width: 70 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 70, render: (s) => <Tag color={s === 'active' ? 'success' : 'default'}>{s === 'active' ? '启用' : '停用'}</Tag> },
    { title: '生效日期', dataIndex: 'effective_date', key: 'effective_date', width: 100 },
    {
      title: '操作', key: 'action', width: 100,
      render: (_, r) => (
        <Space>
          <Tooltip title="编辑"><Button type="text" icon={<EditOutlined />} onClick={() => { setEditingStandard(r); form.setFieldsValue(r); setModalVisible(true); }} /></Tooltip>
          <Popconfirm title="确定删除？" onConfirm={() => message.success('已删除')}><Tooltip title="删除"><Button type="text" danger icon={<DeleteOutlined />} /></Tooltip></Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="标准总数" value={data.length} suffix="项" prefix={<FileTextOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="启用中" value={data.filter(d => d.status === 'active').length} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="致命标准" value={data.filter(d => d.severity === 'critical').length} prefix={<CloseCircleOutlined />} valueStyle={{ color: '#f50' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="最新版本" value={data.filter(d => d.version).length} prefix={<FileTextOutlined />} /></Card></Col>
      </Row>

      <Card
        title={<Space><FileTextOutlined />质量标准管理</Space>}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingStandard(null); form.resetFields(); setModalVisible(true); }}>新建标准</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1400 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }}
          expandable={{
            expandedRowRender: (record) => (
              <Card size="small" title="检验项目" style={{ margin: 0 }}>
                {record.inspection_items.map((item, i) => (
                  <Tag key={i} color="blue" style={{ marginBottom: 4 }}>{item}</Tag>
                ))}
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">判定标准：{record.acceptance_criteria}</Text>
                </div>
              </Card>
            ),
          }}
        />
      </Card>

      <Modal
        title={editingStandard ? '编辑质量标准' : '新建质量标准'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => { setModalVisible(false); form.resetFields(); setEditingStandard(null); }}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={() => { message.success(editingStandard ? '更新成功' : '创建成功'); setModalVisible(false); }}>
          <Form.Item name="standard_code" label="标准编号"><Input /></Form.Item>
          <Form.Item name="standard_name" label="标准名称"><Input /></Form.Item>
          <Form.Item name="category" label="分类"><Select><Option value="来料检验">来料检验</Option><Option value="制程检验">制程检验</Option><Option value="出货检验">出货检验</Option></Select></Form.Item>
          <Form.Item name="product_type" label="适用产品"><Input /></Form.Item>
          <Form.Item name="sample_size" label="抽检数量"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="aql" label="AQL值"><InputNumber min={0} max={6.5} step={0.01} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="severity" label="严重程度"><Select><Option value="critical">致命</Option><Option value="major">主要</Option><Option value="minor">次要</Option></Select></Form.Item>
          <Form.Item name="acceptance_criteria" label="判定标准"><TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QualityStandards;
