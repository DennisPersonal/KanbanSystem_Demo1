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
  Progress,
  Badge,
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
  AppstoreOutlined,
  WarningOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchMaterials,
  deleteMaterial,
  selectMaterials,
  selectMaterialPagination,
  selectMaterialLoading,
  selectMaterialDeleting,
  selectMaterialStats,
} from '../../store/slices/materialSlice';
import type { Material } from '../../types';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const MaterialList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 从Redux获取数据
  const materials = useSelector(selectMaterials);
  const pagination = useSelector(selectMaterialPagination);
  const loading = useSelector(selectMaterialLoading);
  const deleting = useSelector(selectMaterialDeleting);
  const materialStats = useSelector(selectMaterialStats);
  
  // 本地状态
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 初始化加载数据
  useEffect(() => {
    loadMaterials();
  }, [currentPage, pageSize, statusFilter]);

  // 加载物料数据
  const loadMaterials = () => {
    const params = {
      page: currentPage,
      pageSize,
      search: searchText || undefined,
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

  // 处理状态过滤
  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 处理删除
  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteMaterial(id)).unwrap();
      message.success('删除成功');
      // 如果删除的是当前页的最后一条数据，且不是第一页，则跳转到上一页
      if (materials.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        loadMaterials();
      }
    } catch (error: any) {
      message.error(error || '删除失败');
    }
  };

  // 批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的物料');
      return;
    }
    
    // 这里可以实现批量删除功能
    message.info(`批量删除 ${selectedRowKeys.length} 个物料`);
    setSelectedRowKeys([]);
  };

  // 导出数据
  const handleExport = () => {
    message.success('导出功能开发中...');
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
        const percentage = Math.round((record.stock_quantity / record.max_stock) * 100);
        let status: 'normal' | 'warning' | 'danger' = 'normal';
        let color = '#52c41a';
        
        if (record.stock_quantity < record.min_stock) {
          status = 'danger';
          color = '#f5222d';
        } else if (record.stock_quantity < record.safety_stock) {
          status = 'warning';
          color = '#faad14';
        }
        
        return (
          <div>
            <Progress
              percent={percentage}
              size="small"
              status={status}
              strokeColor={color}
              style={{ width: 80 }}
            />
            <Text style={{ fontSize: '12px', color }}>
              {record.stock_status || '充足'}
            </Text>
          </div>
        );
      },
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
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      render: (text) => new Date(text).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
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
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => navigate(`/materials/${record.id}/edit`)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Popconfirm
              title="确定要删除这个物料吗？"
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

  return (
    <div>
      {/* 标题和统计信息 */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="物料总数"
                value={materialStats.total}
                prefix={<AppstoreOutlined />}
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
                title="缺货物料"
                value={materialStats.outOfStock}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* 操作栏 */}
      <Card
        title={
          <Space>
            <AppstoreOutlined />
            <span>物料管理</span>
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
          <Col xs={24} md={8}>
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
          <Col xs={24} md={12} style={{ textAlign: 'right' }}>
            <Space>
              <Text type="secondary">
                共 {pagination.total} 条记录
              </Text>
              {selectedRowKeys.length > 0 && (
                <>
                  <Text type="secondary">
                    已选择 {selectedRowKeys.length} 项
                  </Text>
                  <Popconfirm
                    title="确定要删除选中的物料吗？"
                    description="删除后无法恢复"
                    onConfirm={handleBatchDelete}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button danger icon={<DeleteOutlined />}>
                      批量删除
                    </Button>
                  </Popconfirm>
                </>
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

      {/* 分类统计 */}
      {materialStats.categories.length > 0 && (
        <Card title="物料分类统计" style={{ marginTop: 16 }}>
          <Row gutter={[16, 16]}>
            {materialStats.categories.map((category, index) => (
              <Col xs={24} sm={12} md={6} key={index}>
                <Card size="small">
                  <Statistic
                    title={category.category}
                    value={category.count}
                    suffix="种"
                  />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    库存: {category.quantity} 件
                  </Text>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}
    </div>
  );
};

export default MaterialList;