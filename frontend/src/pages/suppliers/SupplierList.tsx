import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Input,
  Card,
  Tag,
  Modal,
  Form,
  Select,
  InputNumber,
  DatePicker,
  message,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { supplierApi } from '../../api';
import type { Supplier } from '../../types';

const { Search } = Input;
const { Option } = Select;

const SupplierList: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [form] = Form.useForm();

  // 获取供应商列表
  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const result = await supplierApi.getSuppliers({
        search: searchText || undefined,
      });
      setSuppliers((result as any)?.items || []);
    } catch (error) {
      message.error('获取供应商列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, [searchText]);

  // 表格列定义
  const columns: ColumnsType<Supplier> = [
    {
      title: '供应商编号',
      dataIndex: 'supplier_code',
      key: 'supplier_code',
      width: 120,
    },
    {
      title: '供应商名称',
      dataIndex: 'supplier_name',
      key: 'supplier_name',
      width: 200,
    },
    {
      title: '联系人',
      dataIndex: 'contact_person',
      key: 'contact_person',
      width: 120,
    },
    {
      title: '联系电话',
      dataIndex: 'contact_phone',
      key: 'contact_phone',
      width: 150,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 180,
    },
    {
      title: '供应物料',
      dataIndex: 'materialCount',
      key: 'materialCount',
      width: 100,
      render: (count) => `${count || 0} 种`,
    },
    {
      title: '评级',
      dataIndex: 'rating',
      key: 'rating',
      width: 100,
      render: (rating) => {
        let color = 'default';
        let text = '未评级';
        
        if (rating >= 4.5) {
          color = 'success';
          text = 'A级';
        } else if (rating >= 3.5) {
          color = 'warning';
          text = 'B级';
        } else if (rating >= 2.5) {
          color = 'processing';
          text = 'C级';
        } else if (rating > 0) {
          color = 'error';
          text = 'D级';
        }
        
        return <Tag color={color}>{text} ({rating || 0})</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'active' ? 'success' : 'error'}>
          {status === 'active' ? '正常' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个供应商吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 搜索处理
  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  // 查看供应商详情
  const handleView = (supplier: Supplier) => {
    // 跳转到详情页面
    window.location.href = `/suppliers/${supplier.id}`;
  };

  // 编辑供应商
  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    form.setFieldsValue({
      ...supplier,
      established_date: supplier.established_date ? dayjs(supplier.established_date) : null,
    });
    setModalVisible(true);
  };

  // 删除供应商
  const handleDelete = async (id: number) => {
    try {
      await supplierApi.deleteSupplier(id);
      message.success('删除成功');
      fetchSuppliers();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 提交表单
  const handleSubmit = async (values: any) => {
    try {
      if (editingSupplier) {
        // 更新供应商
        await supplierApi.updateSupplier(editingSupplier.id, {
          ...values,
          established_date: values.established_date?.format('YYYY-MM-DD'),
        });
        message.success('更新成功');
      } else {
        // 创建供应商
        await supplierApi.createSupplier({
          ...values,
          established_date: values.established_date?.format('YYYY-MM-DD'),
        });
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingSupplier(null);
      fetchSuppliers();
    } catch (error) {
      message.error(editingSupplier ? '更新失败' : '创建失败');
    }
  };

  // 新建供应商
  const handleCreate = () => {
    setEditingSupplier(null);
    form.resetFields();
    setModalVisible(true);
  };

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Search
            placeholder="搜索供应商名称、编号或联系人"
            allowClear
            enterButton={<SearchOutlined />}
            style={{ width: 300 }}
            onSearch={handleSearch}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建供应商
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={suppliers}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      {/* 供应商表单模态框 */}
      <Modal
        title={editingSupplier ? '编辑供应商' : '新建供应商'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setEditingSupplier(null);
        }}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            status: 'active',
            rating: 3.0,
          }}
        >
          <Form.Item
            name="supplier_code"
            label="供应商编号"
            rules={[{ required: true, message: '请输入供应商编号' }]}
          >
            <Input placeholder="如：SUP-001" />
          </Form.Item>

          <Form.Item
            name="supplier_name"
            label="供应商名称"
            rules={[{ required: true, message: '请输入供应商名称' }]}
          >
            <Input placeholder="请输入供应商全称" />
          </Form.Item>

          <Form.Item
            name="contact_person"
            label="联系人"
            rules={[{ required: true, message: '请输入联系人' }]}
          >
            <Input placeholder="请输入联系人姓名" />
          </Form.Item>

          <Form.Item
            name="contact_phone"
            label="联系电话"
            rules={[
              { required: true, message: '请输入联系电话' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码' },
            ]}
          >
            <Input placeholder="请输入手机号码" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入正确的邮箱格式' },
            ]}
          >
            <Input placeholder="请输入邮箱地址" />
          </Form.Item>

          <Form.Item
            name="address"
            label="地址"
            rules={[{ required: true, message: '请输入地址' }]}
          >
            <Input.TextArea placeholder="请输入详细地址" rows={2} />
          </Form.Item>

          <Form.Item
            name="established_date"
            label="成立日期"
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="rating"
            label="初始评级"
          >
            <InputNumber
              min={0}
              max={5}
              step={0.1}
              style={{ width: '100%' }}
              placeholder="请输入0-5之间的评分"
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
          >
            <Select>
              <Option value="active">正常</Option>
              <Option value="inactive">停用</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="备注"
          >
            <Input.TextArea placeholder="请输入备注信息" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SupplierList;