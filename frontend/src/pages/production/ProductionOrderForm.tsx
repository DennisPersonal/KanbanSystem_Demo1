import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Card,
  Space,
  Typography,
  message,
  Row,
  Col,
  Divider,
  Alert,
  Spin,
  DatePicker,
  Table,
  Modal,
} from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  PlusOutlined,
  ScheduleOutlined,
  SearchOutlined,
  DeleteOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchProductionOrderDetail,
  createProductionOrder,
  updateProductionOrder,
  selectCurrentProductionOrder,
  selectProductionLoading,
  selectProductionCreating,
  selectProductionUpdating,
} from '../../store/slices/productionSlice';
import type { ProductionOrder } from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

const ProductionOrderForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const [form] = Form.useForm();
  
  // 从Redux获取数据
  const order = useSelector(selectCurrentProductionOrder);
  const loading = useSelector(selectProductionLoading);
  const creating = useSelector(selectProductionCreating);
  const updating = useSelector(selectProductionUpdating);
  
  // 本地状态
  const [isEditMode, setIsEditMode] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [materials, setMaterials] = useState<any[]>([]);
  const [materialModalVisible, setMaterialModalVisible] = useState(false);
  const [selectedMaterials, setSelectedMaterials] = useState<any[]>([]);

  // 判断是否为编辑模式
  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      dispatch(fetchProductionOrderDetail(parseInt(id)));
    } else {
      setIsEditMode(false);
    }
  }, [id, dispatch]);

  // 当订单数据加载完成后，填充表单
  useEffect(() => {
    if (isEditMode && order) {
      form.setFieldsValue({
        ...order,
        // 处理日期范围
        planned_date_range: order.planned_start_date && order.planned_end_date ? 
          [order.planned_start_date, order.planned_end_date] : null,
        // 确保数字字段是数字类型
        quantity: order.quantity,
        completed_quantity: order.completed_quantity,
        progress: order.progress,
        quality_rate: order.quality_rate,
      });
      
      // 加载物料数据（模拟）
      if (order.materials) {
        setSelectedMaterials(order.materials);
      }
    } else if (!isEditMode) {
      // 新建模式下的默认值
      form.setFieldsValue({
        status: 'PLANNED',
        priority: 'MEDIUM',
        quantity: 100,
        progress: 0,
        quality_rate: 100,
      });
      
      // 加载可用物料（模拟）
      loadAvailableMaterials();
    }
  }, [order, isEditMode, form]);

  // 加载可用物料（模拟）
  const loadAvailableMaterials = () => {
    const mockMaterials = [
      { id: 1, material_code: 'MAT001', material_name: '不锈钢板', category: '原材料', unit: '件', stock_quantity: 500, unit_price: 150 },
      { id: 2, material_code: 'MAT002', material_name: '电子元件', category: '电子元件', unit: '个', stock_quantity: 1000, unit_price: 25 },
      { id: 3, material_code: 'MAT003', material_name: '塑料外壳', category: '塑料制品', unit: '件', stock_quantity: 300, unit_price: 80 },
      { id: 4, material_code: 'MAT004', material_name: '螺丝', category: '紧固件', unit: '包', stock_quantity: 200, unit_price: 15 },
      { id: 5, material_code: 'MAT005', material_name: '包装盒', category: '包装材料', unit: '个', stock_quantity: 400, unit_price: 10 },
    ];
    setMaterials(mockMaterials);
  };

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    setFormLoading(true);
    try {
      // 处理日期范围
      const formData = {
        ...values,
        planned_start_date: values.planned_date_range?.[0]?.format('YYYY-MM-DD'),
        planned_end_date: values.planned_date_range?.[1]?.format('YYYY-MM-DD'),
        materials: selectedMaterials,
      };
      
      delete formData.planned_date_range;

      if (isEditMode && order) {
        await dispatch(updateProductionOrder({ id: order.id, data: formData })).unwrap();
        message.success('更新成功');
      } else {
        await dispatch(createProductionOrder(formData)).unwrap();
        message.success('创建成功');
      }
      navigate('/production/orders');
    } catch (error: any) {
      message.error(error || '操作失败');
    } finally {
      setFormLoading(false);
    }
  };

  // 处理表单重置
  const handleReset = () => {
    form.resetFields();
    setSelectedMaterials([]);
  };

  // 添加物料
  const handleAddMaterial = (material: any) => {
    const existing = selectedMaterials.find(m => m.id === material.id);
    if (existing) {
      message.warning('该物料已添加');
      return;
    }
    
    setSelectedMaterials([
      ...selectedMaterials,
      {
        ...material,
        planned_quantity: 1,
        actual_quantity: 0,
      }
    ]);
    setMaterialModalVisible(false);
  };

  // 移除物料
  const handleRemoveMaterial = (id: number) => {
    setSelectedMaterials(selectedMaterials.filter(m => m.id !== id));
  };

  // 更新物料数量
  const handleMaterialQuantityChange = (id: number, field: string, value: number) => {
    setSelectedMaterials(selectedMaterials.map(m => 
      m.id === id ? { ...m, [field]: value } : m
    ));
  };

  // 状态选项
  const statusOptions = [
    { value: 'PLANNED', label: '计划中' },
    { value: 'IN_PROGRESS', label: '进行中' },
    { value: 'COMPLETED', label: '已完成' },
    { value: 'PAUSED', label: '已暂停' },
    { value: 'CANCELLED', label: '已取消' },
  ];

  // 优先级选项
  const priorityOptions = [
    { value: 'HIGH', label: '高' },
    { value: 'MEDIUM', label: '中' },
    { value: 'LOW', label: '低' },
  ];

  // 产品选项（模拟）
  const productOptions = [
    { value: 'PROD001', label: '智能手表' },
    { value: 'PROD002', label: '无线耳机' },
    { value: 'PROD003', label: '智能音箱' },
    { value: 'PROD004', label: '平板电脑' },
    { value: 'PROD005', label: '笔记本电脑' },
  ];

  // 负责人选项（模拟）
  const assigneeOptions = [
    { value: '张三', label: '张三' },
    { value: '李四', label: '李四' },
    { value: '王五', label: '王五' },
    { value: '赵六', label: '赵六' },
  ];

  // 物料表格列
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
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
    },
    {
      title: '库存',
      dataIndex: 'stock_quantity',
      key: 'stock_quantity',
      width: 100,
      render: (text: number) => `${text} 件`,
    },
    {
      title: '单价',
      dataIndex: 'unit_price',
      key: 'unit_price',
      width: 100,
      render: (text: number) => `¥${text.toFixed(2)}`,
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: any) => (
        <Button
          type="primary"
          size="small"
          onClick={() => handleAddMaterial(record)}
        >
          添加
        </Button>
      ),
    },
  ];

  // 已选物料表格列
  const selectedMaterialColumns = [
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
      key: 'planned_quantity',
      width: 120,
      render: (_: any, record: any) => (
        <InputNumber
          min={1}
          max={record.stock_quantity}
          value={record.planned_quantity}
          onChange={(value) => handleMaterialQuantityChange(record.id, 'planned_quantity', value || 1)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '实际用量',
      key: 'actual_quantity',
      width: 120,
      render: (_: any, record: any) => (
        <InputNumber
          min={0}
          max={record.planned_quantity}
          value={record.actual_quantity}
          onChange={(value) => handleMaterialQuantityChange(record.id, 'actual_quantity', value || 0)}
          style={{ width: '100%' }}
          disabled={!isEditMode}
        />
      ),
    },
    {
      title: '小计',
      key: 'subtotal',
      width: 100,
      render: (_: any, record: any) => (
        <Text>¥{(record.planned_quantity * record.unit_price).toFixed(2)}</Text>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: any) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveMaterial(record.id)}
        />
      ),
    },
  ];

  // 计算物料总成本
  const calculateTotalCost = () => {
    return selectedMaterials.reduce((total, material) => {
      return total + (material.planned_quantity * material.unit_price);
    }, 0);
  };

  // 表单布局
  const formItemLayout = {
    labelCol: { span: 6 },
    wrapperCol: { span: 18 },
  };

  const tailFormItemLayout = {
    wrapperCol: { span: 18, offset: 6 },
  };

  if (loading && isEditMode) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" />
      </div>
    );
  }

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
            {isEditMode ? '编辑生产订单' : '新建生产订单'}
          </Title>
          {isEditMode && order && (
            <Text type="secondary">
              {order.order_number}
            </Text>
          )}
        </Space>
      </div>

      {/* 表单卡片 */}
      <Card>
        <Form
          {...formItemLayout}
          form={form}
          onFinish={handleSubmit}
          scrollToFirstError
          size="large"
        >
          {/* 基本信息部分 */}
          <Divider orientation="left">基本信息</Divider>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="order_number"
                label="订单编号"
                rules={[
                  { required: true, message: '请输入订单编号' },
                  { max: 50, message: '订单编号不能超过50个字符' },
                ]}
              >
                <Input placeholder="请输入订单编号，如：PO2024042201" disabled={isEditMode} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="product_name"
                label="产品名称"
                rules={[
                  { required: true, message: '请输入产品名称' },
                  { max: 100, message: '产品名称不能超过100个字符' },
                ]}
              >
                <Select placeholder="请选择产品名称" showSearch>
                  {productOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="product_model"
                label="产品型号"
              >
                <Input placeholder="请输入产品型号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="quantity"
                label="订单数量"
                rules={[
                  { required: true, message: '请输入订单数量' },
                  { type: 'number', min: 1, message: '订单数量必须大于0' },
                ]}
              >
                <InputNumber
                  placeholder="请输入订单数量"
                  style={{ width: '100%' }}
                  min={1}
                  precision={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="planned_date_range"
                label="计划时间"
                rules={[{ required: true, message: '请选择计划时间' }]}
              >
                <RangePicker
                  style={{ width: '100%' }}
                  placeholder={['开始日期', '结束日期']}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="assigned_to"
                label="负责人"
              >
                <Select placeholder="请选择负责人" allowClear>
                  {assigneeOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* 状态和优先级 */}
          <Divider orientation="left">状态设置</Divider>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="status"
                label="订单状态"
                rules={[{ required: true, message: '请选择订单状态' }]}
              >
                <Select placeholder="请选择订单状态">
                  {statusOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="priority"
                label="优先级"
                rules={[{ required: true, message: '请选择优先级' }]}
              >
                <Select placeholder="请选择优先级">
                  {priorityOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="progress"
                label="进度 (%)"
                rules={[
                  { type: 'number', min: 0, max: 100, message: '进度必须在0-100之间' },
                ]}
              >
                <InputNumber
                  placeholder="请输入进度"
                  style={{ width: '100%' }}
                  min={0}
                  max={100}
                  precision={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="quality_rate"
                label="合格率 (%)"
                rules={[
                  { type: 'number', min: 0, max: 100, message: '合格率必须在0-100之间' },
                ]}
              >
                <InputNumber
                  placeholder="请输入合格率"
                  style={{ width: '100%' }}
                  min={0}
                  max={100}
                  precision={0}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* 物料需求 */}
          <Divider orientation="left">
            <Space>
              <span>物料需求</span>
              <Button
                type="primary"
                size="small"
                icon={<PlusOutlined />}
                onClick={() => setMaterialModalVisible(true)}
              >
                添加物料
              </Button>
            </Space>
          </Divider>

          {selectedMaterials.length > 0 ? (
            <>
              <Table
                columns={selectedMaterialColumns}
                dataSource={selectedMaterials}
                rowKey="id"
                pagination={false}
                size="small"
                style={{ marginBottom: 16 }}
              />
              <div style={{ textAlign: 'right', marginBottom: 24 }}>
                <Text strong>物料总成本: </Text>
                <Text type="danger" style={{ fontSize: 18 }}>
                  ¥{calculateTotalCost().toFixed(2)}
                </Text>
              </div>
            </>
          ) : (
            <Alert
              message="暂无物料需求"
              description="请点击上方按钮添加物料需求"
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />
          )}

          {/* 其他信息 */}
          <Divider orientation="left">其他信息</Divider>
          <Form.Item
            name="remarks"
            label="备注"
          >
            <TextArea
              placeholder="请输入备注信息"
              rows={4}
              maxLength={1000}
              showCount
            />
          </Form.Item>

          {/* 表单操作按钮 */}
          <Form.Item {...tailFormItemLayout}>
            <Space size="large">
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={formLoading || creating || updating}
                size="large"
              >
                {isEditMode ? '更新订单' : '创建订单'}
              </Button>
              <Button
                icon={<PlusOutlined />}
                onClick={handleReset}
                size="large"
              >
                重置
              </Button>
              <Button
                onClick={() => navigate('/production/orders')}
                size="large"
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 物料选择模态框 */}
      <Modal
        title="选择物料"
        open={materialModalVisible}
        onCancel={() => setMaterialModalVisible(false)}
        width={800}
        footer={null}
      >
        <Table
          columns={materialColumns}
          dataSource={materials}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Modal>

      {/* 表单验证提示 */}
      <Alert
        message="表单验证规则"
        description={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>带 * 的字段为必填项</li>
            <li>订单编号在创建后不可修改</li>
            <li>订单数量必须大于0</li>
            <li>进度和合格率必须在0-100之间</li>
            <li>物料计划用量不能超过库存数量</li>
          </ul>
        }
        type="info"
        showIcon
        style={{ marginTop: 24 }}
      />
    </div>
  );
};

export default ProductionOrderForm;