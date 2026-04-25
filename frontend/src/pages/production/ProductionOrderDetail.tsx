import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Tag,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Progress,
  Alert,
  Timeline,
  Table,
  message,
  Spin,
  Steps,
  Tabs,
  List,
  Avatar,
} from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  HistoryOutlined,
  ScheduleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  PauseCircleOutlined,
  CloseCircleOutlined,
  UserOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  ToolOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchProductionOrderDetail,
  deleteProductionOrder,
  updateProductionOrderStatus,
  selectCurrentProductionOrder,
  selectProductionLoading,
  selectProductionDeleting,
} from '../../store/slices/productionSlice';
import type { ProductionOrder } from '../../types';

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;
const { TabPane } = Tabs;

const ProductionOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 从Redux获取数据
  const order = useSelector(selectCurrentProductionOrder);
  const loading = useSelector(selectProductionLoading);
  const deleting = useSelector(selectProductionDeleting);
  
  // 本地状态
  const [productionSteps, setProductionSteps] = useState<any[]>([]);
  const [qualityChecks, setQualityChecks] = useState<any[]>([]);
  const [materialUsage, setMaterialUsage] = useState<any[]>([]);
  const [operationLogs, setOperationLogs] = useState<any[]>([]);

  // 加载订单详情
  useEffect(() => {
    if (id) {
      dispatch(fetchProductionOrderDetail(parseInt(id)));
      loadAdditionalData();
    }
  }, [id, dispatch]);

  // 加载附加数据（模拟）
  const loadAdditionalData = () => {
    // 模拟生产步骤
    const mockSteps = [
      { step: 1, name: '材料准备', status: 'completed', start_time: '2026-04-22 08:00', end_time: '2026-04-22 09:00', operator: '张三' },
      { step: 2, name: '加工制造', status: 'in_progress', start_time: '2026-04-22 09:00', end_time: null, operator: '李四' },
      { step: 3, name: '组装', status: 'pending', start_time: null, end_time: null, operator: null },
      { step: 4, name: '质量检验', status: 'pending', start_time: null, end_time: null, operator: null },
      { step: 5, name: '包装入库', status: 'pending', start_time: null, end_time: null, operator: null },
    ];
    setProductionSteps(mockSteps);

    // 模拟质量检查
    const mockQualityChecks = [
      { id: 1, check_point: '尺寸精度', standard: '±0.1mm', result: '合格', inspector: '王五', time: '2026-04-22 10:00' },
      { id: 2, check_point: '表面质量', standard: '无划痕', result: '合格', inspector: '王五', time: '2026-04-22 10:30' },
      { id: 3, check_point: '功能测试', standard: '正常工作', result: '待检', inspector: null, time: null },
    ];
    setQualityChecks(mockQualityChecks);

    // 模拟物料使用
    const mockMaterialUsage = [
      { material_code: 'MAT001', material_name: '不锈钢板', unit: '件', planned: 10, used: 8, remaining: 2 },
      { material_code: 'MAT002', material_name: '电子元件', unit: '个', planned: 50, used: 50, remaining: 0 },
      { material_code: 'MAT003', material_name: '塑料外壳', unit: '件', planned: 10, used: 10, remaining: 0 },
    ];
    setMaterialUsage(mockMaterialUsage);

    // 模拟操作日志
    const mockLogs = [
      { time: '2026-04-22 08:00', action: '创建订单', operator: '系统', remark: '订单创建成功' },
      { time: '2026-04-22 08:30', action: '分配任务', operator: '管理员', remark: '分配给李四' },
      { time: '2026-04-22 09:00', action: '开始生产', operator: '李四', remark: '开始加工制造' },
      { time: '2026-04-22 10:00', action: '质量检查', operator: '王五', remark: '尺寸精度检查通过' },
    ];
    setOperationLogs(mockLogs);
  };

  // 处理删除
  const handleDelete = async () => {
    if (!order) return;
    
    try {
      await dispatch(deleteProductionOrder(order.id)).unwrap();
      message.success('删除成功');
      navigate('/production/orders');
    } catch (error: any) {
      message.error(error || '删除失败');
    }
  };

  // 处理状态更新
  const handleStatusUpdate = async (status: string) => {
    if (!order) return;
    
    try {
      await dispatch(updateProductionOrderStatus({ id: order.id, status })).unwrap();
      message.success('状态更新成功');
      dispatch(fetchProductionOrderDetail(order.id));
    } catch (error: any) {
      message.error(error || '状态更新失败');
    }
  };

  // 获取状态配置
  const getStatusConfig = () => {
    if (!order) return { color: 'default', text: '未知', icon: <ClockCircleOutlined /> };
    
    const statusMap: Record<string, any> = {
      PLANNED: { color: 'blue', text: '计划中', icon: <ScheduleOutlined /> },
      IN_PROGRESS: { color: 'orange', text: '进行中', icon: <PlayCircleOutlined /> },
      COMPLETED: { color: 'green', text: '已完成', icon: <CheckCircleOutlined /> },
      PAUSED: { color: 'gray', text: '已暂停', icon: <PauseCircleOutlined /> },
      CANCELLED: { color: 'red', text: '已取消', icon: <CloseCircleOutlined /> },
    };
    
    return statusMap[order.status] || { color: 'default', text: '未知', icon: <ClockCircleOutlined /> };
  };

  // 获取优先级配置
  const getPriorityConfig = () => {
    if (!order) return { color: 'default', text: '未知' };
    
    const priorityMap: Record<string, any> = {
      HIGH: { color: 'red', text: '高' },
      MEDIUM: { color: 'orange', text: '中' },
      LOW: { color: 'green', text: '低' },
    };
    
    return priorityMap[order.priority] || { color: 'default', text: '未知' };
  };

  // 物料使用表格列
  const materialColumns = [
    {
      title: '物料编码',
      dataIndex: 'material_code',
      key: 'material_code',
      width: 120,
    },
    {
      title: '物料名称',
      dataIndex: 'material_name',
      key: 'material_name',
      width: 150,
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
    },
    {
      title: '计划用量',
      dataIndex: 'planned',
      key: 'planned',
      width: 100,
      render: (text: number) => `${text} 件`,
    },
    {
      title: '已用量',
      dataIndex: 'used',
      key: 'used',
      width: 100,
      render: (text: number) => `${text} 件`,
    },
    {
      title: '剩余量',
      dataIndex: 'remaining',
      key: 'remaining',
      width: 100,
      render: (text: number) => (
        <Text type={text === 0 ? 'danger' : text < 0 ? 'warning' : 'success'}>
          {text} 件
        </Text>
      ),
    },
    {
      title: '使用率',
      key: 'usage_rate',
      width: 120,
      render: (_: any, record: any) => {
        const rate = Math.round((record.used / record.planned) * 100);
        return (
          <Progress
            percent={rate}
            size="small"
            status={rate > 100 ? 'exception' : rate === 100 ? 'success' : 'active'}
          />
        );
      },
    },
  ];

  // 质量检查表格列
  const qualityColumns = [
    {
      title: '检查点',
      dataIndex: 'check_point',
      key: 'check_point',
      width: 120,
    },
    {
      title: '标准',
      dataIndex: 'standard',
      key: 'standard',
      width: 120,
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      width: 100,
      render: (result: string) => {
        const color = result === '合格' ? 'green' : result === '不合格' ? 'red' : 'blue';
        return <Tag color={color}>{result}</Tag>;
      },
    },
    {
      title: '检查员',
      dataIndex: 'inspector',
      key: 'inspector',
      width: 100,
      render: (text: string) => text || '--',
    },
    {
      title: '检查时间',
      dataIndex: 'time',
      key: 'time',
      width: 120,
      render: (text: string) => text || '--',
    },
  ];

  if (loading && !order) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!order) {
    return (
      <Alert
        message="生产订单不存在"
        description="请求的生产订单不存在或已被删除"
        type="error"
        showIcon
        action={
          <Button type="primary" onClick={() => navigate('/production/orders')}>
            返回订单列表
          </Button>
        }
      />
    );
  }

  const statusConfig = getStatusConfig();
  const priorityConfig = getPriorityConfig();
  const progress = order.progress || 0;

  return (
    <div>
      {/* 标题和操作按钮 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/production/orders')}
          >
            返回
          </Button>
          <Title level={2} style={{ margin: 0 }}>
            <ScheduleOutlined style={{ marginRight: 8 }} />
            {order.order_number}
          </Title>
          <Tag color={statusConfig.color} icon={statusConfig.icon}>
            {statusConfig.text}
          </Tag>
          <Tag color={priorityConfig.color}>
            {priorityConfig.text}优先级
          </Tag>
        </Space>
        <Space>
          {order.status === 'PLANNED' && (
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStatusUpdate('IN_PROGRESS')}
            >
              开始生产
            </Button>
          )}
          {order.status === 'IN_PROGRESS' && (
            <>
              <Button
                icon={<PauseCircleOutlined />}
                onClick={() => handleStatusUpdate('PAUSED')}
              >
                暂停
              </Button>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => handleStatusUpdate('COMPLETED')}
              >
                标记完成
              </Button>
            </>
          )}
          {order.status === 'PAUSED' && (
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStatusUpdate('IN_PROGRESS')}
            >
              继续生产
            </Button>
          )}
          {['PLANNED', 'IN_PROGRESS', 'PAUSED'].includes(order.status) && (
            <Button
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => handleStatusUpdate('CANCELLED')}
            >
              取消订单
            </Button>
          )}
          <Button
            icon={<EditOutlined />}
            onClick={() => navigate(`/production/orders/${order.id}/edit`)}
          >
            编辑
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleDelete}
            loading={deleting}
          >
            删除
          </Button>
        </Space>
      </div>

      {/* 进度条 */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Text strong>生产进度</Text>
          <Text style={{ float: 'right' }}>
            {progress}% ({order.completed_quantity || 0}/{order.quantity} 件)
          </Text>
        </div>
        <Progress
          percent={progress}
          status={order.status === 'COMPLETED' ? 'success' : 'active'}
          strokeColor={order.priority === 'HIGH' ? '#f5222d' : 
                      order.priority === 'MEDIUM' ? '#faad14' : '#52c41a'}
        />
      </Card>

      {/* 基本信息卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={16}>
          <Card title="订单信息">
            <Descriptions column={2} bordered>
              <Descriptions.Item label="订单编号">
                <Text strong>{order.order_number}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="产品名称">
                <Text strong>{order.product_name}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="产品型号">
                {order.product_model || '--'}
              </Descriptions.Item>
              <Descriptions.Item label="订单数量">
                {order.quantity} 件
              </Descriptions.Item>
              <Descriptions.Item label="已完成数量">
                {order.completed_quantity || 0} 件
              </Descriptions.Item>
              <Descriptions.Item label="剩余数量">
                {order.quantity - (order.completed_quantity || 0)} 件
              </Descriptions.Item>
              <Descriptions.Item label="计划开始时间">
                {order.planned_start_date || '--'}
              </Descriptions.Item>
              <Descriptions.Item label="计划结束时间">
                {order.planned_end_date || '--'}
              </Descriptions.Item>
              <Descriptions.Item label="实际开始时间">
                {order.actual_start_date || '--'}
              </Descriptions.Item>
              <Descriptions.Item label="实际结束时间">
                {order.actual_end_date || '--'}
              </Descriptions.Item>
              <Descriptions.Item label="负责人">
                {order.assigned_to || '未分配'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(order.created_at).toLocaleString('zh-CN')}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {order.updated_at ? new Date(order.updated_at).toLocaleString('zh-CN') : '--'}
              </Descriptions.Item>
              <Descriptions.Item label="备注">
                {order.remarks || '无'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="生产统计">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="计划产量"
                  value={order.quantity}
                  suffix="件"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="实际产量"
                  value={order.completed_quantity || 0}
                  suffix="件"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="完成率"
                  value={progress}
                  suffix="%"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="合格率"
                  value={order.quality_rate || 0}
                  suffix="%"
                  valueStyle={{ color: '#faad14' }}
                />
              </Col>
            </Row>
            
            <div style={{ marginTop: 24 }}>
              <Title level={5}>生产时间</Title>
              <List
                size="small"
                dataSource={[
                  { label: '计划周期', value: order.planned_start_date && order.planned_end_date ? 
                    `${order.planned_start_date} 至 ${order.planned_end_date}` : '未设置' },
                  { label: '实际周期', value: order.actual_start_date && order.actual_end_date ? 
                    `${order.actual_start_date} 至 ${order.actual_end_date}` : '未开始' },
                  { label: '预计剩余时间', value: '2天' },
                ]}
                renderItem={(item) => (
                  <List.Item>
                    <Text type="secondary">{item.label}:</Text>
                    <Text style={{ float: 'right' }}>{item.value}</Text>
                  </List.Item>
                )}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 选项卡 */}
      <Card>
        <Tabs defaultActiveKey="steps">
          <TabPane
            tab={
              <span>
                <ToolOutlined />
                生产步骤
              </span>
            }
            key="steps"
          >
            <Steps current={1} direction="vertical">
              {productionSteps.map((step) => (
                <Step
                  key={step.step}
                  title={step.name}
                  description={
                    <Space direction="vertical" size={0}>
                      <Text type="secondary">
                        {step.start_time ? `开始: ${step.start_time}` : '未开始'}
                      </Text>
                      <Text type="secondary">
                        {step.end_time ? `结束: ${step.end_time}` : '进行中'}
                      </Text>
                      {step.operator && (
                        <Text type="secondary">
                          操作员: {step.operator}
                        </Text>
                      )}
                    </Space>
                  }
                  status={
                    step.status === 'completed' ? 'finish' :
                    step.status === 'in_progress' ? 'process' : 'wait'
                  }
                />
              ))}
            </Steps>
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <SafetyCertificateOutlined />
                质量检查
              </span>
            }
            key="quality"
          >
            <Table
              columns={qualityColumns}
              dataSource={qualityChecks}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <FileTextOutlined />
                物料使用
              </span>
            }
            key="materials"
          >
            <Table
              columns={materialColumns}
              dataSource={materialUsage}
              rowKey="material_code"
              pagination={false}
              size="small"
            />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <HistoryOutlined />
                操作日志
              </span>
            }
            key="logs"
          >
            <Timeline>
              {operationLogs.map((log, index) => (
                <Timeline.Item key={index}>
                  <Space direction="vertical" size={0}>
                    <Text strong>{log.action}</Text>
                    <Text type="secondary">{log.time}</Text>
                    <Text>操作员: {log.operator}</Text>
                    <Text>备注: {log.remark}</Text>
                  </Space>
                </Timeline.Item>
              ))}
            </Timeline>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default ProductionOrderDetail;