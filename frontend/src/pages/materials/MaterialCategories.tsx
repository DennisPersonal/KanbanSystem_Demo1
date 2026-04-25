import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  Modal,
  Form,
  Tag,
  message,
  Popconfirm,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  AppstoreOutlined,
  FolderOutlined,
  FileOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface MaterialCategory {
  id: number;
  category_name: string;
  category_code: string;
  description: string;
  material_count: number;
  total_stock: number;
  status: 'active' | 'inactive';
  created_at: string;
}

const MaterialCategories: React.FC = () => {
  const [categories, setCategories] = useState<MaterialCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MaterialCategory | null>(null);
  const [form] = Form.useForm();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      // TODO: 对接后端API
      // const result = await api.material.getMaterialCategories({ search: searchText });
      // 模拟数据
      const mockData: MaterialCategory[] = [
        { id: 1, category_name: '电子元器件', category_code: 'CAT-ELEC', description: '电阻、电容、IC等电子元件', material_count: 156, total_stock: 45800, status: 'active', created_at: '2026-01-15' },
        { id: 2, category_name: '五金件', category_code: 'CAT-MTL', description: '螺丝、螺母、垫片等金属件', material_count: 89, total_stock: 123000, status: 'active', created_at: '2026-01-15' },
        { id: 3, category_name: '塑胶件', category_code: 'CAT-PLS', description: '注塑件、密封件等塑料件', material_count: 67, total_stock: 67800, status: 'active', created_at: '2026-01-15' },
        { id: 4, category_name: '包装材料', category_code: 'CAT-PKG', description: '纸箱、泡沫、胶带等包装用品', material_count: 45, total_stock: 25600, status: 'active', created_at: '2026-01-15' },
        { id: 5, category_name: '线缆线束', category_code: 'CAT-CBL', description: '电线、排线、连接线等', material_count: 78, total_stock: 34500, status: 'active', created_at: '2026-01-15' },
        { id: 6, category_name: '化工辅料', category_code: 'CAT-CHEM', description: '胶水、清洗剂、润滑油等', material_count: 34, total_stock: 8900, status: 'inactive', created_at: '2026-01-15' },
        { id: 7, category_name: '标准件', category_code: 'CAT-STD', description: '轴承、弹簧、密封圈等标准件', material_count: 92, total_stock: 89200, status: 'active', created_at: '2026-01-15' },
        { id: 8, category_name: '光学器件', category_code: 'CAT-OPT', description: '透镜、反射镜、光纤等', material_count: 23, total_stock: 5600, status: 'active', created_at: '2026-01-15' },
      ];
      if (searchText) {
        const filtered = mockData.filter(c => 
          c.category_name.includes(searchText) || 
          c.category_code.includes(searchText) ||
          c.description.includes(searchText)
        );
        setCategories(filtered);
      } else {
        setCategories(mockData);
      }
    } catch (error) {
      message.error('获取分类列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [searchText]);

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (category: MaterialCategory) => {
    setEditingCategory(category);
    form.setFieldsValue(category);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      // TODO: 对接后端API
      message.success('删除成功');
      fetchCategories();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingCategory) {
        // TODO: 对接后端API
        message.success('更新成功');
      } else {
        // TODO: 对接后端API
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingCategory(null);
      fetchCategories();
    } catch (error) {
      message.error(editingCategory ? '更新失败' : '创建失败');
    }
  };

  const columns: ColumnsType<MaterialCategory> = [
    {
      title: '分类编号',
      dataIndex: 'category_code',
      key: 'category_code',
      width: 130,
      render: (text) => <Text code>{text}</Text>,
    },
    {
      title: '分类名称',
      dataIndex: 'category_name',
      key: 'category_name',
      width: 150,
      render: (text) => (
        <Space>
          <FolderOutlined style={{ color: '#1890ff' }} />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 250,
      ellipsis: true,
    },
    {
      title: '物料数量',
      dataIndex: 'material_count',
      key: 'material_count',
      width: 100,
      sorter: (a, b) => a.material_count - b.material_count,
      render: (count) => (
        <Space>
          <FileOutlined />
          <Text>{count} 种</Text>
        </Space>
      ),
    },
    {
      title: '库存总量',
      dataIndex: 'total_stock',
      key: 'total_stock',
      width: 120,
      sorter: (a, b) => a.total_stock - b.total_stock,
      render: (stock) => (
        <Space>
          <InboxOutlined />
          <Text>{stock.toLocaleString()} 件</Text>
        </Space>
      ),
    },
    {
      title: '占比',
      key: 'percentage',
      width: 150,
      render: (_, record) => {
        const total = categories.reduce((s, c) => s + c.material_count, 0);
        const pct = Math.round((record.material_count / total) * 100);
        return (
          <div>
            <Progress percent={pct} size="small" strokeColor="#1890ff" />
          </div>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 110,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑分类">
            <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Popconfirm
            title="确定要删除此分类吗？"
            description="删除后该分类下的物料将变为未分类"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const totalMaterials = categories.reduce((s, c) => s + c.material_count, 0);
  const totalStock = categories.reduce((s, c) => s + c.total_stock, 0);
  const activeCount = categories.filter(c => c.status === 'active').length;

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="分类总数"
              value={categories.length}
              prefix={<FolderOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="启用分类"
              value={activeCount}
              suffix={`/ ${categories.length}`}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="物料总数"
              value={totalMaterials}
              suffix="种"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card size="small">
            <Statistic
              title="库存总量"
              value={totalStock.toLocaleString()}
              suffix="件"
              valueStyle={{ color: '#13c2c2' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <AppstoreOutlined />
            <span>物料分类管理</span>
          </Space>
        }
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchCategories} loading={loading}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              新增分类
            </Button>
          </Space>
        }
      >
        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索分类名称、编号或描述..."
            allowClear
            enterButton={<SearchOutlined />}
            style={{ width: 320 }}
            onSearch={handleSearch}
          />
        </div>

        <Table
          columns={columns}
          dataSource={categories}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingCategory ? '编辑物料分类' : '新增物料分类'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setEditingCategory(null);
        }}
        width={520}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'active' }}
        >
          <Form.Item
            name="category_code"
            label="分类编号"
            rules={[{ required: true, message: '请输入分类编号' }]}
          >
            <Input placeholder="如：CAT-ELEC" />
          </Form.Item>

          <Form.Item
            name="category_name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="如：电子元器件" />
          </Form.Item>

          <Form.Item
            name="description"
            label="分类描述"
          >
            <Input.TextArea placeholder="请输入分类描述" rows={3} />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
          >
            <Select>
              <Select.Option value="active">启用</Select.Option>
              <Select.Option value="inactive">停用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MaterialCategories;
