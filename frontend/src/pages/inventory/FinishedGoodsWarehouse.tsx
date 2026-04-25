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
  QRCode,
  Descriptions,
  InputNumber,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  PlusOutlined,
  QrcodeOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  InboxOutlined,
  ExportOutlined,
  ScanOutlined,
  SafetyOutlined,
  ContainerOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  FileTextOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

interface FinishedGood {
  id: string;
  product_code: string;
  product_name: string;
  batch_number: string;
  quantity: number;
  warehouse_location: string;
  shelf_number: string;
  production_date: string;
  expiration_date: string;
  quality_status: 'qualified' | 'pending' | 'rejected';
  inspection_result: string;
  inspector: string;
  storage_time: string;
  status: 'in_stock' | 'reserved' | 'shipped';
  qr_code: string;
}

interface WarehouseSummary {
  total_products: number;
  qualified: number;
  pending: number;
  rejected: number;
  total_quantity: number;
  total_value: number;
  occupancy_rate: number;
  near_expiration: number;
}

const FinishedGoodsWarehouse: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [inspectionForm] = Form.useForm();
  const [goods, setGoods] = useState<FinishedGood[]>([]);
  const [summary, setSummary] = useState<WarehouseSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [inspectionModalVisible, setInspectionModalVisible] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [selectedGood, setSelectedGood] = useState<FinishedGood | null>(null);
  const [filteredGoods, setFilteredGoods] = useState<FinishedGood[]>([]);
  const [scanning, setScanning] = useState(false);
  const [warehouseMap, setWarehouseMap] = useState<any[]>([]);

  // 模拟成品数据
  const mockGoods: FinishedGood[] = [
    {
      id: 'FG-001',
      product_code: 'PROD-A001',
      product_name: '产品A型',
      batch_number: 'BATCH-20240423-001',
      quantity: 1000,
      warehouse_location: 'A区',
      shelf_number: 'A-01-01',
      production_date: '2024-04-20',
      expiration_date: '2025-04-20',
      quality_status: 'qualified',
      inspection_result: '外观、功能、尺寸全部合格',
      inspector: '张三',
      storage_time: '2024-04-23 09:00:00',
      status: 'in_stock',
      qr_code: 'FG-001-PROD-A001-BATCH-20240423-001',
    },
    {
      id: 'FG-002',
      product_code: 'PROD-A002',
      product_name: '产品B型',
      batch_number: 'BATCH-20240423-002',
      quantity: 500,
      warehouse_location: 'A区',
      shelf_number: 'A-01-02',
      production_date: '2024-04-21',
      expiration_date: '2025-04-21',
      quality_status: 'qualified',
      inspection_result: '性能测试合格',
      inspector: '李四',
      storage_time: '2024-04-23 10:00:00',
      status: 'reserved',
      qr_code: 'FG-002-PROD-A002-BATCH-20240423-002',
    },
    {
      id: 'FG-003',
      product_code: 'PROD-B001',
      product_name: '产品C型',
      batch_number: 'BATCH-20240423-003',
      quantity: 800,
      warehouse_location: 'B区',
      shelf_number: 'B-02-01',
      production_date: '2024-04-19',
      expiration_date: '2025-04-19',
      quality_status: 'pending',
      inspection_result: '等待最终检验',
      inspector: '王五',
      storage_time: '2024-04-22 14:00:00',
      status: 'in_stock',
      qr_code: 'FG-003-PROD-B001-BATCH-20240423-003',
    },
    {
      id: 'FG-004',
      product_code: 'PROD-B002',
      product_name: '产品D型',
      batch_number: 'BATCH-20240423-004',
      quantity: 1200,
      warehouse_location: 'B区',
      shelf_number: 'B-02-02',
      production_date: '2024-04-18',
      expiration_date: '2025-04-18',
      quality_status: 'rejected',
      inspection_result: '外观不良，需要返工',
      inspector: '赵六',
      storage_time: '2024-04-22 16:00:00',
      status: 'in_stock',
      qr_code: 'FG-004-PROD-B002-BATCH-20240423-004',
    },
    {
      id: 'FG-005',
      product_code: 'PROD-C001',
      product_name: '产品E型',
      batch_number: 'BATCH-20240423-005',
      quantity: 600,
      warehouse_location: 'C区',
      shelf_number: 'C-03-01',
      production_date: '2024-04-22',
      expiration_date: '2025-04-22',
      quality_status: 'qualified',
      inspection_result: '全部测试项目合格',
      inspector: '钱七',
      storage_time: '2024-04-23 11:00:00',
      status: 'shipped',
      qr_code: 'FG-005-PROD-C001-BATCH-20240423-005',
    },
    {
      id: 'FG-006',
      product_code: 'PROD-C002',
      product_name: '产品F型',
      batch_number: 'BATCH-20240423-006',
      quantity: 900,
      warehouse_location: 'C区',
      shelf_number: 'C-03-02',
      production_date: '2024-04-17',
      expiration_date: '2025-04-17',
      quality_status: 'qualified',
      inspection_result: '老化测试通过',
      inspector: '孙八',
      storage_time: '2024-04-21 09:00:00',
      status: 'in_stock',
      qr_code: 'FG-006-PROD-C002-BATCH-20240423-006',
    },
    {
      id: 'FG-007',
      product_code: 'PROD-D001',
      product_name: '产品G型',
      batch_number: 'BATCH-20240423-007',
      quantity: 1500,
      warehouse_location: 'D区',
      shelf_number: 'D-04-01',
      production_date: '2024-04-15',
      expiration_date: '2025-04-15',
      quality_status: 'qualified',
      inspection_result: '包装检验合格',
      inspector: '周九',
      storage_time: '2024-04-20 13:00:00',
      status: 'reserved',
      qr_code: 'FG-007-PROD-D001-BATCH-20240423-007',
    },
    {
      id: 'FG-008',
      product_code: 'PROD-D002',
      product_name: '产品H型',
      batch_number: 'BATCH-20240423-008',
      quantity: 700,
      warehouse_location: 'D区',
      shelf_number: 'D-04-02',
      production_date: '2024-04-16',
      expiration_date: '2025-04-16',
      quality_status: 'pending',
      inspection_result: '等待环境测试',
      inspector: '吴十',
      storage_time: '2024-04-21 15:00:00',
      status: 'in_stock',
      qr_code: 'FG-008-PROD-D002-BATCH-20240423-008',
    },
  ];

  // 模拟仓库地图
  const mockWarehouseMap = [
    { zone: 'A区', shelves: ['A-01-01', 'A-01-02', 'A-01-03'], occupancy: 85 },
    { zone: 'B区', shelves: ['B-02-01', 'B-02-02', 'B-02-03'], occupancy: 60 },
    { zone: 'C区', shelves: ['C-03-01', 'C-03-02', 'C-03-03'], occupancy: 75 },
    { zone: 'D区', shelves: ['D-04-01', 'D-04-02', 'D-04-03'], occupancy: 90 },
    { zone: 'E区', shelves: ['E-05-01', 'E-05-02', 'E-05-03'], occupancy: 40 },
    { zone: 'F区', shelves: ['F-06-01', 'F-06-02', 'F-06-03'], occupancy: 20 },
  ];

  useEffect(() => {
    loadWarehouseData();
  }, []);

  const loadWarehouseData = () => {
    setLoading(true);
    setTimeout(() => {
      setGoods(mockGoods);
      setFilteredGoods(mockGoods);
      setWarehouseMap(mockWarehouseMap);
      
      // 计算统计信息
      const total_products = mockGoods.length;
      const qualified = mockGoods.filter(g => g.quality_status === 'qualified').length;
      const pending = mockGoods.filter(g => g.quality_status === 'pending').length;
      const rejected = mockGoods.filter(g => g.quality_status === 'rejected').length;
      const total_quantity = mockGoods.reduce((sum, g) => sum + g.quantity, 0);
      const total_value = total_quantity * 100; // 假设每个产品价值100元
      const occupancy_rate = 75; // 模拟占用率
      const near_expiration = mockGoods.filter(g => {
        const expDate = dayjs(g.expiration_date);
        const daysToExpire = expDate.diff(dayjs(), 'day');
        return daysToExpire <= 30;
      }).length;
      
      setSummary({
        total_products,
        qualified,
        pending,
        rejected,
        total_quantity,
        total_value,
        occupancy_rate,
        near_expiration,
      });
      
      setLoading(false);
    }, 1000);
  };

  const handleSearch = (values: any) => {
    let filtered = [...mockGoods];
    
    if (values.product_code) {
      filtered = filtered.filter(g => g.product_code.includes(values.product_code));
    }
    
    if (values.batch_number) {
      filtered = filtered.filter(g => g.batch_number.includes(values.batch_number));
    }
    
    if (values.quality_status) {
      filtered = filtered.filter(g => g.quality_status === values.quality_status);
    }
    
    if (values.status) {
      filtered = filtered.filter(g => g.status === values.status);
    }
    
    if (values.warehouse_location) {
      filtered = filtered.filter(g => g.warehouse_location === values.warehouse_location);
    }
    
    if (values.storage_time) {
      const [start, end] = values.storage_time;
      filtered = filtered.filter(g => {
        const storageTime = dayjs(g.storage_time);
        return storageTime.isAfter(start) && storageTime.isBefore(end);
      });
    }
    
    setFilteredGoods(filtered);
    message.success(`找到 ${filtered.length} 条成品记录`);
  };

  const handleViewDetail = (good: FinishedGood) => {
    setSelectedGood(good);
    setDetailModalVisible(true);
  };

  const handleShowQR = (good: FinishedGood) => {
    setSelectedGood(good);
    setQrModalVisible(true);
  };

  const handleInspection = (good: FinishedGood) => {
    setSelectedGood(good);
    inspectionForm.setFieldsValue({
      product_code: good.product_code,
      batch_number: good.batch_number,
      quantity: good.quantity,
    });
    setInspectionModalVisible(true);
  };

  const handleScan = () => {
    setScanning(true);
    message.info('请扫描成品二维码');
    
    // 模拟扫描过程
    setTimeout(() => {
      const scannedCode = 'FG-009-PROD-E001-BATCH-20240423-009';
      const scannedGood = {
        id: 'FG-009',
        product_code: 'PROD-E001',
        product_name: '新产品型',
        batch_number: 'BATCH-20240423-009',
        quantity: 300,
        warehouse_location: 'E区',
        shelf_number: 'E-05-01',
        production_date: '2024-04-23',
        expiration_date: '2025-04-23',
        quality_status: 'pending',
        inspection_result: '',
        inspector: '',
        storage_time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        status: 'in_stock',
        qr_code: scannedCode,
      };
      
      setSelectedGood(scannedGood);
      setInspectionModalVisible(true);
      setScanning(false);
      message.success('扫描成功，请进行入库检验');
    }, 2000);
  };

  const handleInspectionSubmit = (values: any) => {
    message.success('检验结果已提交');
    setInspectionModalVisible(false);
    inspectionForm.resetFields();
    
    // 刷新数据
    loadWarehouseData();
  };

  const handleExport = () => {
    message.success('成品数据导出成功');
  };

  const handleReset = () => {
    searchForm.resetFields();
    setFilteredGoods(mockGoods);
  };

  // 质量状态颜色映射
  const getQualityColor = (status: string) => {
    switch (status) {
      case 'qualified': return 'green';
      case 'pending': return 'orange';
      case 'rejected': return 'red';
      default: return 'default';
    }
  };

  // 库存状态颜色映射
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock': return 'blue';
      case 'reserved': return 'purple';
      case 'shipped': return 'cyan';
      default: return 'default';
    }
  };

  // 表格列定义
  const columns: ColumnsType<FinishedGood> = [
    {
      title: '成品ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: '产品编码',
      dataIndex: 'product_code',
      key: 'product_code',
      width: 120,
    },
    {
      title: '产品名称',
      dataIndex: 'product_name',
      key: 'product_name',
      width: 120,
    },
    {
      title: '批次号',
      dataIndex: 'batch_number',
      key: 'batch_number',
      width: 150,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (quantity) => (
        <Text strong style={{ color: '#1890ff' }}>
          {quantity}
        </Text>
      ),
    },
    {
      title: '库位',
      dataIndex: 'warehouse_location',
      key: 'warehouse_location',
      width: 100,
      render: (location, record) => (
        <Space>
          <Tag color="blue">{location}</Tag>
          <Text type="secondary">{record.shelf_number}</Text>
        </Space>
      ),
    },
    {
      title: '生产日期',
      dataIndex: 'production_date',
      key: 'production_date',
      width: 120,
    },
    {
      title: '保质期',
      dataIndex: 'expiration_date',
      key: 'expiration_date',
      width: 120,
      render: (date) => {
        const daysToExpire = dayjs(date).diff(dayjs(), 'day');
        const color = daysToExpire > 180 ? 'green' : 
                     daysToExpire > 30 ? 'orange' : 'red';
        return (
          <Tooltip title={`剩余${daysToExpire}天`}>
            <Tag color={color}>{date}</Tag>
          </Tooltip>
        );
      },
    },
    {
      title: '质量状态',
      dataIndex: 'quality_status',
      key: 'quality_status',
      width: 120,
      render: (status) => {
        const text = status === 'qualified' ? '合格' : 
                    status === 'pending' ? '待检' : '不合格';
        const icon = status === 'qualified' ? <CheckCircleOutlined /> : 
                    status === 'pending' ? <ClockCircleOutlined /> : <CloseCircleOutlined />;
        return (
          <Tag color={getQualityColor(status)} icon={icon}>
            {text}
          </Tag>
        );
      },
    },
    {
      title: '库存状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const text = status === 'in_stock' ? '在库' : 
                    status === 'reserved' ? '预留' : '已出库';
        return (
          <Tag color={getStatusColor(status)}>
            {text}
          </Tag>
        );
      },
    },
    {
      title: '入库时间',
      dataIndex: 'storage_time',
      key: 'storage_time',
      width: 150,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Button
            type="link"
            icon={<QrcodeOutlined />}
            onClick={() => handleShowQR(record)}
          >
            二维码
          </Button>
          {record.quality_status === 'pending' && (
            <Button
              type="link"
              icon={<CheckCircleOutlined />}
              onClick={() => handleInspection(record)}
            >
              检验
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>
        <ContainerOutlined /> 成品入库管理
      </Title>
      
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="可出货成品"
              value={summary?.qualified || 0}
              suffix="批"
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待检成品"
              value={summary?.pending || 0}
              suffix="批"
              valueStyle={{ color: '#faad14' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总库存量"
              value={summary?.total_quantity || 0}
              suffix="件"
              valueStyle={{ color: '#1890ff' }}
              prefix={<InboxOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="临期产品"
              value={summary?.near_expiration || 0}
              suffix="批"
              valueStyle={{ color: '#ff4d4f' }}
              prefix={<SafetyOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 仓库分区图形化视图 */}
      <Card 
        title="成品分区方格图形化仓储图" 
        style={{ marginBottom: 16 }}
        extra={
          <Text type="secondary">点击库位查看详情</Text>
        }
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          {warehouseMap.map((zone) => (
            <Card
              key={zone.zone}
              title={zone.zone}
              size="small"
              style={{ width: '200px' }}
            >
              <div style={{ marginBottom: '8px' }}>
                <Progress percent={zone.occupancy} size="small" />
                <Text type="secondary">占用率: {zone.occupancy}%</Text>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {zone.shelves.map((shelf: string) => {
                  const goodsInShelf = mockGoods.filter(g => g.shelf_number === shelf);
                  const isOccupied = goodsInShelf.length > 0;
                  const qualityStatus = goodsInShelf[0]?.quality_status;
                  
                  return (
                    <Tooltip
                      key={shelf}
                      title={
                        isOccupied ? 
                        `货架: ${shelf}\n产品: ${goodsInShelf[0]?.product_name}\n数量: ${goodsInShelf[0]?.quantity}` :
                        `货架: ${shelf}\n空置`
                      }
                    >
                      <div
                        style={{
                          width: '50px',
                          height: '50px',
                          border: `2px solid ${
                            isOccupied ? 
                            (qualityStatus === 'qualified' ? '#52c41a' : 
                             qualityStatus === 'pending' ? '#faad14' : '#ff4d4f') : 
                            '#d9d9d9'
                          }`,
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isOccupied ? 
                            (qualityStatus === 'qualified' ? '#f6ffed' : 
                             qualityStatus === 'pending' ? '#fffbe6' : '#fff2e8') : 
                            '#fafafa',
                          cursor: 'pointer',
                          transition: 'all 0.3s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                        onClick={() => {
                          if (isOccupied) {
                            handleViewDetail(goodsInShelf[0]);
                          }
                        }}
                      >
                        <Text type="secondary" style={{ fontSize: '10px' }}>
                          {shelf.split('-')[2]}
                        </Text>
                      </div>
                    </Tooltip>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* 扫码入库区域 */}
      <Card 
        title="扫码入库" 
        style={{ marginBottom: 16 }}
        extra={
          <Button
            type="primary"
            icon={<ScanOutlined />}
            loading={scanning}
            onClick={handleScan}
          >
            {scanning ? '扫描中...' : '开始扫描'}
          </Button>
        }
      >
        <Alert
          message="入库流程说明"
          description="1. 扫描成品二维码 → 2. 自动带出产品信息 → 3. 进行质量检验 → 4. 分配库位 → 5. 确认入库"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Row gutter={16}>
          <Col span={8}>
            <Card size="small" title="今日入库统计">
              <Statistic title="入库批次" value={3} />
              <Statistic title="入库数量" value={2800} suffix="件" />
              <Statistic title="合格率" value={100} suffix="%" />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="入库要求">
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                <li>只有合格产品才能入库</li>
                <li>必须绑定全溯源档案</li>
                <li>必须分配唯一库位</li>
                <li>必须生成二维码标签</li>
              </ul>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="快速操作">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Button icon={<PlusOutlined />} block>
                  手动添加入库
                </Button>
                <Button icon={<ExportOutlined />} block onClick={handleExport}>
                  导出库存数据
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 搜索和过滤 */}
      <Card 
        title="成品库存查询" 
        style={{ marginBottom: 16 }}
        extra={
          <Space>
            <Button icon={<FilterOutlined />} onClick={handleReset}>
              重置
            </Button>
            <Button icon={<ExportOutlined />} onClick={handleExport}>
              导出
            </Button>
          </Space>
        }
      >
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
        >
          <Form.Item name="product_code" label="产品编码">
            <Input placeholder="输入产品编码" style={{ width: 150 }} />
          </Form.Item>

          <Form.Item name="batch_number" label="批次号">
            <Input placeholder="输入批次号" style={{ width: 180 }} />
          </Form.Item>

          <Form.Item name="quality_status" label="质量状态">
            <Select placeholder="选择状态" style={{ width: 120 }}>
              <Option value="qualified">合格</Option>
              <Option value="pending">待检</Option>
              <Option value="rejected">不合格</Option>
            </Select>
          </Form.Item>

          <Form.Item name="status" label="库存状态">
            <Select placeholder="选择状态" style={{ width: 120 }}>
              <Option value="in_stock">在库</Option>
              <Option value="reserved">预留</Option>
              <Option value="shipped">已出库</Option>
            </Select>
          </Form.Item>

          <Form.Item name="warehouse_location" label="仓库区域">
            <Select placeholder="选择区域" style={{ width: 120 }}>
              <Option value="A区">A区</Option>
              <Option value="B区">B区</Option>
              <Option value="C区">C区</Option>
              <Option value="D区">D区</Option>
            </Select>
          </Form.Item>

          <Form.Item name="storage_time" label="入库时间">
            <RangePicker showTime />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              icon={<SearchOutlined />}
            >
              搜索
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 成品库存表格 */}
      <Card title="成品库存列表">
        <Table
          columns={columns}
          dataSource={filteredGoods}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1500 }}
        />
      </Card>

      {/* 成品详情模态框 */}
      <Modal
        title="成品详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={700}
        footer={null}
      >
        {selectedGood && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="成品ID">{selectedGood.id}</Descriptions.Item>
              <Descriptions.Item label="产品编码">{selectedGood.product_code}</Descriptions.Item>
              <Descriptions.Item label="产品名称">{selectedGood.product_name}</Descriptions.Item>
              <Descriptions.Item label="批次号">{selectedGood.batch_number}</Descriptions.Item>
              <Descriptions.Item label="数量">
                <Text strong style={{ color: '#1890ff' }}>
                  {selectedGood.quantity}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="库位">
                <Space>
                  <Tag color="blue">{selectedGood.warehouse_location}</Tag>
                  <Text>{selectedGood.shelf_number}</Text>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="生产日期">{selectedGood.production_date}</Descriptions.Item>
              <Descriptions.Item label="保质期">
                <Tooltip title={`剩余${dayjs(selectedGood.expiration_date).diff(dayjs(), 'day')}天`}>
                  <Tag color={
                    dayjs(selectedGood.expiration_date).diff(dayjs(), 'day') > 180 ? 'green' : 
                    dayjs(selectedGood.expiration_date).diff(dayjs(), 'day') > 30 ? 'orange' : 'red'
                  }>
                    {selectedGood.expiration_date}
                  </Tag>
                </Tooltip>
              </Descriptions.Item>
              <Descriptions.Item label="质量状态">
                <Tag color={getQualityColor(selectedGood.quality_status)}>
                  {selectedGood.quality_status === 'qualified' ? '合格' : 
                   selectedGood.quality_status === 'pending' ? '待检' : '不合格'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="库存状态">
                <Tag color={getStatusColor(selectedGood.status)}>
                  {selectedGood.status === 'in_stock' ? '在库' : 
                   selectedGood.status === 'reserved' ? '预留' : '已出库'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="检验员">{selectedGood.inspector}</Descriptions.Item>
              <Descriptions.Item label="入库时间">{selectedGood.storage_time}</Descriptions.Item>
              <Descriptions.Item label="检验结果" span={2}>
                {selectedGood.inspection_result || '暂无检验结果'}
              </Descriptions.Item>
            </Descriptions>

            {/* 溯源信息 */}
            <div style={{ marginTop: 24 }}>
              <Title level={5}>全溯源档案</Title>
              <Alert
                message="该成品已绑定完整溯源档案"
                description="包含：物料批次、生产工序、测试数据、检验记录、包装信息"
                type="success"
                showIcon
              />
            </div>
          </div>
        )}
      </Modal>

      {/* 二维码模态框 */}
      <Modal
        title="成品二维码"
        open={qrModalVisible}
        onCancel={() => setQrModalVisible(false)}
        width={400}
        footer={null}
      >
        {selectedGood && (
          <div style={{ textAlign: 'center' }}>
            <QRCode
              value={selectedGood.qr_code}
              size={200}
              iconSize={40}
              errorLevel="H"
            />
            <div style={{ marginTop: 16 }}>
              <Text strong>{selectedGood.product_name}</Text>
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">批次: {selectedGood.batch_number}</Text>
              </div>
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">库位: {selectedGood.warehouse_location}-{selectedGood.shelf_number}</Text>
              </div>
            </div>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              style={{ marginTop: 16 }}
              onClick={() => message.success('二维码下载成功')}
            >
              下载二维码
            </Button>
          </div>
        )}
      </Modal>

      {/* 入库检验模态框 */}
      <Modal
        title="成品入库检验"
        open={inspectionModalVisible}
        onCancel={() => setInspectionModalVisible(false)}
        width={600}
        footer={null}
      >
        <Form
          form={inspectionForm}
          layout="vertical"
          onFinish={handleInspectionSubmit}
        >
          <Form.Item label="产品编码" name="product_code">
            <Input disabled />
          </Form.Item>

          <Form.Item label="批次号" name="batch_number">
            <Input disabled />
          </Form.Item>

          <Form.Item label="数量" name="quantity">
            <InputNumber disabled style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="检验项目"
            name="inspection_items"
            rules={[{ required: true, message: '请选择检验项目' }]}
          >
            <Select mode="multiple" placeholder="选择检验项目">
              <Option value="外观检查">外观检查</Option>
              <Option value="尺寸测量">尺寸测量</Option>
              <Option value="功能测试">功能测试</Option>
              <Option value="性能测试">性能测试</Option>
              <Option value="包装检查">包装检查</Option>
              <Option value="标签检查">标签检查</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="检验结果"
            name="inspection_result"
            rules={[{ required: true, message: '请输入检验结果' }]}
          >
            <Select placeholder="选择检验结果">
              <Option value="qualified">合格</Option>
              <Option value="rejected">不合格</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="检验详情"
            name="inspection_details"
            rules={[{ required: true, message: '请输入检验详情' }]}
          >
            <TextArea rows={4} placeholder="详细描述检验情况" />
          </Form.Item>

          <Form.Item
            label="分配库位"
            name="warehouse_location"
            rules={[{ required: true, message: '请选择库位' }]}
          >
            <Select placeholder="选择仓库区域">
              <Option value="A区">A区</Option>
              <Option value="B区">B区</Option>
              <Option value="C区">C区</Option>
              <Option value="D区">D区</Option>
              <Option value="E区">E区</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="货架号"
            name="shelf_number"
            rules={[{ required: true, message: '请输入货架号' }]}
          >
            <Input placeholder="如: A-01-01" />
          </Form.Item>

          <Form.Item
            label="检验员"
            name="inspector"
            rules={[{ required: true, message: '请输入检验员姓名' }]}
          >
            <Input placeholder="输入检验员姓名" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              确认入库
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FinishedGoodsWarehouse;