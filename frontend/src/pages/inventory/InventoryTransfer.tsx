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
  InputNumber,
  DatePicker,
  Popconfirm,
  Steps,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  SwapOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  SendOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface InventoryTransfer {
  id: number;
  transfer_number: string;
  from_warehouse: string;
  to_warehouse: string;
  material_code: string;
  material_name: string;
  quantity: number;
  unit: string;
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
  applicant: string;
  approver: string;
  apply_date: string;
  complete_date: string;
  notes: string;
}

const InventoryTransferPage: React.FC = () => {
  const [transfers, setTransfers] = useState<InventoryTransfer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: InventoryTransfer[] = [
        { id: 1, transfer_number: 'TR-2026-0001', from_warehouse: '原料仓A', to_warehouse: '线边仓1', material_code: 'ELEC-001', material_name: '贴片电阻 10KΩ', quantity: 5000, unit: '个', status: 'completed', applicant: '张三', approver: '李四', apply_date: '2026-04-18', complete_date: '2026-04-18', notes: '产线A补料' },
        { id: 2, transfer_number: 'TR-2026-0002', from_warehouse: '原料仓B', to_warehouse: '线边仓2', material_code: 'MTL-012', material_name: '不锈钢螺丝 M6×20', quantity: 2000, unit: '个', status: 'in_transit', applicant: '王五', approver: '李四', apply_date: '2026-04-22', complete_date: '', notes: '' },
        { id: 3, transfer_number: 'TR-2026-0003', from_warehouse: '原料仓A', to_warehouse: '线边仓1', material_code: 'PLS-008', material_name: '密封圈 O型 φ30', quantity: 1000, unit: '个', status: 'pending', applicant: '张三', approver: '', apply_date: '2026-04-23', complete_date: '', notes: '急用' },
        { id: 4, transfer_number: 'TR-2026-0004', from_warehouse: '成品仓', to_warehouse: '出货区', material_code: 'FG-001', material_name: '智能电表 A100', quantity: 200, unit: '台', status: 'pending', applicant: '赵六', approver: '', apply_date: '2026-04-23', complete_date: '', notes: '' },
        { id: 5, transfer_number: 'TR-2026-0005', from_warehouse: '原料仓A', to_warehouse: '原料仓B', material_code: 'ELEC-023', material_name: '电容 100μF', quantity: 10000, unit: '个', status: 'cancelled', applicant: '管理员', approver: '李四', apply_date: '2026-04-20', complete_date: '', notes: '库存充足，取消调拨' },
      ];

      let filtered = mockData;
      if (searchText) filtered = mockData.filter(d => d.transfer_number.includes(searchText) || d.material_name.includes(searchText) || d.from_warehouse.includes(searchText));
      setTransfers(filtered);
    } catch (error) {
      message.error('获取调拨数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [searchText]);

  const getStatusSteps = (status: string) => {
    const steps = ['pending', 'in_transit', 'completed'];
    const current = steps.indexOf(status);
    return (
      <Steps
        current={current === -1 ? 0 : current}
        size="small"
        items={[
          { title: '申请', status: current >= 0 ? 'finish' : 'wait', icon: <ClockCircleOutlined /> },
          { title: '运输中', status: current >= 1 ? 'finish' : 'wait', icon: <SendOutlined /> },
          { title: '完成', status: current >= 2 ? 'finish' : 'wait', icon: <CheckCircleOutlined /> },
        ]}
      />
    );
  };

  const columns: ColumnsType<InventoryTransfer> = [
    { title: '调拨单号', dataIndex: 'transfer_number', key: 'transfer_number', width: 140, render: (t) => <Text code>{t}</Text> },
    { title: '调出仓库', dataIndex: 'from_warehouse', key: 'from_warehouse', width: 100 },
    { title: '调入仓库', dataIndex: 'to_warehouse', key: 'to_warehouse', width: 100 },
    { title: '物料编码', dataIndex: 'material_code', key: 'material_code', width: 110 },
    { title: '物料名称', dataIndex: 'material_name', key: 'material_name', width: 160 },
    { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 100, render: (q, r) => `${q.toLocaleString()} ${r.unit}` },
    {
      title: '状态',
      key: 'status_bar',
      width: 260,
      render: (_, r) => getStatusSteps(r.status),
    },
    { title: '申请人', dataIndex: 'applicant', key: 'applicant', width: 70 },
    { title: '申请日期', dataIndex: 'apply_date', key: 'apply_date', width: 100 },
    {
      title: '操作', key: 'action', width: 120,
      render: (_, r) => (
        <Space>
          {r.status === 'pending' && (
            <>
              <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => message.success('调拨已确认')}>确认</Button>
              <Popconfirm title="确定取消此调拨？" onConfirm={() => message.success('已取消')}><Button size="small" danger>取消</Button></Popconfirm>
            </>
          )}
          {r.status === 'in_transit' && <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => message.success('已确认入库')}>确认入库</Button>}
          {r.status === 'completed' && <Tag color="success">已完成</Tag>}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title={<Space><SwapOutlined />库存调拨管理</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索单号、物料、仓库..." allowClear enterButton={<SearchOutlined />} style={{ width: 280 }} onSearch={setSearchText} />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalVisible(true); }}>新建调拨</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={transfers} rowKey="id" loading={loading} scroll={{ x: 1400 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal title="新建库存调拨" open={modalVisible} onOk={() => form.submit()} onCancel={() => { setModalVisible(false); form.resetFields(); }} width={500} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={() => { message.success('调拨申请已提交'); setModalVisible(false); }}>
          <Form.Item name="from_warehouse" label="调出仓库" rules={[{ required: true }]}>
            <Select><Option value="原料仓A">原料仓A</Option><Option value="原料仓B">原料仓B</Option><Option value="成品仓">成品仓</Option><Option value="线边仓1">线边仓1</Option><Option value="线边仓2">线边仓2</Option></Select>
          </Form.Item>
          <Form.Item name="to_warehouse" label="调入仓库" rules={[{ required: true }]}>
            <Select><Option value="原料仓A">原料仓A</Option><Option value="原料仓B">原料仓B</Option><Option value="成品仓">成品仓</Option><Option value="线边仓1">线边仓1</Option><Option value="线边仓2">线边仓2</Option></Select>
          </Form.Item>
          <Form.Item name="material_code" label="物料编码" rules={[{ required: true }]}><Input placeholder="扫码或输入物料编码" /></Form.Item>
          <Form.Item name="material_name" label="物料名称"><Input disabled /></Form.Item>
          <Form.Item name="quantity" label="调拨数量" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="unit" label="单位"><Input placeholder="个" /></Form.Item>
          <Form.Item name="notes" label="备注"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryTransferPage;
