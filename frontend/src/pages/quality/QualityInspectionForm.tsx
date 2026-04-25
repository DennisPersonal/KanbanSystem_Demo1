import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  DatePicker,
  InputNumber,
  Upload,
  Space,
  message,
  Row,
  Col,
  Typography,
  Spin,
  Descriptions,
  Divider,
  Table,
  Tag,
  Steps,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import {
  SaveOutlined,
  ArrowLeftOutlined,
  UploadOutlined,
  PlusOutlined,
  DeleteOutlined,
  BarcodeOutlined,
  CameraOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadProps } from 'antd/es/upload';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { Dragger } = Upload;

interface DefectItem {
  key: string;
  defect_type: string;
  defect_count: number;
  defect_desc: string;
}

const QualityInspectionForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [defectItems, setDefectItems] = useState<DefectItem[]>([]);
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      setTimeout(() => {
        form.setFieldsValue({
          inspection_number: 'IQC-2026-0042',
          order_number: 'PO-2026-0042',
          material_code: 'ELEC-001',
          material_name: '贴片电阻 10KΩ',
          supplier: '深圳华强电子',
          batch_number: 'B20260415',
          quantity: 10000,
          inspection_type: 'INCOMING',
          inspector: '张三',
          sample_size: 200,
          result: 'PASS',
          notes: '抽检合格',
        });
        setDefectItems([]);
        setLoading(false);
      }, 500);
    }
  }, [id]);

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      // TODO: 对接后端API
      message.success(isEdit ? '检验记录已更新' : '检验记录已创建');
      navigate('/quality/inspections');
    } catch (error) {
      message.error('保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  const addDefectItem = () => {
    setDefectItems([...defectItems, {
      key: Date.now().toString(),
      defect_type: '',
      defect_count: 0,
      defect_desc: '',
    }]);
  };

  const removeDefectItem = (key: string) => {
    setDefectItems(defectItems.filter(d => d.key !== key));
  };

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    action: '#',
    beforeUpload: (file: any) => {
      message.success(`${file.name} 已选择`);
      return false;
    },
  };

  const defectColumns: ColumnsType<DefectItem> = [
    {
      title: '不良类型',
      dataIndex: 'defect_type',
      width: 180,
      render: (_, __, index) => (
        <Select style={{ width: '100%' }} placeholder="选择不良类型">
          <Option value="尺寸不良">尺寸不良</Option>
          <Option value="外观不良">外观不良</Option>
          <Option value="功能不良">功能不良</Option>
          <Option value="材料不良">材料不良</Option>
          <Option value="包装不良">包装不良</Option>
          <Option value="其他">其他</Option>
        </Select>
      ),
    },
    { title: '不良数量', dataIndex: 'defect_count', width: 120, render: () => <InputNumber min={0} style={{ width: '100%' }} /> },
    { title: '不良描述', dataIndex: 'defect_desc', render: () => <Input placeholder="描述不良现象" /> },
    {
      title: '操作', width: 60,
      render: (_, record) => (
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeDefectItem(record.key)} />
      ),
    },
  ];

  if (loading) return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;

  return (
    <div>
      <Card>
        <Space style={{ marginBottom: 24 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/quality/inspections')}>返回</Button>
          <Title level={4} style={{ margin: 0 }}>{isEdit ? '编辑检验记录' : '新建质量检验'}</Title>
        </Space>

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {/* 扫码区域 */}
          <Card size="small" style={{ marginBottom: 16, backgroundColor: '#f6f8fa' }}>
            <Row gutter={16} align="middle">
              <Col><BarcodeOutlined style={{ fontSize: 24, color: '#1890ff' }} /></Col>
              <Col flex="auto">
                <Input size="large" placeholder="扫码自动带出物料信息，或手动输入" />
              </Col>
              <Col><Button icon={<CameraOutlined />}>拍照扫描</Button></Col>
            </Row>
          </Card>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="inspection_number" label="检验单号" rules={[{ required: true }]}>
                <Input placeholder="自动生成" />
              </Form.Item>
              <Form.Item name="order_number" label="关联单号"><Input placeholder="采购单号/工单号" /></Form.Item>
              <Form.Item name="material_code" label="物料编码" rules={[{ required: true }]}><Input placeholder="扫码或输入" /></Form.Item>
              <Form.Item name="material_name" label="物料名称"><Input disabled /></Form.Item>
              <Form.Item name="supplier" label="供应商"><Input /></Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="batch_number" label="批次号"><Input placeholder="批次号/生产日期" /></Form.Item>
              <Form.Item name="quantity" label="来料数量" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
              <Form.Item name="inspection_type" label="检验类型" rules={[{ required: true }]}>
                <Select>
                  <Option value="INCOMING">来料检验(IQC)</Option>
                  <Option value="IN_PROCESS">制程检验(IPQC)</Option>
                  <Option value="FINAL">出货检验(OQC)</Option>
                </Select>
              </Form.Item>
              <Form.Item name="inspector" label="检验员"><Input placeholder="当前用户" /></Form.Item>
              <Form.Item name="sample_size" label="抽检数量"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
            </Col>
          </Row>

          <Divider />

          {/* 不良记录表格 */}
          <Title level={5}>不良记录</Title>
          <Table
            columns={defectColumns}
            dataSource={defectItems}
            rowKey="key"
            pagination={false}
            footer={() => (
              <Button type="dashed" icon={<PlusOutlined />} onClick={addDefectItem} block>
                添加不良记录
              </Button>
            )}
          />

          <Divider />

          {/* 图片上传 */}
          <Title level={5}>检验图片</Title>
          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon"><UploadOutlined /></p>
            <p>点击或拖拽图片到此区域上传</p>
            <p>支持 JPG/PNG 格式，每张不超过 5MB</p>
          </Dragger>

          <Divider />

          {/* 判定结果 */}
          <Card size="small" style={{ backgroundColor: '#f6f8fa', marginBottom: 16 }}>
            <Row gutter={24} align="middle">
              <Col span={6}>
                <Form.Item name="result" label="判定结果" rules={[{ required: true }]} style={{ margin: 0 }}>
                  <Select size="large">
                    <Option value="PASS"><Space><CheckCircleOutlined style={{ color: '#52c41a' }} />合格</Space></Option>
                    <Option value="FAIL"><Space><CloseCircleOutlined style={{ color: '#f5222d' }} />不合格</Space></Option>
                    <Option value="CONDITIONAL">让步接收</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={18}>
                <Form.Item name="notes" label="备注" style={{ margin: 0 }}>
                  <Input placeholder="补充说明" />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => navigate('/quality/inspections')}>取消</Button>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting} size="large">
                {isEdit ? '更新检验' : '提交检验'}
              </Button>
            </Space>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default QualityInspectionForm;
