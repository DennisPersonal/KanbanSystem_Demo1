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
} from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  PlusOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchMaterialDetail,
  createMaterial,
  updateMaterial,
  selectCurrentMaterial,
  selectMaterialLoading,
  selectMaterialCreating,
  selectMaterialUpdating,
} from '../../store/slices/materialSlice';
import type { Material } from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const MaterialForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const [form] = Form.useForm();
  
  // 从Redux获取数据
  const material = useSelector(selectCurrentMaterial);
  const loading = useSelector(selectMaterialLoading);
  const creating = useSelector(selectMaterialCreating);
  const updating = useSelector(selectMaterialUpdating);
  
  // 本地状态
  const [isEditMode, setIsEditMode] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // 判断是否为编辑模式
  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      dispatch(fetchMaterialDetail(parseInt(id)));
    } else {
      setIsEditMode(false);
    }
  }, [id, dispatch]);

  // 当物料数据加载完成后，填充表单
  useEffect(() => {
    if (isEditMode && material) {
      form.setFieldsValue({
        ...material,
        // 确保数字字段是数字类型
        stock_quantity: material.stock_quantity,
        min_stock: material.min_stock,
        max_stock: material.max_stock,
        safety_stock: material.safety_stock,
        unit_price: material.unit_price,
      });
    } else if (!isEditMode) {
      // 新建模式下的默认值
      form.setFieldsValue({
        status: 'ACTIVE',
        stock_quantity: 0,
        min_stock: 100,
        max_stock: 1000,
        safety_stock: 200,
        unit: '个',
      });
    }
  }, [material, isEditMode, form]);

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    setFormLoading(true);
    try {
      if (isEditMode && material) {
        await dispatch(updateMaterial({ id: material.id, data: values })).unwrap();
        message.success('更新成功');
      } else {
        await dispatch(createMaterial(values)).unwrap();
        message.success('创建成功');
      }
      navigate('/materials');
    } catch (error: any) {
      message.error(error || '操作失败');
    } finally {
      setFormLoading(false);
    }
  };

  // 处理表单重置
  const handleReset = () => {
    form.resetFields();
  };

  // 物料分类选项
  const categoryOptions = [
    { value: '原材料', label: '原材料' },
    { value: '半成品', label: '半成品' },
    { value: '成品', label: '成品' },
    { value: '包装材料', label: '包装材料' },
    { value: '辅助材料', label: '辅助材料' },
    { value: '工具', label: '工具' },
    { value: '设备配件', label: '设备配件' },
  ];

  // 单位选项
  const unitOptions = [
    { value: '个', label: '个' },
    { value: '件', label: '件' },
    { value: '套', label: '套' },
    { value: '台', label: '台' },
    { value: '千克', label: '千克' },
    { value: '克', label: '克' },
    { value: '升', label: '升' },
    { value: '毫升', label: '毫升' },
    { value: '米', label: '米' },
    { value: '厘米', label: '厘米' },
    { value: '平方米', label: '平方米' },
    { value: '箱', label: '箱' },
    { value: '包', label: '包' },
    { value: '卷', label: '卷' },
  ];

  // 状态选项
  const statusOptions = [
    { value: 'ACTIVE', label: '正常' },
    { value: 'INACTIVE', label: '停用' },
    { value: 'DISCONTINUED', label: '废弃' },
  ];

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
            onClick={() => navigate('/materials')}
          >
            返回
          </Button>
          <Title level={2} style={{ margin: 0 }}>
            <AppstoreOutlined style={{ marginRight: 8 }} />
            {isEditMode ? '编辑物料' : '新增物料'}
          </Title>
          {isEditMode && material && (
            <Text type="secondary">
              {material.material_code} - {material.material_name}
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
                name="material_code"
                label="物料编码"
                rules={[
                  { required: true, message: '请输入物料编码' },
                  { max: 50, message: '物料编码不能超过50个字符' },
                ]}
              >
                <Input placeholder="请输入物料编码，如：MAT001" disabled={isEditMode} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="material_name"
                label="物料名称"
                rules={[
                  { required: true, message: '请输入物料名称' },
                  { max: 100, message: '物料名称不能超过100个字符' },
                ]}
              >
                <Input placeholder="请输入物料名称" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="物料分类"
              >
                <Select placeholder="请选择物料分类" allowClear>
                  {categoryOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="unit"
                label="单位"
                rules={[{ required: true, message: '请选择单位' }]}
              >
                <Select placeholder="请选择单位">
                  {unitOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="规格描述"
          >
            <TextArea
              placeholder="请输入物料规格描述"
              rows={3}
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="location"
            label="存放位置"
          >
            <Input placeholder="请输入存放位置，如：A区-1号货架" />
          </Form.Item>

          {/* 库存信息部分 */}
          <Divider orientation="left">库存信息</Divider>
          <Alert
            message="库存设置说明"
            description="最小库存：触发库存预警的阈值；安全库存：建议补货的阈值；最大库存：库存上限"
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="stock_quantity"
                label="当前库存"
                rules={[
                  { required: true, message: '请输入当前库存' },
                  { type: 'number', min: 0, message: '库存不能为负数' },
                ]}
              >
                <InputNumber
                  placeholder="请输入当前库存"
                  style={{ width: '100%' }}
                  min={0}
                  precision={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="unit_price"
                label="单价（元）"
                rules={[
                  { type: 'number', min: 0, message: '单价不能为负数' },
                ]}
              >
                <InputNumber
                  placeholder="请输入单价"
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="min_stock"
                label="最小库存"
                rules={[
                  { required: true, message: '请输入最小库存' },
                  { type: 'number', min: 0, message: '最小库存不能为负数' },
                ]}
              >
                <InputNumber
                  placeholder="最小库存"
                  style={{ width: '100%' }}
                  min={0}
                  precision={0}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="safety_stock"
                label="安全库存"
                rules={[
                  { required: true, message: '请输入安全库存' },
                  { type: 'number', min: 0, message: '安全库存不能为负数' },
                ]}
              >
                <InputNumber
                  placeholder="安全库存"
                  style={{ width: '100%' }}
                  min={0}
                  precision={0}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="max_stock"
                label="最大库存"
                rules={[
                  { required: true, message: '请输入最大库存' },
                  { type: 'number', min: 0, message: '最大库存不能为负数' },
                ]}
              >
                <InputNumber
                  placeholder="最大库存"
                  style={{ width: '100%' }}
                  min={0}
                  precision={0}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* 其他信息部分 */}
          <Divider orientation="left">其他信息</Divider>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="supplier"
                label="默认供应商"
              >
                <Input placeholder="请输入默认供应商" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select placeholder="请选择状态">
                  {statusOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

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
                {isEditMode ? '更新物料' : '创建物料'}
              </Button>
              <Button
                icon={<PlusOutlined />}
                onClick={handleReset}
                size="large"
              >
                重置
              </Button>
              <Button
                onClick={() => navigate('/materials')}
                size="large"
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 表单验证提示 */}
      <Alert
        message="表单验证规则"
        description={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>带 * 的字段为必填项</li>
            <li>物料编码在创建后不可修改</li>
            <li>库存相关字段必须为非负数</li>
            <li>建议设置合理的最小库存、安全库存和最大库存</li>
          </ul>
        }
        type="info"
        showIcon
        style={{ marginTop: 24 }}
      />
    </div>
  );
};

export default MaterialForm;