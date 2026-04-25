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
  Rate,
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
  SafetyCertificateOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  FileTextOutlined,
  UserOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import type { QualityInspection } from '../../types';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// 模拟数据
const mockInspections: QualityInspection[] = [
  {
    id: 1,
    inspection_number: 'QI20240422001',
    order_number: 'PO2024042201',
    product_name: '智能手表',
    product_model: 'SW-2024',
    inspector: '王五',
    inspection_date: '2026-04-22',
    status: 'PASSED',
    result: '合格',
    defect_count: 0,
    total_checked: 100,
    passed_quantity: 100,
    failed_quantity: 0,
    pass_rate: 100,
    remarks: '所有项目检查通过',
    created_at: '2026-04-22 10:00:00',
    updated_at: '2026-04-22 10:30:00',
  },
  {
    id: 2,
    inspection_number: 'QI20240422002',
    order_number: 'PO2024042202',
    product_name: '无线耳机',
    product_model: 'WE-2024',
    inspector: '赵六',
    inspection_date: '2026-04-22',
    status: 'FAILED',
    result: '不合格',
    defect_count: 3,
    total_checked: 200,
    passed_quantity: 197,
    failed_quantity: 3,
    pass_rate: 98.5,
    remarks: '发现3个产品存在外观缺陷',
    created_at: '2026-04-22 11:00:00',
    updated_at: '2026-04-22 11:30:00',
  },
  {
    id: 3,
    inspection_number: 'QI20240422003',
    order_number: 'PO2024042203',
    product_name: '智能音箱',
    product_model: 'SS-2024',
    inspector: '张三',
    inspection_date: '2026-04-21',
    status: 'PASSED',
    result: '合格',
    defect_count: 0,
    total_checked: 150,
    passed_quantity: 150,
    failed_quantity: 0,
    pass_rate: 100,
    remarks: '功能测试全部通过',
    created_at: '2026-04-21 14:00:00',
    updated_at: '2026-04-21 14:30:00',
  },
  {
    id: 4,
    inspection_number: 'QI20240422004',
    order_number: 'PO2024042204',
    product_name: '平板电脑',
    product_model: 'TAB-2024',
    inspector: '李四',
    inspection_date: '2026-04-21',
    status: 'PENDING',
    result: '待检',
    defect_count: 0,
    total_checked: 0,
    passed_quantity: 0,
    failed_quantity: 0,
    pass_rate: 0,
    remarks: '等待检验',
    created_at: '2026-04-21 09:00:00',
    updated_at: '2026-04-21 09:00:00',
  },
  {
    id: 5,
    inspection_number: 'QI20240422005',
    order_number: 'PO2024042205',
    product_name: '笔记本电脑',
    product_model: 'NB-2024',
    inspector: '王五',
    inspection_date: '2026-04-20',
    status: 'IN_PROGRESS',
    result: '检验中',
    defect_count: 1,
    total_checked: 80,
    passed_quantity: 79,
    failed_quantity: 1,
    pass_rate: 98.75,
    remarks: '发现1个产品屏幕有亮点',
    created_at: '2026-04-20 15:00:00',
    updated_at: '2026-04-20 16:00:00',
  },
];

