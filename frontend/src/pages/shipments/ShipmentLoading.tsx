import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Tag,
  Progress,
  Modal,
  message,
  Statistic,
  Alert,
  Space,
  Typography,
  Input,
  Select,
  DatePicker,
  Form,
  Badge,
  Tooltip,
  Steps,
  Timeline,
  Descriptions,
  InputNumber,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TruckOutlined,
  ExportOutlined,
  ScanOutlined,
  FileTextOutlined,
  EnvironmentOutlined,
  CarOutlined,
  ScheduleOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Step } = Steps;

interface LoadingItem {
  id: string;
  product_code: string;
  product_name: string;
  batch_number: string;
  quantity: number;
  loaded_quantity: number;
  location: string;
  status: 'pending' | 'loading' | 'loaded';
}

interface ShipmentDocument {
  id: string;
  type: 'packing_list' | 'invoice' | 'delivery_note' | 'certificate';
  name: string;
  url: string;
  uploaded_time: string;
}

interface TrackingUpdate {
  id: string;
  time: string;
  location: string;
  status: string;
  description: string;
}

interface Shipment {
  id: string;
  shipment_number: string;
  order_number: string;
  customer: string;
  destination: string;
  total_quantity: number;
  total_weight: number;
  total_volume: number;
  planned_loading_time: string;
  actual_loading_time: string;
  planned_departure: string;
  actual_departure: string;
  estimated_arrival: string;
  vehicle_number: string;
  driver: string;
  driver_phone: string;
  status: 'planned' | 'loading' | 'loaded' | 'departed' | 'arrived' | 'delivered';
  loading_progress: number;
  loading_items: LoadingItem[];
  documents: ShipmentDocument[];
  tracking_updates: TrackingUpdate[];
}

interface ShipmentSummary {
  total_shipments: number;
  planned: number;
  loading: number;
  loaded: number;
  departed: number;
  arrived: number;
  delivered: number;
  today_shipments: number;
  total_quantity: number;
  on_time_rate: number;
}

