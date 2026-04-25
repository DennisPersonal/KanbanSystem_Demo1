import React, { useState } from 'react';
import {
  Card,
  Descriptions,
  Typography,
  Space,
  Button,
  Avatar,
  Divider,
  Tag,
  message,
  Form,
  Input,
  Row,
  Col,
  Tabs,
  List,
  Badge,
} from 'antd';
import {
  UserOutlined,
  EditOutlined,
  LockOutlined,
  BellOutlined,
  SafetyOutlined,
  LogoutOutlined,
  CalendarOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  SaveOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const Profile: React.FC = () => {
  const [form] = Form.useForm();
  const [editing, setEditing] = useState(false);

  const userInfo = {
    username: 'admin',
    full_name: '系统管理员',
    email: 'admin@factory.com',
    phone: '13800000001',
    department: 'IT部',
    position: '系统管理员',
    role: '管理员',
    last_login: '2026-04-23 22:15:30',
    created_at: '2026-01-01',
  };

  const recentActivity = [
    { action: '修改系统设置', time: '2026-04-23 22:00', status: 'success' },
    { action: '重置用户密码', time: '2026-04-23 20:30', status: 'success' },
    { action: '查看操作日志', time: '2026-04-23 19:00', status: 'success' },
    { action: '登录系统', time: '2026-04-23 09:00', status: 'success' },
  ];

  return (
    <Row gutter={16}>
      <Col span={8}>
        <Card style={{ textAlign: 'center' }}>
          <Avatar size={96} icon={<UserOutlined />} style={{ backgroundColor: '#1890ff', marginBottom: 16 }} />
          <Title level={4}>{userInfo.full_name}</Title>
          <Tag color="blue">{userInfo.role}</Tag>
          <div style={{ margin: '8px 0' }}>
            <Text type="secondary">{userInfo.department} - {userInfo.position}</Text>
          </div>
          <Divider />
          <Space direction="vertical" style={{ width: '100%' }}>
            <div><MailOutlined /> {userInfo.email}</div>
            <div><PhoneOutlined /> {userInfo.phone}</div>
            <div><CalendarOutlined /> 加入于 {userInfo.created_at}</div>
          </Space>
        </Card>
      </Col>

      <Col span={16}>
        <Card
          title={<Space><UserOutlined />个人信息</Space>}
          extra={
            <Button type={editing ? 'primary' : 'default'} icon={editing ? <SaveOutlined /> : <EditOutlined />}
              onClick={() => {
                if (editing) message.success('信息已更新');
                setEditing(!editing);
              }}>
              {editing ? '保存' : '编辑'}
            </Button>
          }
        >
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="用户名">{editing ? <Input defaultValue={userInfo.username} /> : userInfo.username}</Descriptions.Item>
            <Descriptions.Item label="姓名">{editing ? <Input defaultValue={userInfo.full_name} /> : userInfo.full_name}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{editing ? <Input defaultValue={userInfo.email} /> : userInfo.email}</Descriptions.Item>
            <Descriptions.Item label="手机">{editing ? <Input defaultValue={userInfo.phone} /> : userInfo.phone}</Descriptions.Item>
            <Descriptions.Item label="部门">{userInfo.department}</Descriptions.Item>
            <Descriptions.Item label="职位">{userInfo.position}</Descriptions.Item>
            <Descriptions.Item label="角色">{userInfo.role}</Descriptions.Item>
            <Descriptions.Item label="最后登录">{userInfo.last_login}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title={<Space><SafetyOutlined />安全设置</Space>} style={{ marginTop: 16 }}>
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space><LockOutlined /> <Text strong>登录密码</Text></Space>
              <Button size="small" icon={<EditOutlined />} onClick={() => message.success('修改密码弹窗')}>修改</Button>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space><BellOutlined /> <Text strong>通知偏好</Text></Space>
              <Button size="small" icon={<EditOutlined />} onClick={() => message.success('通知设置弹窗')}>配置</Button>
            </div>
          </Space>
        </Card>

        <Card title={<Space><CalendarOutlined />最近操作</Space>} style={{ marginTop: 16 }}>
          <List
            dataSource={recentActivity}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  title={item.action}
                  description={item.time}
                />
                <Badge status={item.status === 'success' ? 'success' : 'processing'} />
              </List.Item>
            )}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default Profile;