const QualityInspectionList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 本地状态
  const [inspections, setInspections] = useState<QualityInspection[]>(mockInspections);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [inspectorFilter, setInspectorFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<any>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inspectionModalVisible, setInspectionModalVisible] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<QualityInspection | null>(null);
  const [inspectionForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // 计算统计信息
  const stats = {
    total: inspections.length,
    passed: inspections.filter(i => i.status === 'PASSED').length,
    failed: inspections.filter(i => i.status === 'FAILED').length,
    pending: inspections.filter(i => i.status === 'PENDING').length,
    inProgress: inspections.filter(i => i.status === 'IN_PROGRESS').length,
    totalChecked: inspections.reduce((sum, i) => sum + i.total_checked, 0),
    totalPassed: inspections.reduce((sum, i) => sum + i.passed_quantity, 0),
    totalFailed: inspections.reduce((sum, i) => sum + i.failed_quantity, 0),
    avgPassRate: inspections.length > 0 
      ? inspections.reduce((sum, i) => sum + i.pass_rate, 0) / inspections.length 
      : 0,
  };

  // 初始化加载数据
  useEffect(() => {
    loadInspections();
  }, [currentPage, pageSize, statusFilter, inspectorFilter]);

  // 加载检验数据
  const loadInspections = () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      let filtered = [...mockInspections];
      
      if (searchText) {
        filtered = filtered.filter(i => 
          i.inspection_number.includes(searchText) ||
          i.order_number.includes(searchText) ||
          i.product_name.includes(searchText) ||
          i.inspector?.includes(searchText)
        );
      }
      
      if (statusFilter !== 'all') {
        filtered = filtered.filter(i => i.status === statusFilter);
      }
      
      if (inspectorFilter !== 'all') {
        filtered = filtered.filter(i => i.inspector === inspectorFilter);
      }
      
      if (dateRange && dateRange[0] && dateRange[1]) {
        const start = dateRange[0].format('YYYY-MM-DD');
        const end = dateRange[1].format('YYYY-MM-DD');
        filtered = filtered.filter(i => 
          i.inspection_date >= start && i.inspection_date <= end
        );
      }
      
      setInspections(filtered);
      setLoading(false);
    }, 500);
  };

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
    loadInspections();
  };

  // 处理状态过滤
  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 处理检验员过滤
  const handleInspectorFilter = (value: string) => {
    setInspectorFilter(value);
    setCurrentPage(1);
  };

  // 处理日期范围变化
  const handleDateRangeChange = (dates: any) => {
    setDateRange(dates);
    setCurrentPage(1);
    if (dates) {
      loadInspections();
    }
  };

  // 处理删除
  const handleDelete = async (id: number) => {
    try {
      // 模拟删除
      setInspections(inspections.filter(i => i.id !== id));
      message.success('删除成功');
    } catch (error: any) {
      message.error(error || '删除失败');
    }
  };

  // 处理检验
  const handleInspect = (inspection: QualityInspection) => {
    setSelectedInspection(inspection);
    inspectionForm.setFieldsValue({
      ...inspection,
      inspection_items: [
        { item: '外观检查', standard: '无划痕、无变形', result: '合格', score: 5 },
        { item: '尺寸精度', standard: '±0.1mm', result: '合格', score: 5 },
        { item: '功能测试', standard: '所有功能正常', result: '合格', score: 5 },
        { item: '包装检查', standard: '包装完整、标签正确', result: '合格', score: 5 },
      ],
    });
    setInspectionModalVisible(true);
  };

  // 提交检验结果
  const handleInspectionSubmit = async (values: any) => {
    try {
      // 模拟提交
      message.success('检验结果已提交');
      setInspectionModalVisible(false);
      inspectionForm.resetFields();
      loadInspections();
    } catch (error) {
      message.error('提交失败');
    }
  };

  // 导出数据
  const handleExport = () => {
    message.success('导出功能开发中...');
  };

  // 状态选项
  const statusOptions = [
    { value: 'PENDING', label: '待检', color: 'blue', icon: <FileTextOutlined /> },
    { value: 'IN_PROGRESS', label: '检验中', color: 'orange', icon: <SafetyCertificateOutlined /> },
    { value: 'PASSED', label: '合格', color: 'green', icon: <CheckCircleOutlined /> },
    { value: 'FAILED', label: '不合格', color: 'red', icon: <CloseCircleOutlined /> },
  ];

  // 检验员选项
  const inspectorOptions = Array.from(
    new Set(mockInspections.map(i => i.inspector).filter(Boolean))
  ).map(inspector => ({ value: inspector, label: inspector }));

  // 表格列定义
  const columns: ColumnsType<QualityInspection> = [
    {
      title: '检验编号',
      dataIndex: 'inspection_number',
      key: 'inspection_number',
      width: 140,
      fixed: 'left',
      sorter: (a, b) => a.inspection_number.localeCompare(b.inspection_number),
    },
    {
      title: '订单编号',
      dataIndex: 'order_number',
      key: 'order_number',
      width: 140,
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
            型号: {record.product_model}
          </Text>
        </Space>
      ),
    },
    {
      title: '检验员',
      dataIndex: 'inspector',
      key: 'inspector',
      width: 100,
      render: (text) => text || '--',
    },
    {
      title: '检验日期',
      dataIndex: 'inspection_date',
      key: 'inspection_date',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const config = statusOptions.find(opt => opt.value === status) || 
                      { label: '未知', color: 'default', icon: <WarningOutlined /> };
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: '检验结果',
      key: 'result',
      width: 120,
      render: (_, record) => (
        <div>
          <Text strong style={{ color: record.status === 'PASSED' ? '#52c41a' : 
                               record.status === 'FAILED' ? '#f5222d' : '#666' }}>
            {record.result}
          </Text>
          {record.defect_count > 0 && (
            <Badge count={record.defect_count} style={{ marginLeft: 8 }} />
          )}
        </div>
      ),
    },
    {
      title: '合格率',
      key: 'pass_rate',
      width: 150,
      render: (_, record) => (
        <div>
          <Progress
            percent={record.pass_rate}
            size="small"
            status={record.pass_rate >= 99 ? 'success' : 
                   record.pass_rate >= 95 ? 'normal' : 'exception'}
            strokeColor={record.pass_rate >= 99 ? '#52c41a' : 
                        record.pass_rate >= 95 ? '#faad14' : '#f5222d'}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.passed_quantity}/{record.total_checked} 件
          </Text>
        </div>
      ),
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
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/quality/inspections/${record.id}`)}
            />
          </Tooltip>
          {record.status === 'PENDING' || record.status === 'IN_PROGRESS' ? (
            <Tooltip title="开始检验">
              <Button
                type="primary"
                icon={<SafetyCertificateOutlined />}
                onClick={() => handleInspect(record)}
              >
                检验
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title="编辑">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => navigate(`/quality/inspections/${record.id}/edit`)}
              />
            </Tooltip>
          )}
          <Tooltip title="删除">
            <Popconfirm
              title="确定要删除这个检验记录吗？"
              description="删除后无法恢复"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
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
                title="总检验数"
                value={stats.total}
                prefix={<SafetyCertificateOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="合格数"
                value={stats.passed}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="不合格数"
                value={stats.failed}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="平均合格率"
                value={stats.avgPassRate}
                suffix="%"
                precision={2}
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
            <SafetyCertificateOutlined />
            <span>质量检验管理</span>
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadInspections}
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
              onClick={() => navigate('/quality/inspections/add')}
            >
              新建检验
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={6}>
            <Search
              placeholder="搜索检验编号、订单号..."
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
              placeholder="检验员筛选"
              style={{ width: '100%' }}
              value={inspectorFilter}
              onChange={handleInspectorFilter}
              suffixIcon={<FilterOutlined />}
              allowClear
            >
              <Option value="all">全部检验员</Option>
              {inspectorOptions.map(opt => (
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
                共 {inspections.length} 条记录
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
        <Table<QualityInspection>
          columns={columns}
          dataSource={inspections}
          rowKey="id"
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            current: currentPage,
            pageSize,
            total: inspections.length,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1500 }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 检验模态框 */}
      <Modal
        title="质量检验"
        open={inspectionModalVisible}
        onCancel={() => setInspectionModalVisible(false)}
        onOk={() => inspectionForm.submit()}
        width={800}
      >
        <Form
          form={inspectionForm}
          layout="vertical"
          onFinish={handleInspectionSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="检验编号">
                <Input value={selectedInspection?.inspection_number} disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="产品名称">
                <Input value={selectedInspection?.product_name} disabled />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="检验项目" name="inspection_items">
            <Table
              columns={[
                { title: '检验项目', dataIndex: 'item', key: 'item', width: 120 },
                { title: '检验标准', dataIndex: 'standard', key: 'standard', width: 200 },
                { 
                  title: '检验结果', 
                  dataIndex: 'result', 
                  key: 'result', 
                  width: 100,
                  render: (value, record, index) => (
                    <Select
                      defaultValue={value}
                      style={{ width: '100%' }}
                      options={[
                        { value: '合格', label: '合格' },
                        { value: '不合格', label: '不合格' },
                      ]}
                    />
                  ),
                },
                { 
                  title: '评分', 
                  dataIndex: 'score', 
                  key: 'score', 
                  width: 100,
                  render: (value, record, index) => (
                    <Rate defaultValue={value} count={5} />
                  ),
                },
              ]}
              dataSource={inspectionForm.getFieldValue('inspection_items') || []}
              pagination={false}
              size="small"
            />
          </Form.Item>

          <Form.Item label="检验数量" name="total_checked">
            <InputNumber
              style={{ width: '100%' }}
              min={1}
              max={1000}
            />
          </Form.Item>

          <Form.Item label="不合格数量" name="defect_count">
            <InputNumber
              style={{ width: '100%' }}
              min={0}
            />
          </Form.Item>

          <Form.Item label="检验结论" name="result">
            <Select
              options={[
                { value: '合格', label: '合格' },
                { value: '不合格', label: '不合格' },
                { value: '有条件合格', label: '有条件合格' },
              ]}
            />
          </Form.Item>

          <Form.Item label="备注" name="remarks">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QualityInspectionList;