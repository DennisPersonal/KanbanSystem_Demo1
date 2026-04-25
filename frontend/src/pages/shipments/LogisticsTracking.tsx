import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Input,
  message,
  Typography,
  Row,
  Col,
  Statistic,
  Timeline,
  Descriptions,
  Modal,
  Tooltip,
} from 'antd';
import {
  CarOutlined,
  EnvironmentOutlined,
  AimOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

interface TrackingRecord {
  id: number;
  tracking_number: string;
  carrier: string;
  driver: string;
  driver_phone: string;
  license_plate: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'exception';
  departure_time: string;
  estimated_arrival: string;
  current_location: string;
  customer: string;
  destination: string;
  items: string;
  checkpoints: Array<{ time: string; location: string; status: string; desc: string }>;
}

const LogisticsTracking: React.FC = () => {
  const [data, setData] = useState<TrackingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selected, setSelected] = useState<TrackingRecord | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: TrackingRecord[] = [
        { id: 1, tracking_number: 'SF-20260423001', carrier: '顺丰速运', driver: '刘师傅', driver_phone: '13900000001', license_plate: '粤B·88888', status: 'in_transit', departure_time: '2026-04-23 14:00', estimated_arrival: '2026-04-24 18:00', current_location: '广州市白云区', customer: '深圳华强科技', destination: '深圳市南山区科技园', items: '智能电表 A100 × 300台', checkpoints: [
          { time: '2026-04-23 14:00', location: '东莞工厂', status: 'completed', desc: '已装车发运' },
          { time: '2026-04-23 15:30', location: '东莞长安收费站', status: 'completed', desc: '已通过' },
          { time: '2026-04-23 17:00', location: '广州市黄埔区', status: 'in_progress', desc: '运输中' },
          { time: '2026-04-24 18:00', location: '深圳市南山区', status: 'pending', desc: '预计到达' },
        ]},
        { id: 2, tracking_number: 'YD-20260423002', carrier: '圆通速递', driver: '王师傅', driver_phone: '13900000002', license_plate: '粤S·66666', status: 'delivered', departure_time: '2026-04-22 09:00', estimated_arrival: '2026-04-23 12:00', current_location: '已签收', customer: '广州电力设备', destination: '广州市番禺区', items: '工业传感器 B200 × 200台', checkpoints: [] },
        { id: 3, tracking_number: 'ZT-20260423003', carrier: '中通快递', driver: '陈师傅', driver_phone: '13900000003', license_plate: '粤A·12345', status: 'exception', departure_time: '2026-04-23 08:00', estimated_arrival: '2026-04-23 20:00', current_location: '惠州市博罗县', customer: '东莞精密制造', destination: '东莞市长安镇', items: '变频器 V300 × 100套', checkpoints: [
          { time: '2026-04-23 08:00', location: '东莞工厂', status: 'completed', desc: '已装车发运' },
          { time: '2026-04-23 10:00', location: '惠州市博罗县', status: 'exception', desc: '车辆故障，维修中' },
        ]},
        { id: 4, tracking_number: 'SF-20260422004', carrier: '顺丰速运', driver: '张师傅', driver_phone: '13900000004', license_plate: '粤B·77777', status: 'pending', departure_time: '2026-04-24 08:00', estimated_arrival: '2026-04-25 16:00', current_location: '待发运', customer: '上海电气集团', destination: '上海市嘉定区', items: '控制器 C500 × 300台', checkpoints: [] },
      ];
      setData(mockData);
    } catch (error) {
      message.error('获取物流数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const statusTag = (s: string) => {
    const m: Record<string, { color: string; text: string }> = {
      pending: { color: 'default', text: '待发运' },
      in_transit: { color: 'processing', text: '运输中' },
      delivered: { color: 'success', text: '已签收' },
      exception: { color: 'error', text: '异常' },
    };
    return <Tag color={m[s]?.color}>{m[s]?.text}</Tag>;
  };

  const columns: ColumnsType<TrackingRecord> = [
    { title: '运单号', dataIndex: 'tracking_number', key: 'tracking_number', width: 170, render: (t) => <Text code>{t}</Text> },
    { title: '承运商', dataIndex: 'carrier', key: 'carrier', width: 80 },
    { title: '司机', dataIndex: 'driver', key: 'driver', width: 70 },
    { title: '车牌号', dataIndex: 'license_plate', key: 'license_plate', width: 100 },
    { title: '客户', dataIndex: 'customer', key: 'customer', width: 120, ellipsis: true },
    { title: '目的地', dataIndex: 'destination', key: 'destination', width: 160, ellipsis: true },
    { title: '物品', dataIndex: 'items', key: 'items', width: 200, ellipsis: true },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (s) => statusTag(s) },
    { title: '当前位置', dataIndex: 'current_location', key: 'current_location', width: 140 },
    {
      title: '操作', key: 'action', width: 80,
      render: (_, r) => (
        <Button size="small" icon={<AimOutlined />} onClick={() => { setSelected(r); setDetailVisible(true); }}>轨迹</Button>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="在途" value={data.filter(d => d.status === 'in_transit').length} prefix={<CarOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="待发运" value={data.filter(d => d.status === 'pending').length} prefix={<ClockCircleOutlined />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="已签收" value={data.filter(d => d.status === 'delivered').length} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="异常" value={data.filter(d => d.status === 'exception').length} prefix={<ExclamationCircleOutlined />} valueStyle={{ color: '#f5222d' }} /></Card></Col>
      </Row>

      <Card
        title={<Space><CarOutlined />物流跟踪</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索运单号、客户..." allowClear enterButton={<SearchOutlined />} style={{ width: 280 }} />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1400 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal title={`物流轨迹 - ${selected?.tracking_number}`} open={detailVisible} onCancel={() => { setDetailVisible(false); setSelected(null); }} width={700} footer={null}>
        {selected && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="承运商">{selected.carrier}</Descriptions.Item>
              <Descriptions.Item label="司机/电话">{selected.driver} / {selected.driver_phone}</Descriptions.Item>
              <Descriptions.Item label="车牌号">{selected.license_plate}</Descriptions.Item>
              <Descriptions.Item label="状态">{statusTag(selected.status)}</Descriptions.Item>
              <Descriptions.Item label="目的地">{selected.destination}</Descriptions.Item>
              <Descriptions.Item label="预计到达">{selected.estimated_arrival}</Descriptions.Item>
            </Descriptions>

            <Text strong style={{ display: 'block', marginBottom: 12 }}>运输轨迹</Text>
            <Timeline
              items={(selected.checkpoints.length > 0 ? selected.checkpoints : [
                { time: selected.departure_time, location: selected.carrier, status: 'pending', desc: '暂无轨迹数据' }
              ]).map((cp) => ({
                color: cp.status === 'completed' ? 'green' : cp.status === 'in_progress' ? 'blue' : cp.status === 'exception' ? 'red' : 'gray',
                children: (
                  <div>
                    <Text strong>{cp.location}</Text>
                    <br />
                    <Text type="secondary">{cp.time} - {cp.desc}</Text>
                  </div>
                ),
              }))}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LogisticsTracking;
