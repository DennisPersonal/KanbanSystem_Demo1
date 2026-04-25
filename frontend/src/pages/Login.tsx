import React, { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Image } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { login } from '@/store/slices/authSlice'
import { AppDispatch } from '@/store'
import { LoginRequest } from '@/types'

const { Title, Text } = Typography

const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: LoginRequest) => {
    setLoading(true)
    // 清理所有旧token，确保干净的登录状态
    localStorage.removeItem('token');
    localStorage.removeItem('mes_token');
    localStorage.removeItem('user');
    localStorage.removeItem('mes_user');
    try {
      await dispatch(login(values)).unwrap()
      message.success('登录成功')
      navigate('/')
    } catch (error: any) {
      message.error(error || '登录失败，请检查用户名和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        }}
        bodyStyle={{ padding: 40 }}
      >
        {/* Logo和标题 */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 80,
            height: 80,
            margin: '0 auto 16px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1890ff 0%, #52c41a 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 32,
            fontWeight: 'bold',
          }}>
            MES
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            制造执行系统
          </Title>
          <Text type="secondary">欢迎回来，请登录您的账户</Text>
        </div>

        {/* 登录表单 */}
        <Form
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名至少3个字符' },
              { max: 20, message: '用户名最多20个字符' },
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              placeholder="用户名"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6个字符' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#1890ff' }} />}
              placeholder="密码"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
              style={{ height: 48, fontSize: 16 }}
            >
              登录
            </Button>
          </Form.Item>

          {/* 默认账号提示 */}
          <div style={{
            marginTop: 24,
            padding: 16,
            background: '#f6ffed',
            border: '1px solid #b7eb8f',
            borderRadius: 6,
            fontSize: 13,
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: 4 }}>测试账号</div>
            <div>用户名: admin</div>
            <div>密码: admin123</div>
          </div>

          {/* 版权信息 */}
          <div style={{
            marginTop: 32,
            textAlign: 'center',
            fontSize: 12,
            color: '#999',
          }}>
            <div>© 2026 MES制造执行系统 v1.0.0</div>
            <div style={{ marginTop: 4 }}>技术支持: MES开发团队</div>
          </div>
        </Form>
      </Card>
    </div>
  )
}

export default Login