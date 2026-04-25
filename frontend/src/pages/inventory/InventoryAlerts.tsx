import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  Tag,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Alert,
  Badge,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  WarningOutlined,
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

interface InventoryAlert {
  id: number;
  material_code: string;
  material_name: string;
  category: string;
  warehouse: string;
  location: string;
  stock_quantity: number;
  safety_stock: number;
  alert_type: 'low' | 'high' | 'expiry' | 'dead' | 'overdue';
  alert_level: 'info' | 'warning' | 'critical';
  message: string;
  created_at: string;
  status: 'unread' | 'read' | 'resolved';
  suggested_action: string;
}

const InventoryAlerts: React.FC = () => {
  const [data, setData] = useState<InventoryAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: InventoryAlert[] = [
        { id: 1, material_code: 'ELEC-001', material_name: '贴片电阻 10KΩ', category: '电子元器件', warehouse: '原料仓A', location: 'A-01-01', stock_quantity: 500, safety_stock: 2000, alert_type: 'low', alert_level: 'critical', message: '库存严重不足，仅剩500个，低于安全库存2000', created_at: '2026-04-23 08:30', status: 'unread', suggested_action: '立即下单采购' },
        { id: 2, material_code: 'ELEC-005', material_name: 'IC芯片 STM32F103', category: '电子元器件', warehouse: '原料仓A', location: 'A-02-05', stock_quantity: 0, safety_stock: 500, alert_type: 'low', alert_level: 'critical', message: '已完全缺货！', created_at: '2026-04-23 06:15', status: 'unread', suggested_action: '紧急补货' },
        { id: 3, material_code: 'MTL-012', material_name: '不锈钢螺丝 M6×20', category: '五金件', warehouse: '原料仓B', location: 'B-03-08', stock_quantity: 800, safety_stock: 3000, alert_type: 'low', alert_level: 'warning', message: '库存偏低，800/3000', created_at: '2026-04-22 14:20', status: 'unread', suggested_action: '安排采购' },
        { id: 4, material_code: 'PLS-008', material_name: '密封圈 O型 φ30', category: '塑胶件', warehouse: '原料仓B', location: 'C-01-12', stock_quantity: 1200, safety_stock: 5000, alert_type: 'low', alert_level: 'warning', message: '库存偏低，1200/5000', created_at: '2026-04-22 10:00', status: 'read', suggested_action: '安排采购' },
        { id: 5, material_code: 'PKG-001', material_name: '纸箱 600×400×300', category: '包装材料', warehouse: '包材仓', location: 'E-01-01', stock_quantity: 2000, safety_stock: 1000, alert_type: 'high', alert_level: 'info', message: '库存偏高，已超最大库存上限', created_at: '2026-04-21 16:45', status: 'read', suggested_action: '暂停采购' },
        { id: 6, material_code: 'CHEM-002', material_name: '清洗剂 500ml', category: '化工辅料', warehouse: '危化品仓', location: 'D-01-05', stock_quantity: 50, safety_stock: 100, alert_type: 'expiry', alert_level: 'critical', message: '本月到期，距保质期剩余7天！', created_at: '2026-04-23 00:00', status: 'unread', suggested_action: '优先使用或报废处理' },
        { id: 7, material_code: 'ELEC-088', material_name: '旧款电容 47μF', category: '电子元器件', warehouse: '原料仓A', location: 'A-05-12', stock_quantity: 5000, safety_stock: 1000, alert_type: 'dead', alert_level: 'warning', message: '呆滞物料，180天无出库记录', created_at: '2026-04-20 09:00', status: 'read', suggested_action: '评估是否报废或促销' },
        { id: 8, material_code: 'MTL-099', material_name: '特殊螺丝 M8×30', category: '五金件', warehouse: '原料仓B', location: 'B-06-03', stock_quantity: 3000, safety_stock: 500, alert_type: 'dead', alert_level: 'info', message: '呆滞物料，90天无出库记录', created_at: '2026-04-19 11:30', status: 'resolved', suggested_action: '' },
      ];

      let filtered = mockData;
      if (filterType !== 'all') filtered = mockData.filter(d => d.alert_type === filterType);
      setData(filtered);
    } catch (error) {
      message.error('获取预警数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterType]);

  const getAlertIcon = (type: string) => {
    const map: Record<string, any> = {
      low: <WarningOutlined style={{ color: '#f5222d' }} />,
      high: <BellOutlined style={{ color: '#faad14' }} />,
      expiry: <CalendarOutlined style={{ color: '#f5222d' }} />,
      dead: <ClockCircleOutlined style={{ color: '#722ed1' }} />,
      overdue: <ExclamationCircleOutlined style={{ color: '#f50' }} />,
    };
    return map[type];
  };

  const getTypeTag = (type: string) => {
    const map: Record<string, { color: string; text: string }> = {
      low: { color: 'error', text: '低库存' },
      high: { color: 'warning', text: '高库存' },
      expiry: { color: 'error', text: '临期' },
      dead: { color: 'purple', text: '呆滞' },
      overdue: { color: '#f50', text: '逾期' },
    };
    return <Tag color={map[type]?.color}>{map[type]?.text}</Tag>;
  };

  const getLevelBadge = (level: string) => {
    const map: Record<string, { color: string; text: string }> = {
      critical: { color: '#f5222d', text: '严重' },
      warning: { color: '#faad14', text: '警告' },
      info: { color: '#1890ff', text: '提示' },
    };
    return <Badge color={map[level]?.color} text={<Text type="secondary">{map[level]?.text}</Text>} />;
  };

  const criticalCount = data.filter(d => d.alert_level === 'critical').length;
  const unreadCount = data.filter(d => d.status === 'unread').length;

  const columns: ColumnsType<InventoryAlert> = [
    {
      title: '预警类型', dataIndex: 'alert_type', key: 'alert_type', width: 90,
      render: (t, r) => (
        <Space>
          {getAlertIcon(t)}
          {getTypeTag(t)}
        </Space>
      ),
    },
    {
      title: '严重级别', dataIndex: 'alert_level', key: 'alert_level', width: 80,
      render: (l) => getLevelBadge(l),
    },
    { title: '物料编码', dataIndex: 'material_code', key: 'material_code', width: 110 },
    {
      title: '物料名称', dataIndex: 'material_name', key: 'material_name', width: 170,
      render: (t, r) => (
        <Space>
          <Text strong>{t}</Text>
          {r.status === 'unread' && r.alert_level === 'critical' && <Badge count="!" style={{ backgroundColor: '#f50' }} />}
        </Space>
      ),
    },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
    { title: '仓库/库位', key: 'location', width: 130, render: (_, r) => `${r.warehouse} / ${r.location}` },
    {
      title: '库存/安全库存', key: 'stock', width: 150,
      render: (_, r) => (
        <Space>
          <Text style={{ color: r.alert_level === 'critical' ? '#f5222d' : '#faad14', fontWeight: 'bold' }}>{r.stock_quantity}</Text>
          <Text type="secondary">/ {r.safety_stock}</Text>
        </Space>
      ),
    },
    { title: '预警消息', dataIndex: 'message', key: 'message', width: 280, ellipsis: true },
    { title: '建议操作', dataIndex: 'suggested_action', key: 'suggested_action', width: 120 },
    { title: '时间', dataIndex: 'created_at', key: 'created_at', width: 150 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (s) => {
        const map: Record<string, { color: string; text: string }> = {
          unread: { color: 'error', text: '未处理' },
          read: { color: 'warning', text: '已阅' },
          resolved: { color: 'success', text: '已解决' },
        };
        return <Tag color={map[s]?.color}>{map[s]?.text}</Tag>;
      },
    },
  ];

  return (
    <div>
      {criticalCount > 0 && (
        <Alert
          message={<Space><ExclamationCircleOutlined style={{ fontSize: 18 }} /><Text strong style={{ fontSize: 15 }}>有 {criticalCount} 条严重预警需要立即处理！</Text></Space>}
          type="error" showIcon={false} closable
          style={{ marginBottom: 16, backgroundColor: '#fff2f0', border: '1px solid #ffccc7' }}
          action={<Button size="small" type="primary" danger onClick={() => setFilterType('low')}>查看低库存预警</Button>}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="未处理预警" value={unreadCount} prefix={<BellOutlined />} valueStyle={{ color: '#f5222d' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="严重预警" value={criticalCount} prefix={<WarningOutlined />} valueStyle={{ color: '#f50' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="低库存" value={data.filter(d => d.alert_type === 'low').length} prefix={<WarningOutlined />} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="呆滞物料" value={data.filter(d => d.alert_type === 'dead').length} prefix={<ClockCircleOutlined />} valueStyle={{ color: '#722ed1' }} /></Card></Col>
      </Row>

      <Card
        title={<Space><BellOutlined />库存预警中心</Space>}
        extra={
          <Space>
            <Select value={filterType} onChange={setFilterType} style={{ width: 110 }}>
              <Select.Option value="all">全部预警</Select.Option>
              <Select.Option value="low">低库存</Select.Option>
              <Select.Option value="high">高库存</Select.Option>
              <Select.Option value="expiry">临期</Select.Option>
              <Select.Option value="dead">呆滞</Select.Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" danger icon={<CheckCircleOutlined />} onClick={() => message.success('已全部标为已处理')}>全部处理</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1600 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }}
          rowClassName={(r) => r.status === 'unread' && r.alert_level === 'critical' ? 'ant-table-row-danger' : ''}
        />
      </Card>
    </div>
  );
};

export default InventoryAlerts;
