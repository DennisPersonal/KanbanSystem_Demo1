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
  Dropdown,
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
  ScheduleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  PauseCircleOutlined,
  ClockCircleOutlined,
  MoreOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchProductionOrders,
  deleteProductionOrder,
  updateProductionOrderStatus,
  selectProductionOrders,
  selectProductionPagination,
  selectProductionLoading,
  selectProductionDeleting,
  selectProductionStats,
} from '../../store/slices/productionSlice';
import type { ProductionOrder } from '../../types';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

const ProductionOrderList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 从Redux获取数据
  const orders = useSelector(selectProductionOrders);
  const pagination = useSelector(selectProductionPagination);
  const loading = useSelector(selectProductionLoading);
  const deleting = useSelector(selectProductionDeleting);
  const productionStats = useSelector(selectProductionStats);
  
  // 本地状态
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<any>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 初始化加载数据
  useEffect(() => {
    loadOrders();
  }, [currentPage, pageSize, statusFilter, priorityFilter]);

  // 加载订单数据
  const loadOrders = () => {
    const params: any = {
      page: currentPage,
      pageSize,
      search: searchText || undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      priority: priorityFilter !== 'all' ? priorityFilter : undefined,
    };
    
    if (dateRange && dateRange[0] && dateRange[1]) {
      params.start_date = dateRange[0].format('YYYY-MM-DD');
      params.end_date = dateRange[1].format('YYYY-MM-DD');
    }
    
    dispatch(fetchProductionOrders(params));
  };

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
    loadOrders();
  };

  // 处理状态过滤
  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 处理优先级过滤
  const handlePriorityFilter = (value: string) => {
    setPriorityFilter(value);
    setCurrentPage(1);
  };

  // 处理日期范围变化
  const handleDateRangeChange = (dates: any) => {
    setDateRange(dates);
    setCurrentPage(1);
    if (dates) {
      loadOrders();
    }
  };

  // 处理删除
  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteProductionOrder(id)).unwrap();
      message.success('删除成功');
      if (orders.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        loadOrders();
      }
    } catch (error: any) {
      message.error(error || '删除失败');
    }
  };

  // 处理状态更新
  const handleStatusUpdate = async (id: number, status: string) => {
    try {
      await dispatch(updateProductionOrderStatus({ id, status })).unwrap();
      message.success('状态更新成功');
      loadOrders();
    } catch (error: any) {
      message.error(error || '状态更新失败');
    }
  };

  // 导出数据
  const handleExport = () => {
    message.success('导出功能开发中...');
  };

  // 状态选项
  const statusOptions = [
    { value: 'PLANNED', label: '计划中', color: 'blue', icon: <ScheduleOutlined /> },
    { value: 'IN_PROGRESS', label: '进行中', color: 'orange', icon: <PlayCircleOutlined /> },
    { value: 'COMPLETED', label: '已完成', color: 'green', icon: <CheckCircleOutlined /> },
    { value: 'PAUSED', label: '已暂停', color: 'gray', icon: <PauseCircleOutlined /> },
    { value: 'CANCELLED', label: '已取消', color: 'red', icon: <CloseCircleOutlined /> },
  ];

  // 优先级选项
  const priorityOptions = [
    { value: 'HIGH', label: '高', color: 'red' },
    { value: 'MEDIUM', label: '中', color: 'orange' },
    { value: 'LOW', label: '低', color: 'green' },
  ];

  // 表格列定义
  const columns: ColumnsType<ProductionOrder> = [
    {
      title: '订单编号',
      dataIndex: 'order_number',
      key: 'order_number',
      width: 140,
      fixed: 'left',
      sorter: (a, b) => a.order_number.localeCompare(b.order_number),
    },
    {
      title: '产品名称',
      dataIndex: 'product_name',
      key: 'product_name',
      width: 150,
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            型号: {record.product_model || '--'}
          </Text>
        </Space>
      ),
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      sorter: (a, b) => a.quantity - b.quantity,
      render: (text) => `${text} 件`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const config = statusOptions.find(opt => opt.value === status) || 
                      { label: '未知', color: 'default', icon: <ClockCircleOutlined /> };
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority) => {
        const config = priorityOptions.find(opt => opt.value === priority) || 
                      { label: '未知', color: 'default' };
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: '进度',
      key: 'progress',
      width: 150,
      render: (_, record) => (
        <div>
          <Progress
            percent={record.progress || 0}
            size="small"
            status={record.status === 'COMPLETED' ? 'success' : 'active'}
            strokeColor={record.priority === 'HIGH' ? '#f5222d' : 
                        record.priority === 'MEDIUM' ? '#faad14' : '#52c41a'}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            完成: {record.completed_quantity || 0} / {record.quantity} 件
          </Text>
        </div>
      ),
    },
    {
      title: '计划时间',
      key: 'planned_time',
      width: 180,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: 12 }}>
            开始: {record.planned_start_date || '--'}
          </Text>
          <Text style={{ fontSize: 12 }}>
            结束: {record.planned_end_date || '--'}
          </Text>
        </Space>
      ),
    },
    {
      title: '负责人',
      dataIndex: 'assigned_to',
      key: 'assigned_to',
      width: 100,
      render: (text) => text || '未分配',
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      render: (text) => new Date(text).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right',
      render: (_, record) => {
        const moreMenuItems = [
          {
            key: 'start',
            label: '开始生产',
            icon: <PlayCircleOutlined />,
            disabled: record.status !== 'PLANNED',
            onClick: () => handleStatusUpdate(record.id, 'IN_PROGRESS'),
          },
          {
            key: 'pause',
            label: '暂停生产',
            icon: <PauseCircleOutlined />,
            disabled: record.status !== 'IN_PROGRESS',
            onClick: () => handleStatusUpdate(record.id, 'PAUSED'),
          },
          {
            key: 'complete',
            label: '标记完成',
            icon: <CheckCircleOutlined />,
            disabled: record.status !== 'IN_PROGRESS',
            onClick: () => handleStatusUpdate(record.id, 'COMPLETED'),
          },
          {
            key: 'cancel',
            label: '取消订单',
            icon: <CloseCircleOutlined />,
            disabled: !['PLANNED', 'IN_PROGRESS', 'PAUSED'].includes(record.status),
            onClick: () => handleStatusUpdate(record.id, 'CANCELLED'),
          },
        ];

        return (
          <Space size="small">
            <Tooltip title="查看详情">
              <Button
                type="text"
                icon={<EyeOutlined />}
                onClick={() => navigate(`/production/orders/${record.id}`)}
              />
            </Tooltip>
            <Tooltip title="编辑">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => navigate(`/production/orders/${record.id}/edit`)}
              />
            </Tooltip>
            <Tooltip title="更多操作">
              <Dropdown menu={{ items: moreMenuItems }} trigger={['click']}>
                <Button type="text" icon={<MoreOutlined />} />
              </Dropdown>
            </Tooltip>
            <Tooltip title="删除">
              <Popconfirm
                title="确定要删除这个生产订单吗？"
                description="删除后无法恢复"
                onConfirm={() => handleDelete(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  loading={deleting}
                />
              </Popconfirm>
            </Tooltip>
          </Space>
        );
      },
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

  return (
    <div>
      {/* 标题和统计信息 */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="总订单数"
                value={productionStats.total}
                prefix={<ScheduleOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="进行中"
                value={productionStats.inProgress}
                prefix={<PlayCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="已完成"
                value={productionStats.completed}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="完成率"
                value={productionStats.completionRate}
                suffix="%"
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
            <ScheduleOutlined />
            <span>生产订单管理</span>
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadOrders}
              loading={loading}
            >
              刷新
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
              onClick={() => navigate('/production/orders/add')}
            >
              新建订单
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={6}>
            <Search
              placeholder="搜索订单编号、产品..."
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={handleSearch}
              style={{ width: '100%' }}
            />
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
              {statusOptions.map(opt => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={4}>
            <Select
              placeholder="优先级筛选"
              style={{ width: '100%' }}
              value={priorityFilter}
              onChange={handlePriorityFilter}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="all">全部优先级</Option>
              {priorityOptions.map(opt => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={6}>
            <RangePicker
              style={{ width: '100%' }}
              placeholder={['开始日期', '结束日期']}
              onChange={handleDateRangeChange}
            />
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
        <Table<ProductionOrder>
          columns={columns}
          dataSource={orders}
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
          scroll={{ x: 1500 }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 状态统计 */}
      {productionStats.statusDistribution.length > 0 && (
        <Card title="订单状态分布" style={{ marginTop: 16 }}>
          <Row gutter={[16, 16]}>
            {productionStats.statusDistribution.map((item, index) => {
              const config = statusOptions.find(opt => opt.value === item.status) || 
                            { label: '未知', color: 'default' };
              return (
                <Col xs={24} sm={12} md={4} key={index}>
                  <Card size="small">
                    <Statistic
                      title={config.label}
                      value={item.count}
                      valueStyle={{ color: config.color }}
                    />
                    <Progress
                      percent={Math.round((item.count / productionStats.total) * 100)}
                      size="small"
                      strokeColor={config.color}
                      showInfo={false}
                    />
                  </Card>
                </Col>
              );
            })}
          </Row>
        </Card>
      )}
    </div>
  );
};

export default ProductionOrderList;