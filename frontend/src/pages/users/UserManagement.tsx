import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Tag,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Tooltip,
  Modal,
  Form,
  Select,
  DatePicker,
  Popconfirm,
  Descriptions,
  Switch,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserOutlined,
  LockOutlined,
  TeamOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface UserRecord {
  id: number;
  username: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  position: string;
  is_active: boolean;
  last_login: string;
  created_at: string;
}

const UserManagement: React.FC = () => {
  const [data, setData] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: UserRecord[] = [
        { id: 1, username: 'admin', full_name: '系统管理员', email: 'admin@factory.com', phone: '13800000001', role: 'admin', department: 'IT部', position: '系统管理员', is_active: true, last_login: '2026-04-23 18:30', created_at: '2026-01-01' },
        { id: 2, username: 'manager', full_name: '李经理', email: 'manager@factory.com', phone: '13800000002', role: 'manager', department: '生产部', position: '生产经理', is_active: true, last_login: '2026-04-23 16:20', created_at: '2026-01-15' },
        { id: 3, username: 'zhangsan', full_name: '张三', email: 'zhangsan@factory.com', phone: '13800000003', role: 'operator', department: '生产部', position: '班组长', is_active: true, last_login: '2026-04-23 08:10', created_at: '2026-02-01' },
        { id: 4, username: 'lisi', full_name: '李四', email: 'lisi@factory.com', phone: '13800000004', role: 'qc', department: '品质部', position: '品质主管', is_active: true, last_login: '2026-04-22 17:45', created_at: '2026-02-01' },
        { id: 5, username: 'wangwu', full_name: '王五', email: 'wangwu@factory.com', phone: '13800000005', role: 'warehouse', department: '仓储部', position: '仓管员', is_active: true, last_login: '2026-04-23 07:30', created_at: '2026-03-01' },
        { id: 6, username: 'zhaoliu', full_name: '赵六', email: 'zhaoliu@factory.com', phone: '13800000006', role: 'operator', department: '生产部', position: '操作工', is_active: false, last_login: '2026-04-10', created_at: '2026-03-15' },
        { id: 7, username: 'qianqi', full_name: '钱七', email: 'qianqi@factory.com', phone: '13800000007', role: 'planner', department: 'PMC部', position: '计划员', is_active: true, last_login: '2026-04-22 14:00', created_at: '2026-03-20' },
      ];

      let filtered = mockData;
      if (searchText) filtered = mockData.filter(d => d.username.includes(searchText) || d.full_name.includes(searchText) || d.department.includes(searchText));
      setData(filtered);
    } catch (error) {
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [searchText]);

  const getRoleTag = (role: string) => {
    const map: Record<string, { color: string; text: string }> = {
      admin: { color: '#f50', text: '管理员' },
      manager: { color: 'error', text: '经理' },
      qc: { color: 'blue', text: '质检员' },
      operator: { color: 'purple', text: '操作工' },
      warehouse: { color: 'orange', text: '仓管员' },
      planner: { color: 'cyan', text: '计划员' },
    };
    return <Tag color={map[role]?.color}>{map[role]?.text}</Tag>;
  };

  const columns: ColumnsType<UserRecord> = [
    { title: '用户名', dataIndex: 'username', key: 'username', width: 100, render: (t) => <Text strong>{t}</Text> },
    { title: '姓名', dataIndex: 'full_name', key: 'full_name', width: 120 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
    { title: '手机', dataIndex: 'phone', key: 'phone', width: 130 },
    { title: '角色', dataIndex: 'role', key: 'role', width: 90, render: (r) => getRoleTag(r) },
    { title: '部门', dataIndex: 'department', key: 'department', width: 100 },
    { title: '职位', dataIndex: 'position', key: 'position', width: 100 },
    {
      title: '状态', dataIndex: 'is_active', key: 'is_active', width: 70,
      render: (a) => <Tag color={a ? 'success' : 'default'}>{a ? '启用' : '停用'}</Tag>,
    },
    { title: '最后登录', dataIndex: 'last_login', key: 'last_login', width: 150 },
    {
      title: '操作', key: 'action', width: 180,
      render: (_, r) => (
        <Space>
          <Tooltip title="查看"><Button type="text" icon={<EyeOutlined />} onClick={() => { setSelectedUser(r); setDetailVisible(true); }} /></Tooltip>
          <Tooltip title="编辑"><Button type="text" icon={<EditOutlined />} onClick={() => { setEditingUser(r); form.setFieldsValue(r); setModalVisible(true); }} /></Tooltip>
          <Popconfirm title={r.is_active ? '确定停用此用户？' : '确定启用此用户？'} onConfirm={() => message.success(r.is_active ? '已停用' : '已启用')}>
            <Switch size="small" checked={r.is_active} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="用户总数" value={data.length} prefix={<UserOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="启用" value={data.filter(d => d.is_active).length} prefix={<TeamOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="停用" value={data.filter(d => !d.is_active).length} prefix={<LockOutlined />} valueStyle={{ color: '#f5222d' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="角色数" value={new Set(data.map(d => d.role)).size} prefix={<SafetyOutlined />} /></Card></Col>
      </Row>

      <Card
        title={<Space><UserOutlined />用户管理</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索用户名、姓名、部门..." allowClear enterButton={<SearchOutlined />} style={{ width: 280 }} onSearch={setSearchText} />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingUser(null); form.resetFields(); setModalVisible(true); }}>新增用户</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1300 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => { setModalVisible(false); form.resetFields(); setEditingUser(null); }}
        width={500}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={() => { message.success(editingUser ? '更新成功' : '创建成功'); setModalVisible(false); }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true }]}><Input disabled={!!editingUser} /></Form.Item>
          {!editingUser && <Form.Item name="password" label="密码" rules={[{ required: true }]}><Input.Password /></Form.Item>}
          <Form.Item name="full_name" label="姓名"><Input /></Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="phone" label="手机"><Input /></Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true }]}>
            <Select>
              <Option value="admin">管理员</Option>
              <Option value="manager">经理</Option>
              <Option value="qc">质检员</Option>
              <Option value="operator">操作工</Option>
              <Option value="warehouse">仓管员</Option>
              <Option value="planner">计划员</Option>
            </Select>
          </Form.Item>
          <Form.Item name="department" label="部门"><Input /></Form.Item>
          <Form.Item name="position" label="职位"><Input /></Form.Item>
        </Form>
      </Modal>

      <Modal title="用户详情" open={detailVisible} onCancel={() => { setDetailVisible(false); setSelectedUser(null); }} footer={null} width={500}>
        {selectedUser && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="用户名">{selectedUser.username}</Descriptions.Item>
            <Descriptions.Item label="姓名">{selectedUser.full_name}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{selectedUser.email}</Descriptions.Item>
            <Descriptions.Item label="手机">{selectedUser.phone}</Descriptions.Item>
            <Descriptions.Item label="角色">{getRoleTag(selectedUser.role)}</Descriptions.Item>
            <Descriptions.Item label="状态"><Tag color={selectedUser.is_active ? 'success' : 'default'}>{selectedUser.is_active ? '启用' : '停用'}</Tag></Descriptions.Item>
            <Descriptions.Item label="部门">{selectedUser.department}</Descriptions.Item>
            <Descriptions.Item label="职位">{selectedUser.position}</Descriptions.Item>
            <Descriptions.Item label="最后登录">{selectedUser.last_login}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{selectedUser.created_at}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default UserManagement;
