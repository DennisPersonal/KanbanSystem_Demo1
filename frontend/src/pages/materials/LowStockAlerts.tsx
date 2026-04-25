import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Tag,
  Progress,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Badge,
  Alert,
  Select,
} from 'antd';
import {
  WarningOutlined,
  SearchOutlined,
  ReloadOutlined,
  BellOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ArrowUpOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Option } = Select;

interface LowStockMaterial {
  id: number;
  material_code: string;
  material_name: string;
  category: string;
  unit: string;
  stock_quantity: number;
  safety_stock: number;
  min_stock: number;
  max_stock: number;
  status: 'normal' | 'warning' | 'danger' | 'out_of_stock';
  supplier: string;
  last_replenish: string;
  location: string;
  daily_consumption: number;
  estimated_days: number;
  lead_time_days: number;
}

const LowStockAlerts: React.FC = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<LowStockMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [searchText, setSearchText] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      // TODO: 对接后端API
      const mockData: LowStockMaterial[] = [
        { id: 1, material_code: 'ELEC-001', material_name: '贴片电阻 10KΩ', category: '电子元器件', unit: '个', stock_quantity: 500, safety_stock: 2000, min_stock: 1000, max_stock: 10000, status: 'danger', supplier: '深圳华强电子', last_replenish: '2026-04-10', location: 'A-01-01', daily_consumption: 150, estimated_days: 3, lead_time_days: 5 },
        { id: 2, material_code: 'ELEC-005', material_name: 'IC芯片 STM32F103', category: '电子元器件', unit: '个', stock_quantity: 0, safety_stock: 500, min_stock: 200, max_stock: 5000, status: 'out_of_stock', supplier: '深圳华强电子', last_replenish: '2026-04-01', location: 'A-02-05', daily_consumption: 30, estimated_days: 0, lead_time_days: 10 },
        { id: 3, material_code: 'MTL-012', material_name: '不锈钢螺丝 M6×20', category: '五金件', unit: '个', stock_quantity: 800, safety_stock: 3000, min_stock: 1500, max_stock: 20000, status: 'warning', supplier: '东莞五金制品', last_replenish: '2026-04-05', location: 'B-03-08', daily_consumption: 200, estimated_days: 4, lead_time_days: 3 },
        { id: 4, material_code: 'PLS-008', material_name: '密封圈 O型 φ30', category: '塑胶件', unit: '个', stock_quantity: 1200, safety_stock: 5000, min_stock: 3000, max_stock: 30000, status: 'warning', supplier: '浙江塑胶科技', last_replenish: '2026-04-08', location: 'C-01-12', daily_consumption: 350, estimated_days: 3, lead_time_days: 7 },
        { id: 5, material_code: 'ELEC-023', material_name: '电容 100μF 16V', category: '电子元器件', unit: '个', stock_quantity: 300, safety_stock: 5000, min_stock: 2000, max_stock: 50000, status: 'danger', supplier: '上海电子元件', last_replenish: '2026-04-12', location: 'A-01-15', daily_consumption: 500, estimated_days: 0.6, lead_time_days: 7 },
        { id: 6, material_code: 'CBL-003', material_name: '排线 2.54mm 10P', category: '线缆线束', unit: '条', stock_quantity: 1500, safety_stock: 2000, min_stock: 1000, max_stock: 10000, status: 'warning', supplier: '深圳线缆工厂', last_replenish: '2026-04-15', location: 'D-01-03', daily_consumption: 200, estimated_days: 7.5, lead_time_days: 4 },
        { id: 7, material_code: 'PKG-001', material_name: '纸箱 600×400×300', category: '包装材料', unit: '个', stock_quantity: 200, safety_stock: 1000, min_stock: 500, max_stock: 5000, status: 'danger', supplier: '本地纸箱厂', last_replenish: '2026-04-18', location: 'E-01-01', daily_consumption: 80, estimated_days: 2.5, lead_time_days: 2 },
        { id: 8, material_code: 'STD-005', material_name: '轴承 6205ZZ', category: '标准件', unit: '个', stock_quantity: 50, safety_stock: 300, min_stock: 150, max_stock: 2000, status: 'danger', supplier: '哈尔滨轴承', last_replenish: '2026-03-20', location: 'F-02-06', daily_consumption: 12, estimated_days: 4, lead_time_days: 10 },
      ];

      let filtered = mockData;
      if (filterLevel !== 'all') {
        filtered = mockData.filter(m => m.status === filterLevel);
      }
      if (searchText) {
        filtered = filtered.filter(m =>
          m.material_name.includes(searchText) ||
          m.material_code.includes(searchText) ||
          m.supplier.includes(searchText)
        );
      }
      setMaterials(filtered);
    } catch (error) {
      message.error('获取预警数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterLevel, searchText]);

  const getStatusTag = (status: string) => {
    const map: Record<string, { color: string; text: string }> = {
      normal: { color: 'success', text: '正常' },
      warning: { color: 'warning', text: '偏低' },
      danger: { color: 'error', text: '严重短缺' },
      out_of_stock: { color: '#f50', text: '已缺货' },
    };
    const config = map[status] || { color: 'default', text: '未知' };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const outOfStockCount = materials.filter(m => m.status === 'out_of_stock').length;
  const dangerCount = materials.filter(m => m.status === 'danger').length;
  const warningCount = materials.filter(m => m.status === 'warning').length;

  const columns: ColumnsType<LowStockMaterial> = [
    {
      title: '物料编码',
      dataIndex: 'material_code',
      key: 'material_code',
      width: 110,
    },
    {
      title: '物料名称',
      dataIndex: 'material_name',
      key: 'material_name',
      width: 180,
      render: (text, record) => (
        <Space>
          <Text strong>{text}</Text>
          {record.status === 'out_of_stock' && <Badge count="急" style={{ backgroundColor: '#f50' }} />}
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '当前库存',
      dataIndex: 'stock_quantity',
      key: 'stock_quantity',
      width: 100,
      render: (qty, record) => (
        <Text
          strong
          style={{
            color: qty === 0 ? '#f50' : qty < record.min_stock ? '#f5222d' : qty < record.safety_stock ? '#faad14' : '#52c41a',
            fontSize: 16,
          }}
        >
          {qty} {record.unit}
        </Text>
      ),
    },
    {
      title: '安全库存',
      dataIndex: 'safety_stock',
      key: 'safety_stock',
      width: 100,
      render: (qty, record) => `${qty} ${record.unit}`,
    },
    {
      title: '库存水位',
      key: 'stock_level',
      width: 150,
      render: (_, record) => {
        const pct = Math.min(100, Math.round((record.stock_quantity / record.safety_stock) * 100));
        let color = '#52c41a';
        let status: 'normal' | 'active' | 'exception' = 'normal';
        if (record.status === 'out_of_stock') {
          color = '#f50'; status = 'exception';
        } else if (record.status === 'danger') {
          color = '#f5222d'; status = 'exception';
        } else if (record.status === 'warning') {
          color = '#faad14'; status = 'active';
        }
        return (
          <Tooltip title={`库存：${pct}% 安全库存：${record.safety_stock}${record.unit}`}>
            <Progress
              percent={pct}
              size="small"
              strokeColor={color}
              status={status}
              format={() => `${pct}%`}
            />
          </Tooltip>
        );
      },
    },
    {
      title: '预警级别',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => getStatusTag(status),
    },
    {
      title: '日消耗量',
      dataIndex: 'daily_consumption',
      key: 'daily_consumption',
      width: 100,
      render: (qty, record) => `${qty} ${record.unit}/天`,
    },
    {
      title: '预计可用',
      dataIndex: 'estimated_days',
      key: 'estimated_days',
      width: 100,
      render: (days, record) => {
        const color = days <= 0 ? '#f50' : days <= 2 ? '#f5222d' : days <= 5 ? '#faad14' : '#52c41a';
        return (
          <Text style={{ color, fontWeight: 'bold' }}>
            {days <= 0 ? '已耗尽' : `${days.toFixed(1)} 天`}
          </Text>
        );
      },
    },
    {
      title: '采购提前期',
      dataIndex: 'lead_time_days',
      key: 'lead_time_days',
      width: 100,
      render: (days, record) => {
        const isUrgent = record.estimated_days < days;
        return (
          <Space>
            <Text>{days} 天</Text>
            {isUrgent && <Tag color="error" style={{ marginLeft: 4 }}>紧急</Tag>}
          </Space>
        );
      },
    },
    {
      title: '供应商',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 140,
      ellipsis: true,
    },
    {
      title: '库位',
      dataIndex: 'location',
      key: 'location',
      width: 80,
    },
  ];

  return (
    <div>
      {/* 预警摘要 */}
      {outOfStockCount > 0 && (
        <Alert
          message={
            <Space>
              <ExclamationCircleOutlined style={{ fontSize: 18 }} />
              <Text strong style={{ fontSize: 15 }}>有 {outOfStockCount} 种物料已完全缺货！</Text>
              <Text>请立即安排紧急采购。</Text>
            </Space>
          }
          type="error"
          showIcon={false}
          closable
          style={{ marginBottom: 16, backgroundColor: '#fff2f0', border: '1px solid #ffccc7' }}
          action={
            <Button size="small" type="primary" danger icon={<ShoppingCartOutlined />}>
              查看采购建议
            </Button>
          }
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="缺货物料"
              value={outOfStockCount}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#f50' }}
              suffix="种"
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="严重短缺"
              value={dangerCount}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#f5222d' }}
              suffix="种"
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="库存偏低"
              value={warningCount}
              prefix={<BellOutlined />}
              valueStyle={{ color: '#faad14' }}
              suffix="种"
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="低库存占比"
              value={materials.length > 0 ? Math.round(((outOfStockCount + dangerCount + warningCount) / materials.length) * 100) : 0}
              suffix="%"
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <WarningOutlined style={{ color: '#faad14' }} />
            <span>低库存预警列表</span>
          </Space>
        }
        extra={
          <Space>
            <Select
              value={filterLevel}
              onChange={setFilterLevel}
              style={{ width: 130 }}
            >
              <Option value="all">全部预警</Option>
              <Option value="out_of_stock">已缺货</Option>
              <Option value="danger">严重短缺</Option>
              <Option value="warning">库存偏低</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
              刷新
            </Button>
            <Button
              type="primary"
              icon={<ShoppingCartOutlined />}
              onClick={() => message.success('生成采购建议中...')}
            >
              生成采购单
            </Button>
          </Space>
        }
      >
        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索物料名称、编码或供应商..."
            allowClear
            enterButton={<SearchOutlined />}
            style={{ width: 320 }}
            onSearch={setSearchText}
          />
        </div>

        <Table
          columns={columns}
          dataSource={materials}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            defaultPageSize: 15,
          }}
          scroll={{ x: 1600 }}
        />
      </Card>
    </div>
  );
};

export default LowStockAlerts;
