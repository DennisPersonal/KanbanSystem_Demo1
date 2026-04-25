import React, { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Button,
  Space,
  Tag,
  Table,
  message,
  Spin,
  Divider,
  Row,
  Col,
  Statistic,
  Typography,
  Timeline,
  Rate,
  Progress,
  Tabs,
} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftOutlined,
  EditOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ShopOutlined,
  FileTextOutlined,
  StarOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface SupplierDetail {
  id: number;
  supplier_code: string;
  supplier_name: string;
  contact_person: string;
  contact_phone: string;
  email: string;
  address: string;
  established_date: string;
  rating: number;
  status: 'active' | 'inactive';
  description: string;
  materialCount: number;
  totalOrders: number;
  onTimeRate: number;
  qualityRate: number;
  materials: Array<{
    id: number;
    material_code: string;
    material_name: string;
    unit_price: number;
    lead_time: number;
  }>;
  recentOrders: Array<{
    id: number;
    order_number: string;
    material_name: string;
    quantity: number;
    order_date: string;
    delivery_date: string;
    status: string;
  }>;
}

const SupplierDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [supplier, setSupplier] = useState<SupplierDetail | null>(null);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      // TODO: 对接后端API
      const mockData: SupplierDetail = {
        id: Number(id) || 1,
        supplier_code: 'SUP-001',
        supplier_name: '深圳华强电子科技有限公司',
        contact_person: '张经理',
        contact_phone: '13800138001',
        email: 'zhang@hqelec.com',
        address: '深圳市福田区华强北路1001号',
        established_date: '2010-03-15',
        rating: 4.8,
        status: 'active',
        description: '专业电子元器件供应商，主营IC芯片、电阻电容等，与多家原厂有长期合作关系。',
        materialCount: 156,
        totalOrders: 892,
        onTimeRate: 96.5,
        qualityRate: 98.2,
        materials: [
          { id: 1, material_code: 'ELEC-001', material_name: '贴片电阻 10KΩ', unit_price: 0.05, lead_time: 3 },
          { id: 2, material_code: 'ELEC-005', material_name: 'IC芯片 STM32F103', unit_price: 12.50, lead_time: 10 },
          { id: 3, material_code: 'ELEC-023', material_name: '电容 100μF 16V', unit_price: 0.15, lead_time: 5 },
        ],
        recentOrders: [
          { id: 1, order_number: 'PO-2026-0042', material_name: '贴片电阻 10KΩ', quantity: 10000, order_date: '2026-04-10', delivery_date: '2026-04-15', status: 'completed' },
          { id: 2, order_number: 'PO-2026-0045', material_name: 'IC芯片 STM32F103', quantity: 500, order_date: '2026-04-12', delivery_date: '2026-04-22', status: 'in_transit' },
          { id: 3, order_number: 'PO-2026-0051', material_name: '电容 100μF 16V', quantity: 20000, order_date: '2026-04-18', delivery_date: '2026-04-25', status: 'pending' },
        ],
      };
      setSupplier(mockData);
    } catch (error) {
      message.error('获取供应商详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  if (loading || !supplier) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  const materialColumns: ColumnsType<any> = [
    { title: '物料编码', dataIndex: 'material_code', key: 'material_code', width: 120 },
    { title: '物料名称', dataIndex: 'material_name', key: 'material_name', width: 180 },
    { title: '单价', dataIndex: 'unit_price', key: 'unit_price', width: 100, render: (p) => `¥${p.toFixed(2)}` },
    { title: '交期(天)', dataIndex: 'lead_time', key: 'lead_time', width: 100 },
  ];

  const orderColumns: ColumnsType<any> = [
    { title: '采购单号', dataIndex: 'order_number', key: 'order_number', width: 140 },
    { title: '物料', dataIndex: 'material_name', key: 'material_name', width: 160 },
    { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 100, render: (q) => q.toLocaleString() },
    { title: '下单日期', dataIndex: 'order_date', key: 'order_date', width: 110 },
    { title: '交货日期', dataIndex: 'delivery_date', key: 'delivery_date', width: 110 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s) => {
        const map: Record<string, { color: string; text: string }> = {
          completed: { color: 'success', text: '已完成' },
          in_transit: { color: 'processing', text: '运输中' },
          pending: { color: 'warning', text: '待发货' },
        };
        return <Tag color={map[s]?.color || 'default'}>{map[s]?.text || s}</Tag>;
      },
    },
  ];

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/suppliers')}>
            返回列表
          </Button>
          <Button type="primary" icon={<EditOutlined />} onClick={() => navigate(`/suppliers/${id}/edit`)}>
            编辑供应商
          </Button>
        </Space>

        <Row gutter={24}>
          <Col span={16}>
            <Space align="start" size={20}>
              <div style={{
                width: 64, height: 64, borderRadius: 12,
                background: 'linear-gradient(135deg, #1890ff, #096dd9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ShopOutlined style={{ fontSize: 32, color: '#fff' }} />
              </div>
              <div>
                <Title level={4} style={{ margin: 0 }}>{supplier.supplier_name}</Title>
                <Space style={{ marginTop: 8 }}>
                  <Text code>{supplier.supplier_code}</Text>
                  <Tag color={supplier.status === 'active' ? 'success' : 'default'}>
                    {supplier.status === 'active' ? '正常合作' : '已停用'}
                  </Tag>
                  <Rate disabled value={Math.floor(supplier.rating)} allowHalf />
                  <Text type="secondary">{supplier.rating} 分</Text>
                </Space>
              </div>
            </Space>
          </Col>
          <Col span={8} style={{ textAlign: 'right' }}>
            <Space direction="vertical" align="end" size={4}>
              <Text><PhoneOutlined /> {supplier.contact_person}：{supplier.contact_phone}</Text>
              <Text><MailOutlined /> {supplier.email}</Text>
              <Text><EnvironmentOutlined /> {supplier.address}</Text>
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}><Card size="small">
          <Statistic title="供应物料" value={supplier.materialCount} suffix="种" prefix={<FileTextOutlined />} valueStyle={{ color: '#1890ff' }} />
        </Card></Col>
        <Col span={6}><Card size="small">
          <Statistic title="总订单数" value={supplier.totalOrders} suffix="单" prefix={<ShopOutlined />} valueStyle={{ color: '#52c41a' }} />
        </Card></Col>
        <Col span={6}><Card size="small">
          <Statistic title="准时交货率" value={supplier.onTimeRate} suffix="%" prefix={<CheckCircleOutlined />} valueStyle={{ color: '#722ed1' }} />
        </Card></Col>
        <Col span={6}><Card size="small">
          <Statistic title="物料合格率" value={supplier.qualityRate} suffix="%" prefix={<StarOutlined />} valueStyle={{ color: '#13c2c2' }} />
        </Card></Col>
      </Row>

      <Card>
        <Tabs defaultActiveKey="info" items={[
          {
            key: 'info',
            label: '基本信息',
            children: (
              <Descriptions column={2} bordered size="small">
                <Descriptions.Item label="供应商编号">{supplier.supplier_code}</Descriptions.Item>
                <Descriptions.Item label="供应商名称">{supplier.supplier_name}</Descriptions.Item>
                <Descriptions.Item label="联系人">{supplier.contact_person}</Descriptions.Item>
                <Descriptions.Item label="联系电话">{supplier.contact_phone}</Descriptions.Item>
                <Descriptions.Item label="邮箱">{supplier.email}</Descriptions.Item>
                <Descriptions.Item label="成立日期">{supplier.established_date}</Descriptions.Item>
                <Descriptions.Item label="地址" span={2}>{supplier.address}</Descriptions.Item>
                <Descriptions.Item label="备注" span={2}>{supplier.description}</Descriptions.Item>
              </Descriptions>
            ),
          },
          {
            key: 'materials',
            label: `供应物料 (${supplier.materials.length})`,
            children: (
              <Table columns={materialColumns} dataSource={supplier.materials} rowKey="id" pagination={false} />
            ),
          },
          {
            key: 'orders',
            label: `近期订单`,
            children: (
              <Table columns={orderColumns} dataSource={supplier.recentOrders} rowKey="id" pagination={false} />
            ),
          },
        ]} />
      </Card>
    </div>
  );
};

export default SupplierDetail;
