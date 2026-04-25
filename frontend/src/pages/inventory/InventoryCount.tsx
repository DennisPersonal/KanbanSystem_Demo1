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
  Modal,
  Form,
  InputNumber,
  DatePicker,
  Popconfirm,
  Descriptions,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  AuditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface InventoryCount {
  id: number;
  count_number: string;
  warehouse: string;
  location: string;
  material_code: string;
  material_name: string;
  system_quantity: number;
  actual_quantity: number;
  difference: number;
  unit: string;
  status: 'pending' | 'counted' | 'confirmed' | 'exception';
  counter: string;
  count_date: string;
  notes: string;
}

const InventoryCountPage: React.FC = () => {
  const [data, setData] = useState<InventoryCount[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [countModalVisible, setCountModalVisible] = useState(false);
  const [editingCount, setEditingCount] = useState<InventoryCount | null>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: InventoryCount[] = [
        { id: 1, count_number: 'PD-2026-0401', warehouse: '原料仓A', location: 'A-01-01', material_code: 'ELEC-001', material_name: '贴片电阻 10KΩ', system_quantity: 5000, actual_quantity: 4980, difference: -20, unit: '个', status: 'confirmed', counter: '张三', count_date: '2026-04-20', notes: '盘点差异已调整' },
        { id: 2, count_number: 'PD-2026-0401', warehouse: '原料仓A', location: 'A-02-05', material_code: 'ELEC-005', material_name: 'IC芯片 STM32F103', system_quantity: 200, actual_quantity: 200, difference: 0, unit: '个', status: 'confirmed', counter: '张三', count_date: '2026-04-20', notes: '账实相符' },
        { id: 3, count_number: 'PD-2026-0402', warehouse: '原料仓B', location: 'B-03-08', material_code: 'MTL-012', material_name: '不锈钢螺丝 M6×20', system_quantity: 8000, actual_quantity: 0, difference: 0, unit: '个', status: 'pending', counter: '李四', count_date: '', notes: '' },
        { id: 4, count_number: 'PD-2026-0402', warehouse: '原料仓B', location: 'B-03-09', material_code: 'MTL-015', material_name: '不锈钢螺母 M6', system_quantity: 12000, actual_quantity: 0, difference: 0, unit: '个', status: 'pending', counter: '李四', count_date: '', notes: '' },
        { id: 5, count_number: 'PD-2026-0402', warehouse: '原料仓B', location: 'B-04-01', material_code: 'PLS-008', material_name: '密封圈 O型 φ30', system_quantity: 5000, actual_quantity: 4850, difference: -150, unit: '个', status: 'counted', counter: '李四', count_date: '2026-04-22', notes: '待审核' },
        { id: 6, count_number: 'PD-2026-0403', warehouse: '成品仓', location: 'C-01-01', material_code: 'FG-001', material_name: '智能电表 A100', system_quantity: 350, actual_quantity: 360, difference: 10, unit: '台', status: 'exception', counter: '王五', count_date: '2026-04-22', notes: '差异待处理' },
      ];

      let filtered = mockData;
      if (searchText) filtered = mockData.filter(d => d.material_name.includes(searchText) || d.material_code.includes(searchText) || d.warehouse.includes(searchText));
      setData(filtered);
    } catch (error) {
      message.error('获取盘点数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [searchText]);

  const handleCount = (record: InventoryCount) => {
    setEditingCount(record);
    form.setFieldsValue({ actual_quantity: record.system_quantity });
    setCountModalVisible(true);
  };

  const totalPending = data.filter(d => d.status === 'pending').length;
  const totalCounted = data.filter(d => d.status === 'counted' || d.status === 'confirmed').length;
  const totalDiffItems = data.filter(d => d.difference !== 0 && d.status !== 'pending').length;
  const totalDiffQty = data.reduce((s, d) => s + (d.difference || 0), 0);

  const columns: ColumnsType<InventoryCount> = [
    { title: '盘点编号', dataIndex: 'count_number', key: 'count_number', width: 140, render: (t) => <Text code>{t}</Text> },
    { title: '仓库', dataIndex: 'warehouse', key: 'warehouse', width: 100 },
    { title: '库位', dataIndex: 'location', key: 'location', width: 80 },
    { title: '物料编码', dataIndex: 'material_code', key: 'material_code', width: 110 },
    { title: '物料名称', dataIndex: 'material_name', key: 'material_name', width: 160 },
    { title: '系统数量', dataIndex: 'system_quantity', key: 'system_quantity', width: 100, render: (q, r) => `${q.toLocaleString()} ${r.unit}` },
    {
      title: '实际数量', dataIndex: 'actual_quantity', key: 'actual_quantity', width: 100,
      render: (q, r) => r.status === 'pending' ? '-' : `${q.toLocaleString()} ${r.unit}`,
    },
    {
      title: '差异', dataIndex: 'difference', key: 'difference', width: 110,
      render: (diff, r) => {
        if (r.status === 'pending') return '-';
        const color = diff === 0 ? '#52c41a' : diff < 0 ? '#f5222d' : '#faad14';
        const sign = diff > 0 ? '+' : '';
        return <Text style={{ color, fontWeight: 'bold', fontSize: 15 }}>{sign}{diff.toLocaleString()}</Text>;
      },
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 90,
      render: (s) => {
        const map: Record<string, { color: string; text: string }> = {
          pending: { color: 'default', text: '待盘点' },
          counted: { color: 'processing', text: '已盘点' },
          confirmed: { color: 'success', text: '已确认' },
          exception: { color: 'error', text: '异常' },
        };
        return <Tag color={map[s]?.color}>{map[s]?.text}</Tag>;
      },
    },
    { title: '盘点人', dataIndex: 'counter', key: 'counter', width: 70 },
    { title: '盘点日期', dataIndex: 'count_date', key: 'count_date', width: 100, render: (d) => d || '-' },
    {
      title: '操作', key: 'action', width: 180,
      render: (_, r) => (
        <Space>
          {r.status === 'pending' && <Button size="small" type="primary" icon={<AuditOutlined />} onClick={() => handleCount(r)}>录入盘点</Button>}
          {r.status === 'counted' && <Button size="small" icon={<CheckCircleOutlined />} onClick={() => message.success('已确认')}>确认</Button>}
          {r.status === 'exception' && <Button size="small" danger icon={<ExclamationCircleOutlined />} onClick={() => message.success('已提交处理')}>处理差异</Button>}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="待盘点" value={totalPending} suffix="项" prefix={<AuditOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已盘点" value={totalCounted} suffix="项" prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="差异项" value={totalDiffItems} suffix="项" prefix={<ExclamationCircleOutlined />} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="总差异量" value={totalDiffQty.toLocaleString()} suffix="件" prefix={<AuditOutlined />} valueStyle={{ color: totalDiffQty !== 0 ? '#f5222d' : '#52c41a' }} /></Card></Col>
      </Row>

      <Card
        title={<Space><AuditOutlined />库存盘点</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索物料、仓库..." allowClear enterButton={<SearchOutlined />} style={{ width: 280 }} onSearch={setSearchText} />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button icon={<FileExcelOutlined />} onClick={() => message.success('导出盘点表')}>导出</Button>
            <Button type="primary" icon={<AuditOutlined />} onClick={() => message.success('新盘点已创建')}>发起盘点</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1500 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal
        title={`录入盘点 - ${editingCount?.material_name || ''}`}
        open={countModalVisible}
        onOk={() => form.submit()}
        onCancel={() => { setCountModalVisible(false); setEditingCount(null); form.resetFields(); }}
        width={450}
        destroyOnClose
      >
        {editingCount && (
          <Descriptions column={2} size="small" bordered style={{ marginBottom: 16 }}>
            <Descriptions.Item label="物料编码">{editingCount.material_code}</Descriptions.Item>
            <Descriptions.Item label="库位">{editingCount.location}</Descriptions.Item>
            <Descriptions.Item label="系统数量">{editingCount.system_quantity}</Descriptions.Item>
            <Descriptions.Item label="单位">{editingCount.unit}</Descriptions.Item>
          </Descriptions>
        )}
        <Form form={form} layout="vertical" onFinish={() => { message.success('盘点数据已保存'); setCountModalVisible(false); setEditingCount(null); fetchData(); }}>
          <Form.Item name="actual_quantity" label="实际盘点数量" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%', fontSize: 18, height: 50 }} />
          </Form.Item>
          <Form.Item name="notes" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryCountPage;
