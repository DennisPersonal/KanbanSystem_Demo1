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
  Avatar,
  Badge,
  Modal,
  Form,
  Switch,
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
  UserOutlined,
  TeamOutlined,
  LockOutlined,
  UnlockOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import type { User } from '../../types';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

// 模拟数据
const mockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    full_name: '系统管理员',
    email: 'admin@mes-system.com',
    phone: '13800138000',
    role: 'admin',
    department: '信息技术部',
    position: '系统管理员',
    status: 'ACTIVE',
    last_login: '2026-04-22 15:30:00',
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-04-22 10:00:00',
  },
  {
    id: 2,
    username: 'manager1',
    full_name: '生产经理',
    email: 'manager1@mes-system.com',
    phone: '13800138001',
    role: 'manager',
    department: '生产部',
    position: '生产经理',
    status: 'ACTIVE',
    last_login: '2026-04-22 14:20:00',
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-04-22 09:30:00',
  },
  {
    id: 3,
    username: 'operator1',
    full_name: '操作员张三',
    email: 'operator1@mes-system.com',
    phone: '13800138002',
    role: 'operator',
    department: '生产部',
    position: '生产操作员',
    status: 'ACTIVE',
    last_login: '2026-04-22 13:45:00',
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-04-22 08:15:00',
  },
  {
    id: 4,
    username: 'quality1',
    full_name: '质检员李四',
    email: 'quality1@mes-system.com',
    phone: '13800138003',
    role: 'quality',
    department: '质量部',
    position: '质量检验员',
    status: 'ACTIVE',
    last_login: '2026-04-22 12:30:00',
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-04-22 11:20:00',
  },
  {
    id: 5,
    username: 'inventory1',
    full_name: '库存管理员',
    email: 'inventory1@mes-system.com',
    phone: '13800138004',
    role: 'inventory',
    department: '仓储部',
    position: '库存管理员',
    status: 'INACTIVE',
    last_login: '2026-04-20 16:00:00',
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-04-21 10:00:00',
  },
  {
    id: 6,
    username: 'viewer1',
    full_name: '查看员王五',
    email: 'viewer1@mes-system.com',
    phone: '13800138005',
    role: 'viewer',
    department: '管理层',
    position: '数据查看员',
    status: 'ACTIVE',
    last_login: '2026-04-22 11:15:00',
    created_at: '2026-01-01 00:00:00',
    updated_at: '2026-04-22 10:30:00',
  },
];

