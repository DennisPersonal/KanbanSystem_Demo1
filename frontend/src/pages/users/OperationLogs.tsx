import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Tag,
  message,
  Typography,
  Tooltip,
  Row,
  Col,
  Statistic,
  DatePicker,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  FileTextOutlined,
  UserOutlined,
  LaptopOutlined,
  LoginOutlined,
  SafetyOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

interface OperationLog {
  id: number;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  detail: string;
  ip: string;
  status: 'success' | 'fail' | 'warning';
}

const OperationLogs: React.FC = () => {
  const [data, setData] = useState<OperationLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: OperationLog[] = [
        { id: 1, timestamp: '2026-04-23 22:15:30', user: 'admin', action: '用户登录', module: '系统', detail: '用户 admin 登录系统', ip: '192.168.1.100', status: 'success' },
        { id: 2, timestamp: '2026-04-23 22:00:10', user: 'zhangsan', action: '创建工单', module: '生产', detail: '创建工单 WO-2026-0042', ip: '192.168.1.101', status: 'success' },
        { id: 3, timestamp: '2026-04-23 21:45:00', user: 'lisi', action: '质检判定', module: '质量', detail: 'IQC-2026-0042 判定为不合格', ip: '192.168.1.102', status: 'warning' },
        { id: 4, timestamp: '2026-04-23 21:30:15', user: 'wangwu', action: '库存调拨', module: '库存', detail: '原料仓A → 原料仓B 调拨50件', ip: '192.168.1.103', status: 'success' },
        { id: 5, timestamp: '2026-04-23 21:00:00', user: 'system', action: '数据备份', module: '系统', detail: '自动备份数据库', ip: '127.0.0.1', status: 'success' },
        { id: 6, timestamp: '2026-04-23 20:45:30', user: 'admin', action: '修改权限', module: '系统', detail: '修改角色"操作工"权限', ip: '192.168.1.100', status: 'success' },
        { id: 7, timestamp: '2026-04-23 20:30:00', user: 'admin', action: '重置密码', module: '系统', detail: '重置用户 zhaoliu 密码', ip: '192.168.1.100', status: 'success' },
        { id: 8, timestamp: '2026-04-23 20:15:20', user: 'qianqi', action: '生成排产', module: '生产', detail: '生成4月排产计划', ip: '192.168.1.104', status: 'fail' },
        { id: 9, timestamp: '2026-04-23 20:00:00', user: 'zhangsan', action: '完工确认', module: '生产', detail: '工单 WO-2026-0040 完工确认', ip: '192.168.1.101', status: 'success' },
        { id: 10, timestamp: '2026-04-23 19:30:45', user: 'lisi', action: '创建检验', module: '质量', detail: '新建来料检验 IQC-2026-0043', ip: '192.168.1.102', status: 'success' },
      ];
      setData(mockData);
    } catch (error) {
      message.error('获取日志失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const statusTag = (s: string) => {
    const m: Record<string, { color: string; text: string }> = {
      success: { color: 'success', text: '成功' },
      fail: { color: 'error', text: '失败' },
      warning: { color: 'warning', text: '警告' },
    };
    return <Tag color={m[s]?.color}>{m[s]?.text}</Tag>;
  };

  const columns: ColumnsType<OperationLog> = [
    { title: '时间', dataIndex: 'timestamp', key: 'timestamp', width: 170 },
    { title: '用户', dataIndex: 'user', key: 'user', width: 90 },
    { title: '操作', dataIndex: 'action', key: 'action', width: 100 },
    { title: '模块', dataIndex: 'module', key: 'module', width: 70, render: (m) => <Tag>{m}</Tag> },
    { title: '详情', dataIndex: 'detail', key: 'detail', ellipsis: true },
    { title: 'IP', dataIndex: 'ip', key: 'ip', width: 130 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 70, render: (s) => statusTag(s) },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card size="small"><Statistic title="今日操作" value={128} prefix={<FileTextOutlined />} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="成功" value={126} prefix={<SafetyOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="失败" value={2} prefix={<LoginOutlined />} valueStyle={{ color: '#f5222d' }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="操作用户" value={12} prefix={<UserOutlined />} /></Card></Col>
      </Row>

      <Card
        title={<Space><FileTextOutlined />操作日志</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索用户、操作..." allowClear style={{ width: 250 }} enterButton={<SearchOutlined />} />
            <DatePicker placeholder="选择日期" />
            <Button icon={<DownloadOutlined />}>导出</Button>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1000 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>
    </div>
  );
};

export default OperationLogs;