const ShipmentLoading: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [loadingForm] = Form.useForm();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [summary, setSummary] = useState<ShipmentSummary | null>(null);
  const [tableLoading, setTableLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [loadingModalVisible, setLoadingModalVisible] = useState(false);
  const [trackingModalVisible, setTrackingModalVisible] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [filteredShipments, setFilteredShipments] = useState<Shipment[]>([]);
  const [scanning, setScanning] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // 模拟出货数据
  const mockShipments: Shipment[] = [
    {
      id: 'SHIP-001',
      shipment_number: 'SH-20240423-001',
      order_number: 'PO-20240423-001',
      customer: '客户A',
      destination: '上海市浦东新区',
      total_quantity: 1000,
      total_weight: 5000,
      total_volume: 20,
      planned_loading_time: '2024-04-23 09:00:00',
      actual_loading_time: '2024-04-23 09:30:00',
      planned_departure: '2024-04-23 10:00:00',
      actual_departure: '2024-04-23 10:15:00',
      estimated_arrival: '2024-04-23 15:00:00',
      vehicle_number: '沪A12345',
      driver: '张三',
      driver_phone: '13800138001',
      status: 'departed',
      loading_progress: 100,
      loading_items: [
        { id: 'ITEM-001', product_code: 'PROD-A001', product_name: '产品A型', batch_number: 'BATCH-001', quantity: 500, loaded_quantity: 500, location: 'A区', status: 'loaded' },
        { id: 'ITEM-002', product_code: 'PROD-A002', product_name: '产品B型', batch_number: 'BATCH-002', quantity: 500, loaded_quantity: 500, location: 'B区', status: 'loaded' },
      ],
      documents: [
        { id: 'DOC-001', type: 'packing_list', name: '装箱单-SH-001.pdf', url: '#', uploaded_time: '2024-04-23 09:00:00' },
        { id: 'DOC-002', type: 'invoice', name: '发票-INV-001.pdf', url: '#', uploaded_time: '2024-04-23 09:05:00' },
      ],
      tracking_updates: [
        { id: 'TRACK-001', time: '2024-04-23 10:15:00', location: '工厂仓库', status: '已发车', description: '车辆已出发' },
        { id: 'TRACK-002', time: '2024-04-23 11:30:00', location: 'G60高速', status: '运输中', description: '预计14:00到达' },
      ],
    },
    {
      id: 'SHIP-002',
      shipment_number: 'SH-20240423-002',
      order_number: 'PO-20240423-002',
      customer: '客户B',
      destination: '江苏省苏州市',
      total_quantity: 800,
      total_weight: 4000,
      total_volume: 16,
      planned_loading_time: '2024-04-23 14:00:00',
      actual_loading_time: '',
      planned_departure: '2024-04-23 15:00:00',
      actual_departure: '',
      estimated_arrival: '2024-04-23 18:00:00',
      vehicle_number: '苏B67890',
      driver: '李四',
      driver_phone: '13800138002',
      status: 'planned',
      loading_progress: 0,
      loading_items: [
        { id: 'ITEM-003', product_code: 'PROD-B001', product_name: '产品C型', batch_number: 'BATCH-003', quantity: 800, loaded_quantity: 0, location: 'C区', status: 'pending' },
      ],
      documents: [
        { id: 'DOC-003', type: 'packing_list', name: '装箱单-SH-002.pdf', url: '#', uploaded_time: '2024-04-23 13:00:00' },
      ],
      tracking_updates: [],
    },
    {
      id: 'SHIP-003',
      shipment_number: 'SH-20240423-003',
      order_number: 'PO-20240423-003',
      customer: '客户C',
      destination: '浙江省杭州市',
      total_quantity: 1200,
      total_weight: 6000,
      total_volume: 24,
      planned_loading_time: '2024-04-23 10:00:00',
      actual_loading_time: '2024-04-23 10:10:00',
      planned_departure: '2024-04-23 11:00:00',
      actual_departure: '',
      estimated_arrival: '2024-04-23 14:00:00',
      vehicle_number: '浙C54321',
      driver: '王五',
      driver_phone: '13800138003',
      status: 'loading',
      loading_progress: 60,
      loading_items: [
        { id: 'ITEM-004', product_code: 'PROD-C001', product_name: '产品D型', batch_number: 'BATCH-004', quantity: 600, loaded_quantity: 600, location: 'D区', status: 'loaded' },
        { id: 'ITEM-005', product_code: 'PROD-C002', product_name: '产品E型', batch_number: 'BATCH-005', quantity: 600, loaded_quantity: 300, location: 'E区', status: 'loading' },
      ],
      documents: [
        { id: 'DOC-004', type: 'packing_list', name: '装箱单-SH-003.pdf', url: '#', uploaded_time: '2024-04-23 09:30:00' },
      ],
      tracking_updates: [
        { id: 'TRACK-003', time: '2024-04-23 10:10:00', location: '工厂仓库', status: '装货中', description: '已完成60%' },
      ],
    },
    {
      id: 'SHIP-004',
      shipment_number: 'SH-20240422-001',
      order_number: 'PO-20240422-001',
      customer: '客户D',
      destination: '北京市朝阳区',
      total_quantity: 1500,
      total_weight: 7500,
      total_volume: 30,
      planned_loading_time: '2024-04-22 08:00:00',
      actual_loading_time: '2024-04-22 08:15:00',
      planned_departure: '2024-04-22 09:00:00',
      actual_departure: '2024-04-22 09:10:00',
      estimated_arrival: '2024-04-23 08:00:00',
      vehicle_number: '京D98765',
      driver: '赵六',
      driver_phone: '13800138004',
      status: 'arrived',
      loading_progress: 100,
      loading_items: [
        { id: 'ITEM-006', product_code: 'PROD-D001', product_name: '产品F型', batch_number: 'BATCH-006', quantity: 1500, loaded_quantity: 1500, location: 'F区', status: 'loaded' },
      ],
      documents: [
        { id: 'DOC-005', type: 'packing_list', name: '装箱单-SH-004.pdf', url: '#', uploaded_time: '2024-04-22 07:30:00' },
        { id: 'DOC-006', type: 'delivery_note', name: '送货单-DN-001.pdf', url: '#', uploaded_time: '2024-04-22 08:00:00' },
      ],
      tracking_updates: [
        { id: 'TRACK-004', time: '2024-04-22 09:10:00', location: '工厂仓库', status: '已发车', description: '出发前往北京' },
        { id: 'TRACK-005', time: '2024-04-22 20:00:00', location: 'G2高速', status: '运输中', description: '预计明早到达' },
        { id: 'TRACK-006', time: '2024-04-23 08:00:00', location: '北京市朝阳区', status: '已到达', description: '车辆已到达目的地' },
      ],
    },
    {
      id: 'SHIP-005',
      shipment_number: 'SH-20240421-001',
      order_number: 'PO-20240421-001',
      customer: '客户E',
      destination: '广东省广州市',
      total_quantity: 2000,
      total_weight: 10000,
      total_volume: 40,
      planned_loading_time: '2024-04-21 09:00:00',
      actual_loading_time: '2024-04-21 09:05:00',
      planned_departure: '2024-04-21 10:00:00',
      actual_departure: '2024-04-21 10:00:00',
      estimated_arrival: '2024-04-22 10:00:00',
      vehicle_number: '粤E12345',
      driver: '钱七',
      driver_phone: '13800138005',
      status: 'delivered',
      loading_progress: 100,
      loading_items: [
        { id: 'ITEM-007', product_code: 'PROD-E001', product_name: '产品G型', batch_number: 'BATCH-007', quantity: 2000, loaded_quantity: 2000, location: 'G区', status: 'loaded' },
      ],
      documents: [
        { id: 'DOC-007', type: 'packing_list', name: '装箱单-SH-005.pdf', url: '#', uploaded_time: '2024-04-21 08:30:00' },
        { id: 'DOC-008', type: 'delivery_note', name: '送货单-DN-002.pdf', url: '#', uploaded_time: '2024-04-22 10:30:00' },
      ],
      tracking_updates: [
        { id: 'TRACK-007', time: '2024-04-21 10:00:00', location: '工厂仓库', status: '已发车', description: '出发前往广州' },
        { id: 'TRACK-008', time: '2024-04-22 10:00:00', location: '广东省广州市', status: '已到达', description: '车辆到达广州' },
        { id: 'TRACK-009', time: '2024-04-22 10:30:00', location: '客户E仓库', status: '已交付', description: '货物已签收' },
      ],
    },
  ];

  const getSummary = (data: Shipment[]) => {
    const total_shipments = data.length;
    const planned = data.filter(s => s.status === 'planned').length;
    const loading = data.filter(s => s.status === 'loading').length;
    const loaded = data.filter(s => s.status === 'loaded').length;
    const departed = data.filter(s => s.status === 'departed').length;
    const arrived = data.filter(s => s.status === 'arrived').length;
    const delivered = data.filter(s => s.status === 'delivered').length;
    const today_shipments = data.filter(s => dayjs(s.planned_loading_time).isSame(dayjs(), 'day')).length;
    const total_quantity = data.reduce((sum, s) => sum + s.total_quantity, 0);
    return { total_shipments, planned, loading, loaded, departed, arrived, delivered, today_shipments, total_quantity, on_time_rate: 85 };
  };

  useEffect(() => {
    setTableLoading(true);
    setTimeout(() => {
      setShipments(mockShipments);
      setFilteredShipments(mockShipments);
      setSummary(getSummary(mockShipments));
      setTableLoading(false);
    }, 500);
  }, []);

  const handleSearch = (values: any) => {
    let filtered = [...mockShipments];
    if (values.shipment_number) filtered = filtered.filter(s => s.shipment_number.includes(values.shipment_number));
    if (values.customer) filtered = filtered.filter(s => s.customer.includes(values.customer));
    if (values.status) filtered = filtered.filter(s => s.status === values.status);
    if (values.vehicle_number) filtered = filtered.filter(s => s.vehicle_number.includes(values.vehicle_number));
    if (values.planned_loading_time) {
      const [start, end] = values.planned_loading_time;
      filtered = filtered.filter(s => dayjs(s.planned_loading_time).isAfter(start) && dayjs(s.planned_loading_time).isBefore(end));
    }
    setFilteredShipments(filtered);
    setSummary(getSummary(filtered));
    message.success(`找到 ${filtered.length} 条出货记录`);
  };

  const handleViewDetail = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setDetailModalVisible(true);
  };

  const handleStartLoading = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    loadingForm.resetFields();
    setLoadingModalVisible(true);
  };

  const handleTracking = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setTrackingModalVisible(true);
  };

  const handleScan = () => {
    setScanning(true);
    message.info('请扫描产品二维码');
    setTimeout(() => {
      message.success('扫描成功: PROD-F001-BATCH-001');
      setScanning(false);
    }, 1500);
  };

  const handleExport = () => message.success('出货数据导出成功');

  const handleReset = () => {
    searchForm.resetFields();
    setFilteredShipments(mockShipments);
    setSummary(getSummary(mockShipments));
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    if (key === 'all') {
      setFilteredShipments(mockShipments);
    } else {
      setFilteredShipments(mockShipments.filter(s => s.status === key));
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      planned: 'blue', loading: 'orange', loaded: 'purple',
      departed: 'cyan', arrived: 'green', delivered: 'success',
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      planned: '计划中', loading: '装货中', loaded: '已装货',
      departed: '已发车', arrived: '已到达', delivered: '已交付',
    };
    return texts[status] || '未知';
  };

  const columns: ColumnsType<Shipment> = [
    { title: '出货单号', dataIndex: 'shipment_number', key: 'shipment_number', width: 150, render: (text) => <Text strong>{text}</Text> },
    { title: '订单号', dataIndex: 'order_number', key: 'order_number', width: 150 },
    { title: '客户', dataIndex: 'customer', key: 'customer', width: 120 },
    { title: '目的地', dataIndex: 'destination', key: 'destination', width: 150, ellipsis: true },
    {
      title: '计划装货时间', dataIndex: 'planned_loading_time', key: 'planned_loading_time', width: 150,
      render: (time) => <Space><ScheduleOutlined /><Text>{time}</Text></Space>,
    },
    {
      title: '车辆信息', key: 'vehicle_info', width: 150,
      render: (_, record) => <div><div>{record.vehicle_number}</div><Text type="secondary" style={{ fontSize: '12px' }}>{record.driver}</Text></div>,
    },
    {
      title: '装货进度', dataIndex: 'loading_progress', key: 'loading_progress', width: 150,
      render: (progress, record) => <div><Progress percent={progress} size="small" /><Text type="secondary" style={{ fontSize: '12px' }}>{record.total_quantity}件</Text></div>,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (status) => <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 200,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>详情</Button>
          {(record.status === 'planned' || record.status === 'loading') && (
            <Button type="link" icon={<TruckOutlined />} onClick={() => handleStartLoading(record)}>装货</Button>
          )}
          {(record.status === 'departed' || record.status === 'arrived' || record.status === 'delivered') && (
            <Button type="link" icon={<EnvironmentOutlined />} onClick={() => handleTracking(record)}>跟踪</Button>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [
    { key: 'all', label: '全部', count: summary?.total_shipments || 0 },
    { key: 'planned', label: '计划中', count: summary?.planned || 0 },
    { key: 'loading', label: '装货中', count: summary?.loading || 0 },
    { key: 'loaded', label: '已装货', count: summary?.loaded || 0 },
    { key: 'departed', label: '已发车', count: summary?.departed || 0 },
    { key: 'arrived', label: '已到达', count: summary?.arrived || 0 },
    { key: 'delivered', label: '已交付', count: summary?.delivered || 0 },
  ];

  return (
    <div>
      <Title level={2}><TruckOutlined /> 出货计划装车记录</Title>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}><Card><Statistic title="今日出货计划" value={summary?.today_shipments || 0} suffix="单" valueStyle={{ color: '#1890ff' }} prefix={<ScheduleOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="总出货量" value={summary?.total_quantity || 0} suffix="件" valueStyle={{ color: '#52c41a' }} prefix={<TruckOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="准时率" value={summary?.on_time_rate || 0} suffix="%" valueStyle={{ color: '#faad14' }} prefix={<CheckCircleOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="在途运输" value={summary?.departed || 0} suffix="车" valueStyle={{ color: '#ff4d4f' }} prefix={<CarOutlined />} /></Card></Col>
      </Row>

      <Card
        title="出货订单列表"
        style={{ marginBottom: 16 }}
        extra={
          <Space>
            <Button type="primary" icon={<ScanOutlined />} loading={scanning} onClick={handleScan}>{scanning ? '扫描中...' : '扫码装货'}</Button>
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
          </Space>
        }
        tabList={tabItems.map(tab => ({ key: tab.key, tab: <Badge count={tab.count} offset={[10, 0]}>{tab.label}</Badge> }))}
        activeTabKey={activeTab}
        onTabChange={handleTabChange}
      >
        {/* 简易物流轨迹图 */}
        <div style={{ marginBottom: 16, padding: '20px', backgroundColor: '#fafafa', borderRadius: '8px' }}>
          <Title level={5}>今日物流轨迹</Title>
          <div style={{ display: 'flex', alignItems: 'center', height: '60px' }}>
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666' }}>工厂</div>
              <div style={{ width: '20px', height: '20px', backgroundColor: '#1890ff', borderRadius: '50%', margin: '8px auto' }} />
            </div>
            <div style={{ flex: 2, borderBottom: '2px dashed #1890ff', height: '2px' }} />
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666' }}>在途</div>
              <div style={{ width: '20px', height: '20px', backgroundColor: '#faad14', borderRadius: '50%', margin: '8px auto' }} />
            </div>
            <div style={{ flex: 2, borderBottom: '2px dashed #1890ff', height: '2px' }} />
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666' }}>目的地</div>
              <div style={{ width: '20px', height: '20px', backgroundColor: '#52c41a', borderRadius: '50%', margin: '8px auto' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}><Text type="secondary">3车已发车</Text><Text type="secondary">2车在途中</Text><Text type="secondary">1车已到达</Text></div>
        </div>

        <Form form={searchForm} layout="inline" onFinish={handleSearch} style={{ marginBottom: 16 }}>
          <Form.Item name="shipment_number" label="出货单号"><Input placeholder="输入出货单号" style={{ width: 150 }} /></Form.Item>
          <Form.Item name="customer" label="客户"><Input placeholder="输入客户名称" style={{ width: 150 }} /></Form.Item>
          <Form.Item name="status" label="状态"><Select placeholder="选择状态" style={{ width: 120 }}><Option value="planned">计划中</Option><Option value="loading">装货中</Option><Option value="departed">已发车</Option><Option value="delivered">已交付</Option></Select></Form.Item>
          <Form.Item name="vehicle_number" label="车牌号"><Input placeholder="输入车牌号" style={{ width: 120 }} /></Form.Item>
          <Form.Item name="planned_loading_time" label="计划时间"><RangePicker showTime /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit" icon={<SearchOutlined />}>搜索</Button></Form.Item>
          <Form.Item><Button icon={<FilterOutlined />} onClick={handleReset}>重置</Button></Form.Item>
        </Form>

        <Table columns={columns} dataSource={filteredShipments} rowKey="id" loading={tableLoading} pagination={{ pageSize: 10 }} scroll={{ x: 1500 }} />
      </Card>

      {/* 详情模态框 */}
      <Modal title="出货详情" open={detailModalVisible} onCancel={() => setDetailModalVisible(false)} width={800} footer={null}>
        {selectedShipment && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="出货单号">{selectedShipment.shipment_number}</Descriptions.Item>
              <Descriptions.Item label="订单号">{selectedShipment.order_number}</Descriptions.Item>
              <Descriptions.Item label="客户">{selectedShipment.customer}</Descriptions.Item>
              <Descriptions.Item label="目的地">{selectedShipment.destination}</Descriptions.Item>
              <Descriptions.Item label="总数量">{selectedShipment.total_quantity}件</Descriptions.Item>
              <Descriptions.Item label="总重量">{selectedShipment.total_weight}kg</Descriptions.Item>
              <Descriptions.Item label="车辆信息">{selectedShipment.vehicle_number} ({selectedShipment.driver})</Descriptions.Item>
              <Descriptions.Item label="司机电话">{selectedShipment.driver_phone}</Descriptions.Item>
              <Descriptions.Item label="计划装货时间">{selectedShipment.planned_loading_time}</Descriptions.Item>
              <Descriptions.Item label="实际装货时间">{selectedShipment.actual_loading_time || '未开始'}</Descriptions.Item>
              <Descriptions.Item label="预计到达时间">{selectedShipment.estimated_arrival}</Descriptions.Item>
              <Descriptions.Item label="装货进度"><Progress percent={selectedShipment.loading_progress} /></Descriptions.Item>
              <Descriptions.Item label="状态"><Tag color={getStatusColor(selectedShipment.status)}>{getStatusText(selectedShipment.status)}</Tag></Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <Title level={5}>装货物品清单</Title>
              <Table dataSource={selectedShipment.loading_items} rowKey="id" pagination={false} size="small"
                columns={[
                  { title: '产品编码', dataIndex: 'product_code', key: 'product_code' },
                  { title: '产品名称', dataIndex: 'product_name', key: 'product_name' },
                  { title: '批次号', dataIndex: 'batch_number', key: 'batch_number' },
                  { title: '计划数量', dataIndex: 'quantity', key: 'quantity' },
                  { title: '已装数量', dataIndex: 'loaded_quantity', key: 'loaded_quantity' },
                  { title: '状态', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'loaded' ? 'green' : s === 'loading' ? 'orange' : 'blue'}>{s === 'loaded' ? '已装货' : s === 'loading' ? '装货中' : '待装货'}</Tag> },
                  { title: '库位', dataIndex: 'location', key: 'location' },
                ]} />
            </div>

            <div style={{ marginTop: 24 }}>
              <Title level={5}>出货文档</Title>
              <Space wrap>
                {selectedShipment.documents.map(doc => (
                  <Button key={doc.id} icon={<FileTextOutlined />} onClick={() => message.success(`下载: ${doc.name}`)}>{doc.name}</Button>
                ))}
              </Space>
            </div>
          </div>
        )}
      </Modal>

      {/* 装货操作模态框 */}
      <Modal title="装货操作" open={loadingModalVisible} onCancel={() => setLoadingModalVisible(false)} width={600} footer={null}>
        {selectedShipment && (
          <div>
            <Alert message="装货操作说明" description="请按顺序扫描产品二维码，系统会自动记录装货数量" type="info" showIcon style={{ marginBottom: 16 }} />
            <Steps current={selectedShipment.loading_progress === 100 ? 2 : selectedShipment.loading_progress > 0 ? 1 : 0}
              items={[{ title: '准备装货', description: '确认车辆和货物' }, { title: '扫描装货', description: '扫描产品二维码' }, { title: '完成装货', description: '确认装货完成' }]} />
            <div style={{ marginTop: 24, marginBottom: 16 }}>
              <Title level={5}>待装货物</Title>
              <Table dataSource={selectedShipment.loading_items.filter(item => item.status !== 'loaded')} rowKey="id" pagination={false} size="small"
                columns={[
                  { title: '产品', dataIndex: 'product_name', key: 'product_name' },
                  { title: '批次', dataIndex: 'batch_number', key: 'batch_number' },
                  { title: '待装数量', dataIndex: 'quantity', key: 'quantity', render: (_v, r) => r.quantity - r.loaded_quantity },
                  { title: '库位', dataIndex: 'location', key: 'location' },
                ]} />
            </div>
            <Form form={loadingForm} layout="vertical">
              <Form.Item label="确认装货完成" name="confirm" valuePropName="checked">
                <Button type="primary" block onClick={() => { message.success('装货完成确认'); setLoadingModalVisible(false); }}>确认装货完成</Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      {/* 物流跟踪模态框 */}
      <Modal title="物流跟踪" open={trackingModalVisible} onCancel={() => setTrackingModalVisible(false)} width={600} footer={null}>
        {selectedShipment && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="出货单号">{selectedShipment.shipment_number}</Descriptions.Item>
                <Descriptions.Item label="车辆">{selectedShipment.vehicle_number}</Descriptions.Item>
                <Descriptions.Item label="司机">{selectedShipment.driver}</Descriptions.Item>
                <Descriptions.Item label="目的地">{selectedShipment.destination}</Descriptions.Item>
              </Descriptions>
            </div>
            <Steps
              direction="vertical"
              current={
                selectedShipment.status === 'departed' ? 1 :
                selectedShipment.status === 'arrived' ? 2 :
                selectedShipment.status === 'delivered' ? 3 : 0
              }
              items={[
                { title: '已发车', description: selectedShipment.actual_departure || '-' },
                { title: '运输中' },
                { title: '已到达', description: '目的地: ' + selectedShipment.destination },
                { title: '已交付' },
              ]}
            />
            <div style={{ marginTop: 24 }}>
              <Title level={5}>详细轨迹</Title>
              <Timeline>
                {selectedShipment.tracking_updates.map(update => (
                  <Timeline.Item key={update.id} color={update.status === '已发车' ? 'blue' : update.status === '已到达' ? 'green' : 'orange'}>
                    <p><Text strong>{update.status}</Text> - {update.time}</p>
                    <p>{update.location} | {update.description}</p>
                  </Timeline.Item>
                ))}
              </Timeline>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShipmentLoading;