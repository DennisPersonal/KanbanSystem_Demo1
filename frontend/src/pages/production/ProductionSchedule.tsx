import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  DatePicker,
  Tag,
  Progress,
  Tooltip,
  Modal,
  Form,
  InputNumber,
  message,
  Row,
  Col,
  Statistic,
  Timeline,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  CalendarOutlined,
  LineChartOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { productionApi } from '../../api';
import type { ProductionOrder } from '../../types';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface ProductionScheduleItem {
  id: number;
  orderNumber: string;
  productName: string;
  quantity: number;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  productionLine: string;
  status: 'planned' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  progress: number;
  materialStatus: 'sufficient' | 'partial' | 'insufficient';
  equipmentStatus: 'available' | 'maintenance' | 'broken';
  operatorCount: number;
  estimatedDuration: number; // 小时
  actualDuration?: number;
}

const ProductionSchedule: React.FC = () => {
  const [schedules, setSchedules] = useState<ProductionScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [lineFilter, setLineFilter] = useState<string>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ProductionScheduleItem | null>(null);
  const [form] = Form.useForm();

  // 模拟数据 - 实际应该从API获取
  const mockSchedules: ProductionScheduleItem[] = [
    {
      id: 1,
      orderNumber: 'PO-20240423-001',
      productName: '智能控制器A型',
      quantity: 1000,
      plannedStart: '2024-04-23 08:00',
      plannedEnd: '2024-04-25 18:00',
      productionLine: '生产线A',
      status: 'in_progress',
      priority: 'high',
      progress: 65,
      materialStatus: 'sufficient',
      equipmentStatus: 'available',
      operatorCount: 8,
      estimatedDuration: 48,
      actualDuration: 32,
    },
    {
      id: 2,
      orderNumber: 'PO-20240423-002',
      productName: '传感器模块B型',
      quantity: 500,
      plannedStart: '2024-04-24 09:00',
      plannedEnd: '2024-04-26 17:00',
      productionLine: '生产线B',
      status: 'planned',
      priority: 'medium',
      progress: 0,
      materialStatus: 'partial',
      equipmentStatus: 'available',
      operatorCount: 6,
      estimatedDuration: 40,
    },
    {
      id: 3,
      orderNumber: 'PO-20240422-001',
      productName: '通信模块C型',
      quantity: 800,
      plannedStart: '2024-04-22 08:00',
      plannedEnd: '2024-04-24 16:00',
      actualStart: '2024-04-22 08:30',
      productionLine: '生产线C',
      status: 'in_progress',
      priority: 'urgent',
      progress: 85,
      materialStatus: 'insufficient',
      equipmentStatus: 'maintenance',
      operatorCount: 10,
      estimatedDuration: 40,
      actualDuration: 34,
    },
    {
      id: 4,
      orderNumber: 'PO-20240421-001',
      productName: '电源模块D型',
      quantity: 1200,
      plannedStart: '2024-04-21 08:00',
      plannedEnd: '2024-04-23 18:00',
      actualStart: '2024-04-21 08:15',
      actualEnd: '2024-04-23 16:30',
      productionLine: '生产线A',
      status: 'completed',
      priority: 'low',
      progress: 100,
      materialStatus: 'sufficient',
      equipmentStatus: 'available',
      operatorCount: 8,
      estimatedDuration: 48,
      actualDuration: 44,
    },
    {
      id: 5,
      orderNumber: 'PO-20240420-001',
      productName: '显示模块E型',
      quantity: 600,
      plannedStart: '2024-04-20 09:00',
      plannedEnd: '2024-04-22 17:00',
      actualStart: '2024-04-20 09:30',
      productionLine: '生产线B',
      status: 'delayed',
      priority: 'medium',
      progress: 45,
      materialStatus: 'partial',
      equipmentStatus: 'broken',
      operatorCount: 6,
      estimatedDuration: 40,
      actualDuration: 36,
    },
  ];

  // 获取排产计划
  const fetchSchedules = async () => {
    setLoading(true);
    try {
      // 实际应该调用API
      // const response = await productionApi.getProductionSchedules({...});
      // setSchedules(response.data);
      
      // 暂时使用模拟数据
      setTimeout(() => {
        setSchedules(mockSchedules);
        setLoading(false);
      }, 500);
    } catch (error) {
      message.error('获取排产计划失败');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  // 表格列定义
  const columns: ColumnsType<ProductionScheduleItem> = [
    {
      title: '订单编号',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      width: 180,
      fixed: 'left',
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 150,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (quantity) => (
        <span style={{ fontWeight: 'bold' }}>{quantity.toLocaleString()}</span>
      ),
    },
    {
      title: '生产线',
      dataIndex: 'productionLine',
      key: 'productionLine',
      width: 120,
      render: (line) => <Tag color="blue">{line}</Tag>,
    },
    {
      title: '计划时间',
      key: 'plannedTime',
      width: 200,
      render: (_, record) => (
        <div>
          <div>开始: {record.plannedStart}</div>
          <div>结束: {record.plannedEnd}</div>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const statusConfig = {
          planned: { color: 'blue', text: '计划中', icon: <CalendarOutlined /> },
          in_progress: { color: 'green', text: '进行中', icon: <ClockCircleOutlined /> },
          completed: { color: 'success', text: '已完成', icon: <CheckCircleOutlined /> },
          delayed: { color: 'orange', text: '延迟', icon: <WarningOutlined /> },
          cancelled: { color: 'red', text: '取消', icon: <WarningOutlined /> },
        };
        const config = statusConfig[status] || { color: 'default', text: status };
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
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
        const priorityConfig = {
          low: { color: 'green', text: '低' },
          medium: { color: 'blue', text: '中' },
          high: { color: 'orange', text: '高' },
          urgent: { color: 'red', text: '紧急' },
        };
        const config = priorityConfig[priority] || { color: 'default', text: priority };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '进度',
      key: 'progress',
      width: 150,
      render: (_, record) => (
        <div>
          <Progress 
            percent={record.progress} 
            size="small" 
            status={record.status === 'delayed' ? 'exception' : 'normal'}
          />
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.progress}%
          </div>
        </div>
      ),
    },
    {
      title: '物料状态',
      dataIndex: 'materialStatus',
      key: 'materialStatus',
      width: 120,
      render: (status) => {
        const statusConfig = {
          sufficient: { color: 'success', text: '充足' },
          partial: { color: 'warning', text: '部分' },
          insufficient: { color: 'error', text: '不足' },
        };
        const config = statusConfig[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '设备状态',
      dataIndex: 'equipmentStatus',
      key: 'equipmentStatus',
      width: 120,
      render: (status) => {
        const statusConfig = {
          available: { color: 'success', text: '可用' },
          maintenance: { color: 'warning', text: '维护' },
          broken: { color: 'error', text: '故障' },
        };
        const config = statusConfig[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑排产">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.id)}
            />
          </Tooltip>
          <Tooltip title="查看详情">
            <Button
              type="link"
              onClick={() => handleViewDetail(record)}
            >
              详情
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 搜索处理
  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  // 查看详情
  const handleViewDetail = (schedule: ProductionScheduleItem) => {
    Modal.info({
      title: `排产详情 - ${schedule.orderNumber}`,
      width: 800,
      content: (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={8}>
              <Statistic title="产品名称" value={schedule.productName} />
            </Col>
            <Col span={8}>
              <Statistic title="生产数量" value={schedule.quantity} />
            </Col>
            <Col span={8}>
              <Statistic title="生产线" value={schedule.productionLine} />
            </Col>
          </Row>
          
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={8}>
              <Statistic title="计划开始" value={schedule.plannedStart} />
            </Col>
            <Col span={8}>
              <Statistic title="计划结束" value={schedule.plannedEnd} />
            </Col>
            <Col span={8}>
              <Statistic title="预计时长" value={`${schedule.estimatedDuration}小时`} />
            </Col>
          </Row>
          
          <h4>生产时间线</h4>
          <Timeline>
            <Timeline.Item color="green">
              <p>计划开始: {schedule.plannedStart}</p>
            </Timeline.Item>
            {schedule.actualStart && (
              <Timeline.Item color="blue">
                <p>实际开始: {schedule.actualStart}</p>
              </Timeline.Item>
            )}
            {schedule.actualEnd && (
              <Timeline.Item color="red">
                <p>实际结束: {schedule.actualEnd}</p>
              </Timeline.Item>
            )}
            <Timeline.Item color="gray">
              <p>计划结束: {schedule.plannedEnd}</p>
            </Timeline.Item>
          </Timeline>
          
          <h4>资源状态</h4>
          <Row gutter={16}>
            <Col span={8}>
              <div>物料: <Tag color={
                schedule.materialStatus === 'sufficient' ? 'success' :
                schedule.materialStatus === 'partial' ? 'warning' : 'error'
              }>{schedule.materialStatus === 'sufficient' ? '充足' :
                 schedule.materialStatus === 'partial' ? '部分' : '不足'}</Tag></div>
            </Col>
            <Col span={8}>
              <div>设备: <Tag color={
                schedule.equipmentStatus === 'available' ? 'success' :
                schedule.equipmentStatus === 'maintenance' ? 'warning' : 'error'
              }>{schedule.equipmentStatus === 'available' ? '可用' :
                 schedule.equipmentStatus === 'maintenance' ? '维护' : '故障'}</Tag></div>
            </Col>
            <Col span={8}>
              <div>操作员: {schedule.operatorCount}人</div>
            </Col>
          </Row>
        </div>
      ),
    });
  };

  // 编辑排产
  const handleEdit = (schedule: ProductionScheduleItem) => {
    setSelectedSchedule(schedule);
    form.setFieldsValue({
      ...schedule,
      plannedStart: schedule.plannedStart ? dayjs(schedule.plannedStart) : null,
      plannedEnd: schedule.plannedEnd ? dayjs(schedule.plannedEnd) : null,
    });
    setModalVisible(true);
  };

  // 删除排产
  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个排产计划吗？',
      onOk: async () => {
        try {
          // await productionApi.deleteSchedule(id);
          message.success('删除成功');
          fetchSchedules();
        } catch (error) {
          message.error('删除失败');
        }
      },
    });
  };

  // 新建排产
  const handleCreate = () => {
    setSelectedSchedule(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 提交表单
  const handleSubmit = async (values: any) => {
    try {
      if (selectedSchedule) {
        // 更新排产
        // await productionApi.updateSchedule(selectedSchedule.id, values);
        message.success('更新成功');
      } else {
        // 创建排产
        // await productionApi.createSchedule(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setSelectedSchedule(null);
      fetchSchedules();
    } catch (error) {
      message.error(selectedSchedule ? '更新失败' : '创建失败');
    }
  };

  // 过滤数据
  const filteredSchedules = schedules.filter(schedule => {
    if (searchText && !schedule.orderNumber.includes(searchText) && 
        !schedule.productName.includes(searchText)) {
      return false;
    }
    if (statusFilter !== 'all' && schedule.status !== statusFilter) {
      return false;
    }
    if (lineFilter !== 'all' && schedule.productionLine !== lineFilter) {
      return false;
    }
    return true;
  });

  // 统计信息
  const stats = {
    total: schedules.length,
    inProgress: schedules.filter(s => s.status === 'in_progress').length,
    delayed: schedules.filter(s => s.status === 'delayed').length,
    completed: schedules.filter(s => s.status === 'completed').length,
  };

  return (
    <div>
      <Card>
        {/* 统计卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card size="small">
              <Statistic
                title="总排产数"
                value={stats.total}
                prefix={<CalendarOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic
                title="进行中"
                value={stats.inProgress}
                valueStyle={{ color: '#3f8600' }}
                prefix={<ClockCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic
                title="延迟"
                value={stats.delayed}
                valueStyle={{ color: '#cf1322' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic
                title="已完成"
                value={stats.completed}
                valueStyle={{ color: '#1890ff' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* 搜索和过滤 */}
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <Search
              placeholder="搜索订单编号或产品名称"
              allowClear
              enterButton={<SearchOutlined />}
              style={{ width: 300 }}
              onSearch={handleSearch}
            />
            <Select
              placeholder="状态筛选"
              style={{ width: 120 }}
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Option value="all">全部状态</Option>
              <Option value="planned">计划中</Option>
              <Option value="in_progress">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="delayed">延迟</Option>
              <Option value="cancelled">取消</Option>
            </Select>
            <Select
              placeholder="生产线筛选"
              style={{ width: 120 }}
              value={lineFilter}
              onChange={setLineFilter}
            >
              <Option value="all">全部产线</Option>
              <Option value="生产线A">生产线A</Option>
              <Option value="生产线B">生产线B</Option>
              <Option value="生产线C">生产线C</Option>
            </Select>
            <RangePicker showTime />
          </Space>
          
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建排产
          </Button>
        </div>

        {/* 排产表格 */}
        <Table
          columns={columns}
          dataSource={filteredSchedules}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条排产计划`,
          }}
        />
      </Card>

      {/* 排产表单模态框 */}
      <Modal
        title={selectedSchedule ? '编辑排产计划' : '新建排产计划'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelectedSchedule(null);
        }}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="orderNumber"
            label="订单编号"
            rules={[{ required: true, message: '请输入订单编号' }]}
          >
            <Input placeholder="如：PO-20240423-001" />
          </Form.Item>

          <Form.Item
            name="productName"
            label="产品名称"
            rules={[{ required: true, message: '请输入产品名称' }]}
          >
            <Input placeholder="请输入产品名称" />
          </Form.Item>

          <Form.Item
            name="quantity"
            label="生产数量"
            rules={[{ required: true, message: '请输入生产数量' }]}
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="请输入生产数量"
            />
          </Form.Item>

          <Form.Item
            name="productionLine"
            label="生产线"
            rules={[{ required: true, message: '请选择生产线' }]}
          >
            <Select placeholder="请选择生产线">
              <Option value="生产线A">生产线A</Option>
              <Option value="生产线B">生产线B</Option>
              <Option value="生产线C">生产线C</Option>
              <Option value="生产线D">生产线D</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="plannedTime"
            label="计划时间"
            rules={[{ required: true, message: '请选择计划时间' }]}
          >
            <RangePicker
              showTime
              style={{ width: '100%' }}
              placeholder={['开始时间', '结束时间']}
            />
          </Form.Item>

          <Form.Item
            name="priority"
            label="优先级"
            initialValue="medium"
          >
            <Select>
              <Option value="low">低</Option>
              <Option value="medium">中</Option>
              <Option value="high">高</Option>
              <Option value="urgent">紧急</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="operatorCount"
            label="操作员数量"
            initialValue={6}
          >
            <InputNumber
              min={1}
              max={20}
              style={{ width: '100%' }}
              placeholder="请输入操作员数量"
            />
          </Form.Item>

          <Form.Item
            name="estimatedDuration"
            label="预计时长(小时)"
            initialValue={40}
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="请输入预计生产时长"
            />
          </Form.Item>

          <Form.Item
            name="notes"
            label="备注"
          >
            <Input.TextArea placeholder="请输入备注信息" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductionSchedule;