import React, { useState } from 'react';
import {
  Card,
  Typography,
  Space,
  Form,
  Input,
  Button,
  Switch,
  Select,
  Divider,
  message,
  Row,
  Col,
  Tag,
  Tabs,
  Descriptions,
  InputNumber,
} from 'antd';
import {
  SettingOutlined,
  SafetyOutlined,
  BellOutlined,
  DatabaseOutlined,
  ClearOutlined,
  SaveOutlined,
  LockOutlined,
  GlobalOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const SystemSettings: React.FC = () => {
  const [form] = Form.useForm();

  const handleSave = () => {
    form.validateFields().then(() => {
      message.success('设置已保存');
    });
  };

  return (
    <Card title={<Space><SettingOutlined />系统设置</Space>}>
      <Tabs
        items={[
          {
            key: 'basic',
            label: <span><SettingOutlined /> 基本设置</span>,
            children: (
              <Form form={form} layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item name="system_name" label="系统名称" initialValue="Kanban MES 制造执行系统">
                  <Input />
                </Form.Item>
                <Form.Item name="company_name" label="公司名称" initialValue="某某智能制造有限公司">
                  <Input />
                </Form.Item>
                <Form.Item name="language" label="系统语言" initialValue="zh-CN">
                  <Select>
                    <Select.Option value="zh-CN">简体中文</Select.Option>
                    <Select.Option value="en">English</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item name="timezone" label="时区" initialValue="Asia/Shanghai">
                  <Select>
                    <Select.Option value="Asia/Shanghai">亚洲/上海 (UTC+8)</Select.Option>
                    <Select.Option value="Asia/Tokyo">亚洲/东京 (UTC+9)</Select.Option>
                    <Select.Option value="America/New_York">美洲/纽约 (UTC-5)</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item name="date_format" label="日期格式" initialValue="YYYY-MM-DD">
                  <Select>
                    <Select.Option value="YYYY-MM-DD">YYYY-MM-DD</Select.Option>
                    <Select.Option value="DD/MM/YYYY">DD/MM/YYYY</Select.Option>
                    <Select.Option value="MM/DD/YYYY">MM/DD/YYYY</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item>
                  <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>保存设置</Button>
                </Form.Item>
              </Form>
            ),
          },
          {
            key: 'security',
            label: <span><SafetyOutlined /> 安全设置</span>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item label="密码策略" help="启用后密码需包含大小写字母、数字和特殊字符">
                  <Switch defaultChecked /> 启用强密码策略
                </Form.Item>
                <Form.Item label="登录安全">
                  <Row gutter={16}>
                    <Col span={8}><Form.Item label="最大登录失败次数" style={{ margin: 0 }}><InputNumber min={1} max={10} defaultValue={5} /></Form.Item></Col>
                    <Col span={8}><Form.Item label="锁定时间(分钟)" style={{ margin: 0 }}><InputNumber min={1} max={120} defaultValue={30} /></Form.Item></Col>
                    <Col span={8}><Form.Item label="会话超时(分钟)" style={{ margin: 0 }}><InputNumber min={10} max={480} defaultValue={120} /></Form.Item></Col>
                  </Row>
                </Form.Item>
                <Form.Item label="操作日志"><Switch defaultChecked /> 记录所有用户操作日志</Form.Item>
                <Divider />
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('安全设置已保存')}>保存</Button>
              </Form>
            ),
          },
          {
            key: 'notification',
            label: <span><BellOutlined /> 通知设置</span>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item label="库存预警">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div><Switch defaultChecked /> 低库存预警</div>
                    <div><Switch defaultChecked /> 呆滞物料预警</div>
                    <div><Switch defaultChecked /> 临期物料预警</div>
                  </Space>
                </Form.Item>
                <Form.Item label="质量预警"><Switch defaultChecked /> 不合格品通知</Form.Item>
                <Form.Item label="生产预警"><Switch defaultChecked /> 交期风险通知</Form.Item>
                <Form.Item label="通知方式">
                  <Select mode="multiple" defaultValue={['in_app', 'email']} style={{ width: '100%' }}>
                    <Select.Option value="in_app">站内通知</Select.Option>
                    <Select.Option value="email">邮件通知</Select.Option>
                    <Select.Option value="sms">短信通知</Select.Option>
                  </Select>
                </Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('通知设置已保存')}>保存</Button>
              </Form>
            ),
          },
          {
            key: 'data',
            label: <span><DatabaseOutlined /> 数据管理</span>,
            children: (
              <div style={{ maxWidth: 600 }}>
                <Card size="small" style={{ marginBottom: 16 }}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text strong>数据备份</Text>
                      <Space>
                        <Text type="secondary">上次备份：2026-04-22 21:00</Text>
                        <Button size="small" icon={<DatabaseOutlined />} onClick={() => message.success('备份中...')}>立即备份</Button>
                      </Space>
                    </div>
                    <Divider style={{ margin: '8px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text strong>自动备份</Text>
                      <Switch defaultChecked />
                    </div>
                    <div>
                      <Text type="secondary">备份频率：</Text>
                      <Select defaultValue="daily" size="small" style={{ width: 120 }}>
                        <Select.Option value="hourly">每小时</Select.Option>
                        <Select.Option value="daily">每日</Select.Option>
                        <Select.Option value="weekly">每周</Select.Option>
                      </Select>
                    </div>
                  </Space>
                </Card>

                <Card size="small" style={{ marginBottom: 16, border: '1px solid #ffccc7' }}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Space><ClearOutlined style={{ color: '#f5222d' }} /><Text strong style={{ color: '#f5222d' }}>危险操作</Text></Space>
                    </div>
                    <div>
                      <Button danger icon={<ClearOutlined />} onClick={() => message.warning('此操作不可恢复，请在执行前确认备份！')}>
                        清除测试数据
                      </Button>
                    </div>
                  </Space>
                </Card>
              </div>
            ),
          },
        ]}
      />
    </Card>
  );
};

export default SystemSettings;
