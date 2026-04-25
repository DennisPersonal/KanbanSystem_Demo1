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
  Switch,
  Popconfirm,
  Select,
  Tree,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SafetyOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface Role {
  id: number;
  role_name: string;
  role_code: string;
  description: string;
  user_count: number;
  permissions: number;
  status: 'active' | 'inactive';
  created_at: string;
}

const RolePermissions: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: Role[] = [
        { id: 1, role_name: '系统管理员', role_code: 'admin', description: '全部系统权限，包含配置管理、用户管理等', permissions: 128, user_count: 1, status: 'active', created_at: '2026-01-01' },
        { id: 2, role_name: '生产经理', role_code: 'manager', description: '生产计划、工单管理、报表查看', permissions: 64, user_count: 1, status: 'active', created_at: '2026-01-01' },
        { id: 3, role_name: '质检员', role_code: 'qc', description: '质量检验、不良记录、质量报表', permissions: 32, user_count: 1, status: 'active', created_at: '2026-01-01' },
        { id: 4, role_name: '操作工', role_code: 'operator', description: '扫码开工、完工、查看工单', permissions: 16, user_count: 2, status: 'active', created_at: '2026-01-01' },
        { id: 5, role_name: '仓管员', role_code: 'warehouse', description: '入库、出库、盘点、调拨操作', permissions: 32, user_count: 1, status: 'active', created_at: '2026-01-01' },
        { id: 6, role_name: '计划员', role_code: 'planner', description: '排产计划、产能分析', permissions: 24, user_count: 1, status: 'active', created_at: '2026-01-01' },
      ];
      setRoles(mockData);
    } catch (error) {
      message.error('获取角色数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const columns: ColumnsType<Role> = [
    { title: '角色名称', dataIndex: 'role_name', key: 'role_name', width: 120, render: (t) => <Text strong>{t}</Text> },
    { title: '角色编码', dataIndex: 'role_code', key: 'role_code', width: 100, render: (t) => <Text code>{t}</Text> },
    { title: '描述', dataIndex: 'description', key: 'description', width: 300, ellipsis: true },
    { title: '用户数', dataIndex: 'user_count', key: 'user_count', width: 70 },
    { title: '权限数', dataIndex: 'permissions', key: 'permissions', width: 70, render: (p) => `${p} 项` },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 70,
      render: (s) => <Tag color={s === 'active' ? 'success' : 'default'}>{s === 'active' ? '启用' : '停用'}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 200,
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => message.info('权限配置弹窗')}>配置权限</Button>
          <Popconfirm title="确定删除？"><Button size="small" danger icon={<DeleteOutlined />} /></Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title={<Space><SafetyOutlined />角色权限管理</Space>}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />}>新增角色</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={roles} rowKey="id" loading={loading}
          pagination={{ showTotal: (t) => `共 ${t} 个角色` }}
          expandable={{
            expandedRowRender: () => (
              <div style={{ padding: 16 }}>
                <Text strong>权限列表</Text>
                <div style={{ marginTop: 8 }}>
                  <Row gutter={[16, 8]}>
                    <Col span={6}><Switch size="small" defaultChecked /> 仪表板查看</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 物料管理</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 供应商管理</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 生产管理</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 质量管理</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 库存管理</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 用户管理</Col>
                    <Col span={6}><Switch size="small" /> 系统设置</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 报表查看</Col>
                    <Col span={6}><Switch size="small" defaultChecked /> 数据导出</Col>
                    <Col span={6}><Switch size="small" /> 日志查看</Col>
                    <Col span={6}><Switch size="small" /> 权限管理</Col>
                  </Row>
                </div>
              </div>
            ),
          }}
        />
      </Card>
    </div>
  );
};

export default RolePermissions;