const UserList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 本地状态
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [passwordForm] = Form.useForm();
  const [roleForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // 计算统计信息
  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'ACTIVE').length,
    inactive: users.filter(u => u.status === 'INACTIVE').length,
    admin: users.filter(u => u.role === 'admin').length,
    manager: users.filter(u => u.role === 'manager').length,
    operator: users.filter(u => u.role === 'operator').length,
    quality: users.filter(u => u.role === 'quality').length,
    inventory: users.filter(u => u.role === 'inventory').length,
    viewer: users.filter(u => u.role === 'viewer').length,
  };

  // 初始化加载数据
  useEffect(() => {
    loadUsers();
  }, [currentPage, pageSize, roleFilter, statusFilter, departmentFilter]);

  // 加载用户数据
  const loadUsers = () => {
    setLoading(true);
    // 模拟API调用
    setTimeout(() => {
      let filtered = [...mockUsers];
      
      if (searchText) {
        filtered = filtered.filter(u => 
          u.username.includes(searchText) ||
          u.full_name.includes(searchText) ||
          u.email.includes(searchText) ||
          u.phone.includes(searchText)
        );
      }
      
      if (roleFilter !== 'all') {
        filtered = filtered.filter(u => u.role === roleFilter);
      }
      
      if (statusFilter !== 'all') {
        filtered = filtered.filter(u => u.status === statusFilter);
      }
      
      if (departmentFilter !== 'all') {
        filtered = filtered.filter(u => u.department === departmentFilter);
      }
      
      setUsers(filtered);
      setLoading(false);
    }, 500);
  };

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
    loadUsers();
  };

  // 处理角色过滤
  const handleRoleFilter = (value: string) => {
    setRoleFilter(value);
    setCurrentPage(1);
  };

  // 处理状态过滤
  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 处理部门过滤
  const handleDepartmentFilter = (value: string) => {
    setDepartmentFilter(value);
    setCurrentPage(1);
  };

  // 处理删除
  const handleDelete = async (id: number) => {
    try {
      // 模拟删除
      setUsers(users.filter(u => u.id !== id));
      message.success('删除成功');
    } catch (error: any) {
      message.error(error || '删除失败');
    }
  };

  // 处理状态切换
  const handleStatusToggle = async (id: number, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      // 模拟更新
      setUsers(users.map(u => 
        u.id === id ? { ...u, status: newStatus } : u
      ));
      message.success(`用户已${newStatus === 'ACTIVE' ? '启用' : '禁用'}`);
    } catch (error) {
      message.error('状态更新失败');
    }
  };

  // 处理重置密码
  const handleResetPassword = (user: User) => {
    setSelectedUser(user);
    passwordForm.setFieldsValue({
      new_password: '',
      confirm_password: '',
    });
    setPasswordModalVisible(true);
  };

  // 处理修改角色
  const handleChangeRole = (user: User) => {
    setSelectedUser(user);
    roleForm.setFieldsValue({
      role: user.role,
    });
    setRoleModalVisible(true);
  };

  // 提交密码重置
  const handlePasswordSubmit = async (values: any) => {
    if (values.new_password !== values.confirm_password) {
      message.error('两次输入的密码不一致');
      return;
    }
    
    try {
      // 模拟密码重置
      message.success('密码重置成功');
      setPasswordModalVisible(false);
      passwordForm.resetFields();
    } catch (error) {
      message.error('密码重置失败');
    }
  };

  // 提交角色修改
  const handleRoleSubmit = async (values: any) => {
    try {
      // 模拟角色修改
      if (selectedUser) {
        setUsers(users.map(u => 
          u.id === selectedUser.id ? { ...u, role: values.role } : u
        ));
      }
      message.success('角色修改成功');
      setRoleModalVisible(false);
      roleForm.resetFields();
    } catch (error) {
      message.error('角色修改失败');
    }
  };

  // 导出数据
  const handleExport = () => {
    message.success('导出功能开发中...');
  };

  // 角色选项
  const roleOptions = [
    { value: 'admin', label: '系统管理员', color: 'red' },
    { value: 'manager', label: '经理', color: 'orange' },
    { value: 'operator', label: '操作员', color: 'green' },
    { value: 'quality', label: '质检员', color: 'blue' },
    { value: 'inventory', label: '库存管理员', color: 'purple' },
    { value: 'viewer', label: '查看员', color: 'cyan' },
  ];

  // 状态选项
  const statusOptions = [
    { value: 'ACTIVE', label: '启用', color: 'green' },
    { value: 'INACTIVE', label: '禁用', color: 'red' },
  ];

  // 部门选项
  const departmentOptions = Array.from(
    new Set(mockUsers.map(u => u.department).filter(Boolean))
  ).map(department => ({ value: department, label: department }));

  // 表格列定义
  const columns: ColumnsType<User> = [
    {
      title: '用户信息',
      key: 'user_info',
      width: 200,
      fixed: 'left',
      render: (_, record) => (
        <Space>
          <Avatar size="large" icon={<UserOutlined />} />
          <div>
            <Text strong style={{ display: 'block' }}>{record.full_name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              @{record.username}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: '联系方式',
      key: 'contact',
      width: 180,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Space size="small">
            <MailOutlined style={{ color: '#666' }} />
            <Text style={{ fontSize: 12 }}>{record.email}</Text>
          </Space>
          <Space size="small">
            <PhoneOutlined style={{ color: '#666' }} />
            <Text style={{ fontSize: 12 }}>{record.phone}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: '部门职位',
      key: 'department_position',
      width: 150,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text>{record.department}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.position}
          </Text>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: (role) => {
        const config = roleOptions.find(opt => opt.value === role) || 
                      { label: '未知', color: 'default' };
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status, record) => (
        <Space>
          <Switch
            checked={status === 'ACTIVE'}
            onChange={() => handleStatusToggle(record.id, status)}
            checkedChildren="启用"
            unCheckedChildren="禁用"
          />
          <Tag color={status === 'ACTIVE' ? 'green' : 'red'}>
            {status === 'ACTIVE' ? '启用' : '禁用'}
          </Tag>
        </Space>
      ),
    },
    {
      title: '最后登录',
      dataIndex: 'last_login',
      key: 'last_login',
      width: 150,
      render: (text) => text ? new Date(text).toLocaleString('zh-CN') : '从未登录',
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
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/users/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => navigate(`/users/${record.id}/edit`)}
            />
          </Tooltip>
          <Tooltip title="重置密码">
            <Button
              type="text"
              icon={<LockOutlined />}
              onClick={() => handleResetPassword(record)}
            />
          </Tooltip>
          <Tooltip title="修改角色">
            <Button
              type="text"
              icon={<SafetyCertificateOutlined />}
              onClick={() => handleChangeRole(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Popconfirm
              title="确定要删除这个用户吗？"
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
                title="用户总数"
                value={stats.total}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="启用用户"
                value={stats.active}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="管理员"
                value={stats.admin}
                prefix={<SafetyCertificateOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card size="small">
              <Statistic
                title="操作员"
                value={stats.operator}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* 操作栏 */}
      <Card
        title={
          <Space>
            <TeamOutlined />
            <span>用户管理</span>
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadUsers}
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
              onClick={() => navigate('/users/add')}
            >
              新增用户
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={6}>
            <Search
              placeholder="搜索用户名、姓名、邮箱..."
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={handleSearch}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} md={4}>
            <Select
              placeholder="角色筛选"
              style={{ width: '100%' }}
              value={roleFilter}
              onChange={handleRoleFilter}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="all">全部角色</Option>
              {roleOptions.map(opt => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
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
              placeholder="部门筛选"
              style={{ width: '100%' }}
              value={departmentFilter}
              onChange={handleDepartmentFilter}
              suffixIcon={<FilterOutlined />}
              allowClear
            >
              <Option value="all">全部部门</Option>
              {departmentOptions.map(opt => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={6} style={{ textAlign: 'right' }}>
            <Space>
              <Text type="secondary">
                共 {users.length} 条记录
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
        <Table<User>
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            current: currentPage,
            pageSize,
            total: users.length,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1500 }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 重置密码模态框 */}
      <Modal
        title="重置密码"
        open={passwordModalVisible}
        onCancel={() => setPasswordModalVisible(false)}
        onOk={() => passwordForm.submit()}
        width={500}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordSubmit}
        >
          <Form.Item label="用户名">
            <Input value={selectedUser?.username} disabled />
          </Form.Item>
          <Form.Item label="姓名">
            <Input value={selectedUser?.full_name} disabled />
          </Form.Item>
          <Form.Item
            label="新密码"
            name="new_password"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码长度至少6位' },
            ]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item
            label="确认密码"
            name="confirm_password"
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('new_password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入密码" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 修改角色模态框 */}
      <Modal
        title="修改角色"
        open={roleModalVisible}
        onCancel={() => setRoleModalVisible(false)}
        onOk={() => roleForm.submit()}
        width={500}
      >
        <Form
          form={roleForm}
          layout="vertical"
          onFinish={handleRoleSubmit}
        >
          <Form.Item label="用户名">
            <Input value={selectedUser?.username} disabled />
          </Form.Item>
          <Form.Item label="姓名">
            <Input value={selectedUser?.full_name} disabled />
          </Form.Item>
          <Form.Item
            label="角色"
            name="role"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              {roleOptions.map(opt => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="当前部门">
            <Input value={selectedUser?.department} disabled />
          </Form.Item>
          <Form.Item label="当前职位">
            <Input value={selectedUser?.position} disabled />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserList;