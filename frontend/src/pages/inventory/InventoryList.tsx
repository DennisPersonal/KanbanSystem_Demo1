import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Input,
  Select,
  Tag,
  Tooltip,
  Popconfirm,
  message,
  Typography,
  Row,
  Col,
  Statistic,
  DatePicker,
  Badge,
  Progress,
  Modal,
  Form,
  InputNumber,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  DownloadOutlined,
  FilterOutlined,
  ReloadOutlined,
  InboxOutlined,
  ExportOutlined,
  ImportOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  HistoryOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchMaterials,
  selectMaterials,
  selectMaterialPagination,
  selectMaterialLoading,
  selectMaterialStats,
} from '../../store/slices/materialSlice';
import type { Material } from '../../types';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

const InventoryList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 从Redux获取数据
  const materials = useSelector(selectMaterials);
  const pagination = useSelector(selectMaterialPagination);
  const loading = useSelector(selectMaterialLoading);
  const materialStats = useSelector(selectMaterialStats);
  
  // 本地状态
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [countModalVisible, setCountModalVisible] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [transferForm] = Form.useForm();
  const [countForm] = Form.useForm();

  // 初始化加载数据
  useEffect(() => {
    loadMaterials();
  }, [currentPage, pageSize, categoryFilter, statusFilter]);

  // 加载物料数据
  const loadMaterials = () => {
    const params = {
      page: currentPage,
      pageSize,
      search: searchText || undefined,
      category: categoryFilter !== 'all' ? categoryFilter : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
    };
    dispatch(fetchMaterials(params));
  };

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
    loadMaterials();
  };

  // 处理分类过滤
  const handleCategoryFilter = (value: string) => {
    setCategoryFilter(value);
    setCurrentPage(1);
  };

  // 处理状态过滤
  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 处理库存调拨
  const handleTransfer = (material: Material) => {
    setSelectedMaterial(material);
    transferForm.setFieldsValue({
      from_location: material.location || '未指定',
      to_location: '',
      quantity: 1,
      reason: '',
    });
    setTransferModalVisible(true);
  };

  // 处理库存盘点
  const handleCount = (material: Material) => {
    setSelectedMaterial(material);
    countForm.setFieldsValue({
      actual_quantity: material.stock_quantity,
      difference: 0,
      reason: '',
    });
    setCountModalVisible(true);
  };

  // 提交调拨
  const handleTransferSubmit = async (values: any) => {
    try {
      // 这里调用调拨API
      message.success('调拨申请已提交');
      setTransferModalVisible(false);
      transferForm.resetFields();
      loadMaterials();
    } catch (error) {
      message.error('调拨失败');
    }
  };

  // 提交盘点
  const handleCountSubmit = async (values: any) => {
    try {
      // 这里调用盘点API
      message.success('盘点结果已提交');
      setCountModalVisible(false);
      countForm.resetFields();
      loadMaterials();
    } catch (error) {
      message.error('盘点失败');
    }
  };

  // 导出数据
  const handleExport = () => {
    message.success('导出功能开发中...');
  };

  // 导入数据
  const handleImport = () => {
    message.success('导入功能开发中...');
  };

  // 获取库存状态
  const getStockStatus = (material: Material) => {
    if (material.stock_quantity === 0) {
      return { status: 'danger', text: '缺货', color: '#f5222d' };
    } else if (material.stock_quantity < material.min_stock) {
      return { status: 'warning', text: '不足', color: '#faad14' };
    } else if (material.stock_quantity < material.safety_stock) {
      return { status: 'normal', text: '正常', color: '#52c41a' };
    } else {
      return { status: 'success', text: '充足', color: '#1890ff' };
    }
  };

  // 表格列定义
  const columns: ColumnsType<Material> = [
    {
      title: '物料编码',
      dataIndex: 'material_code',
      key: 'material_code',
      width: 120,
      fixed: 'left',
      sorter: (a, b) => a.material_code.localeCompare(b.material_code),
    },
    {
      title: '物料名称',
      dataIndex: 'material_name',
      key: 'material_name',
      width: 150,
      render: (text, record) => (
        <Space>
          <Text strong>{text}</Text>
          {record.stock_quantity < record.min_stock && (
            <Badge dot color="red" />
          )}
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (text) => text || '未分类',
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
    },
    {
      title: '库存数量',
      dataIndex: 'stock_quantity',
      key: 'stock_quantity',
      width: 120,
      sorter: (a, b) => a.stock_quantity - b.stock_quantity,
      render: (text, record) => (
        <div>
          <div>{text} {record.unit}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            安全库存: {record.safety_stock} {record.unit}
          </div>
        </div>
      ),
    },
    {
      title: '库存状态',
      key: 'stock_status',
      width: 120,
      render: (_, record) => {
        const status = getStockStatus(record);
        const percentage = Math.round((record.stock_quantity / record.max_stock) * 100);
        
        return (
          <div>
            <Progress
              percent={percentage}
              size="small"
              status={status.status as any}
              strokeColor={status.color}
              style={{ width: 80 }}
            />
            <Text style={{ fontSize: '12px', color: status.color }}>
              {status.text}
            </Text>
          </div>
        );
      },
    },
    {
      title: '存放位置',
      dataIndex: 'location',
      key: 'location',
      width: 120,
      render: (text) => text || '未指定',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          ACTIVE: { color: '#52c41a', text: '正常' },
          INACTIVE: { color: '#faad14', text: '停用' },
          DISCONTINUED: { color: '#f5222d', text: '废弃' },
        };
        const config = statusMap[status] || { color: '#d9d9d9', text: '未知' };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/materials/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="库存调拨">
            <Button
              type="text"
              icon={<ExportOutlined />}
              onClick={() => handleTransfer(record)}
            />
          </Tooltip>
          <Tooltip title="库存盘点">
            <Button
              type="text"
              icon={<HistoryOutlined />}
              onClick={() => handleCount(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => navigate(`/materials/${record.id}/edit`)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 表格选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  // 处理分页变化
  const handleTableChange = (pagination: any) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  // 分类选项（从数据中提取）
  const categoryOptions = Array.from(
    new Set(materials.map(m => m.category).filter(Boolean))
  ).map(category => ({ value: category, label: category }));

  return (
    <div>
      {/* 标题和统计信息 */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="物料种类"
                value={materialStats.total}
                prefix={<InboxOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="库存总量"
                value={materialStats.totalQuantity}
                suffix="件"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="低库存物料"
                value={materialStats.lowStock}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="库存价值"
                value={materialStats.totalValue || 0}
                prefix="¥"
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* 操作栏 */}
      <Card
        title={
          <Space>
            <InboxOutlined />
            <span>库存管理</span>
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadMaterials}
              loading={loading}
            >
              刷新
            </Button>
            <Button
              icon={<ImportOutlined />}
              onClick={handleImport}
            >
              导入
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/materials/add')}
            >
              新增物料
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={6}>
            <Search
              placeholder="搜索物料编码、名称..."
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={handleSearch}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} md={4}>
            <Select
              placeholder="分类筛选"
              style={{ width: '100%' }}
              value={categoryFilter}
              onChange={handleCategoryFilter}
              suffixIcon={<FilterOutlined />}
              allowClear
            >
              <Option value="all">全部分类</Option>
              {categoryOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={4}>
            <Select
              placeholder="状态筛选"
              style={{ width: '100%' }}
              value={statusFilter}
              onChange={handleStatusFilter}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="all">全部状态</Option>
              <Option value="ACTIVE">正常</Option>
              <Option value="INACTIVE">停用</Option>
              <Option value="DISCONTINUED">废弃</Option>
            </Select>
          </Col>
          <Col xs={24} md={6}>
            <Select
              placeholder="库存状态"
              style={{ width: '100%' }}
              suffixIcon={<FilterOutlined />}
              allowClear
            >
              <Option value="out_of_stock">缺货</Option>
              <Option value="low_stock">库存不足</Option>
              <Option value="normal">库存正常</Option>
              <Option value="sufficient">库存充足</Option>
            </Select>
          </Col>
          <Col xs={24} md={4} style={{ textAlign: 'right' }}>
            <Space>
              <Text type="secondary">
                共 {pagination.total} 条记录
              </Text>
              {selectedRowKeys.length > 0 && (
                <Text type="secondary">
                  已选择 {selectedRowKeys.length} 项
                </Text>
              )}
            </Space>
          </Col>
        </Row>

        {/* 数据表格 */}
        <Table<Material>
          columns={columns}
          dataSource={materials}
          rowKey="id"
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            current: currentPage,
            pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1300 }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 库存调拨模态框 */}
      <Modal
        title="库存调拨"
        open={transferModalVisible}
        onCancel={() => setTransferModalVisible(false)}
        onOk={() => transferForm.submit()}
        width={600}
      >
        <Form
          form={transferForm}
          layout="vertical"
          onFinish={handleTransferSubmit}
        >
          <Form.Item label="物料信息">
            <Input
              value={selectedMaterial ? `${selectedMaterial.material_code} - ${selectedMaterial.material_name}` : ''}
              disabled
            />
          </Form.Item>
          <Form.Item label="当前库存">
            <InputNumber
              value={selectedMaterial?.stock_quantity}
              disabled
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item label="调出位置" name="from_location">
            <Input disabled />
          </Form.Item>
          <Form.Item
            label="调入位置"
            name="to_location"
            rules={[{ required: true, message: '请输入调入位置' }]}
          >
            <Input placeholder="请输入调入位置" />
          </Form.Item>
          <Form.Item
            label="调拨数量"
            name="quantity"
            rules={[
              { required: true, message: '请输入调拨数量' },
              { type: 'number', min: 1, message: '调拨数量必须大于0' },
            ]}
          >
            <InputNumber
              placeholder="请输入调拨数量"
              style={{ width: '100%' }}
              min={1}
              max={selectedMaterial?.stock_quantity}
            />
          </Form.Item>
          <Form.Item label="调拨原因" name="reason">
            <Input.TextArea placeholder="请输入调拨原因" rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 库存盘点模态框 */}
      <Modal
        title="库存盘点"
        open={countModalVisible}
        onCancel={() => setCountModalVisible(false)}
        onOk={() => countForm.submit()}
        width={600}
      >
        <Form
          form={countForm}
          layout="vertical"
          onFinish={handleCountSubmit}
        >
          <Form.Item label="物料信息">
            <Input
              value={selectedMaterial ? `${selectedMaterial.material_code} - ${selectedMaterial.material_name}` : ''}
              disabled
            />
          </Form.Item>
          <Form.Item label="系统库存">
            <InputNumber
              value={selectedMaterial?.stock_quantity}
              disabled
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label="实际库存"
            name="actual_quantity"
            rules={[
              { required: true, message: '请输入实际库存' },
              { type: 'number', min: 0, message: '实际库存不能为负数' },
            ]}
          >
            <InputNumber
              placeholder="请输入实际盘点数量"
              style={{ width: '100%' }}
              min={0}
            />
          </Form.Item>
          <Form.Item label="差异数量" name="difference">
            <InputNumber disabled style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="盘点原因" name="reason">
            <Input.TextArea placeholder="请输入盘点原因" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryList;