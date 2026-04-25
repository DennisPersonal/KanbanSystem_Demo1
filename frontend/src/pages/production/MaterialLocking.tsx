import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  InputNumber,
  message,
  Row,
  Col,
  Statistic,
  Descriptions,
  Alert,
  Popconfirm,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  LockOutlined,
  UnlockOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  ScanOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { productionApi, materialApi } from '../../api';

const { Search } = Input;
const { Option } = Select;

interface MaterialLockItem {
  id: number;
  workOrderNumber: string;
  productName: string;
  materialCode: string;
  materialName: string;
  requiredQuantity: number;
  lockedQuantity: number;
  issuedQuantity: number;
  unit: string;
  warehouse: string;
  location: string;
  lockStatus: 'locked' | 'partial' | 'unlocked' | 'issued';
  lockTime?: string;
  lockBy?: string;
  issueTime?: string;
  issueBy?: string;
  priority: 'normal' | 'urgent';
  notes?: string;
}

const MaterialLocking: React.FC = () => {
  const [lockItems, setLockItems] = useState<MaterialLockItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [scanCode, setScanCode] = useState('');
  const [selectedItem, setSelectedItem] = useState<MaterialLockItem | null>(null);
  const [issueModalVisible, setIssueModalVisible] = useState(false);
  const [issueForm] = Form.useForm();

  // 模拟数据
  const mockLockItems: MaterialLockItem[] = [
    {
      id: 1,
      workOrderNumber: 'WO-20240423-001',
      productName: '智能控制器A型',
      materialCode: 'MAT-001',
      materialName: '主控芯片',
      requiredQuantity: 1000,
      lockedQuantity: 1000,
      issuedQuantity: 800,
      unit: '个',
      warehouse: '电子仓',
      location: 'A-01-02',
      lockStatus: 'issued',
      lockTime: '2024-04-23 08:30',
      lockBy: '张三',
      issueTime: '2024-04-23 09:00',
      issueBy: '李四',
      priority: 'urgent',
    },
    {
      id: 2,
      workOrderNumber: 'WO-20240423-002',
      productName: '传感器模块B型',
      materialCode: 'MAT-002',
      materialName: '传感器探头',
      requiredQuantity: 500,
      lockedQuantity: 500,
      issuedQuantity: 0,
      unit: '个',
      warehouse: '传感器仓',
      location: 'B-02-01',
      lockStatus: 'locked',
      lockTime: '2024-04-23 09:15',
      lockBy: '张三',
      priority: 'normal',
    },
    {
      id: 3,
      workOrderNumber: 'WO-20240423-003',
      productName: '通信模块C型',
      materialCode: 'MAT-003',
      materialName: '通信模块',
      requiredQuantity: 800,
      lockedQuantity: 600,
      issuedQuantity: 0,
      unit: '个',
      warehouse: '通信仓',
      location: 'C-01-03',
      lockStatus: 'partial',
      lockTime: '2024-04-23 10:00',
      lockBy: '张三',
      priority: 'urgent',
      notes: '库存不足，部分锁定',
    },
    {
      id: 4,
      workOrderNumber: 'WO-20240423-004',
      productName: '电源模块D型',
      materialCode: 'MAT-004',
      materialName: '电源IC',
      requiredQuantity: 1200,
      lockedQuantity: 0,
      issuedQuantity: 0,
      unit: '个',
      warehouse: '电源仓',
      location: 'D-03-02',
      lockStatus: 'unlocked',
      priority: 'normal',
    },
    {
      id: 5,
      workOrderNumber: 'WO-20240422-001',
      productName: '显示模块E型',
      materialCode: 'MAT-005',
      materialName: '显示屏',
      requiredQuantity: 600,
      lockedQuantity: 600,
      issuedQuantity: 600,
      unit: '个',
      warehouse: '显示仓',
      location: 'E-02-01',
      lockStatus: 'issued',
      lockTime: '2024-04-22 14:30',
      lockBy: '王五',
      issueTime: '2024-04-22 15:00',
      issueBy: '赵六',
      priority: 'normal',
    },
  ];

  // 获取锁料数据
  const fetchLockItems = async () => {
    setLoading(true);
    try {
      // 实际应该调用API
      // const response = await productionApi.getMaterialLocks({...});
      // setLockItems(response.data);
      
      // 暂时使用模拟数据
      setTimeout(() => {
        setLockItems(mockLockItems);
        setLoading(false);
      }, 500);
    } catch (error) {
      message.error('获取锁料数据失败');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLockItems();
  }, []);

  // 表格列定义
  const columns: ColumnsType<MaterialLockItem> = [
    {
      title: '工单号',
      dataIndex: 'workOrderNumber',
      key: 'workOrderNumber',
      width: 150,
      fixed: 'left',
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 150,
    },
    {
      title: '物料',
      key: 'material',
      width: 200,
      render: (_, record) => (
        <div>
          <div>{record.materialCode} - {record.materialName}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            仓库: {record.warehouse} / 位置: {record.location}
          </div>
        </div>
      ),
    },
    {
      title: '数量',
      key: 'quantity',
      width: 180,
      render: (_, record) => (
        <div>
          <div>需求: <strong>{record.requiredQuantity}</strong> {record.unit}</div>
          <div>锁定: <strong>{record.lockedQuantity}</strong> {record.unit}</div>
          <div>已发: <strong>{record.issuedQuantity}</strong> {record.unit}</div>
        </div>
      ),
    },
    {
      title: '锁料状态',
      dataIndex: 'lockStatus',
      key: 'lockStatus',
      width: 120,
      render: (status) => {
        const statusConfig = {
          locked: { color: 'success', text: '已锁定', icon: <LockOutlined /> },
          partial: { color: 'warning', text: '部分锁定', icon: <WarningOutlined /> },
          unlocked: { color: 'error', text: '未锁定', icon: <UnlockOutlined /> },
          issued: { color: 'processing', text: '已发料', icon: <CheckCircleOutlined /> },
        };
        const config = statusConfig[status] || { color: 'default', text: status };
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority) => (
        <Tag color={priority === 'urgent' ? 'red' : 'blue'}>
          {priority === 'urgent' ? '紧急' : '普通'}
        </Tag>
      ),
    },
    {
      title: '锁定信息',
      key: 'lockInfo',
      width: 180,
      render: (_, record) => (
        <div>
          {record.lockTime && (
            <>
              <div>时间: {record.lockTime}</div>
              <div>人员: {record.lockBy}</div>
            </>
          )}
          {record.issueTime && (
            <>
              <div>发料: {record.issueTime}</div>
              <div>人员: {record.issueBy}</div>
            </>
          )}
        </div>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => {
        const canLock = record.lockStatus === 'unlocked' || record.lockStatus === 'partial';
        const canIssue = record.lockStatus === 'locked' || record.lockStatus === 'partial';
        const canUnlock = record.lockStatus === 'locked' && record.issuedQuantity === 0;
        
        return (
          <Space size="small">
            <Tooltip title="查看详情">
              <Button
                type="link"
                icon={<EyeOutlined />}
                onClick={() => handleViewDetail(record)}
              />
            </Tooltip>
            
            {canLock && (
              <Tooltip title="锁定物料">
                <Button
                  type="link"
                  icon={<LockOutlined />}
                  onClick={() => handleLock(record)}
                />
              </Tooltip>
            )}
            
            {canUnlock && (
              <Popconfirm
                title="确定要解锁物料吗？"
                onConfirm={() => handleUnlock(record.id)}
              >
                <Tooltip title="解锁物料">
                  <Button
                    type="link"
                    danger
                    icon={<UnlockOutlined />}
                  />
                </Tooltip>
              </Popconfirm>
            )}
            
            {canIssue && (
              <Tooltip title="发料">
                <Button
                  type="link"
                  onClick={() => handleIssue(record)}
                >
                  发料
                </Button>
              </Tooltip>
            )}
          </Space>
        );
      },
    },
  ];

  // 搜索处理
  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  // 查看详情
  const handleViewDetail = (item: MaterialLockItem) => {
    setSelectedItem(item);
    Modal.info({
      title: `锁料详情 - ${item.workOrderNumber}`,
      width: 700,
      content: (
        <div>
          <Descriptions bordered column={2}>
            <Descriptions.Item label="工单号">{item.workOrderNumber}</Descriptions.Item>
            <Descriptions.Item label="产品名称">{item.productName}</Descriptions.Item>
            <Descriptions.Item label="物料编码">{item.materialCode}</Descriptions.Item>
            <Descriptions.Item label="物料名称">{item.materialName}</Descriptions.Item>
            <Descriptions.Item label="需求数量">{item.requiredQuantity} {item.unit}</Descriptions.Item>
            <Descriptions.Item label="锁定数量">{item.lockedQuantity} {item.unit}</Descriptions.Item>
            <Descriptions.Item label="已发数量">{item.issuedQuantity} {item.unit}</Descriptions.Item>
            <Descriptions.Item label="仓库位置">{item.warehouse} / {item.location}</Descriptions.Item>
            <Descriptions.Item label="锁料状态">
              <Tag color={
                item.lockStatus === 'locked' ? 'success' :
                item.lockStatus === 'partial' ? 'warning' :
                item.lockStatus === 'unlocked' ? 'error' : 'processing'
              }>
                {item.lockStatus === 'locked' ? '已锁定' :
                 item.lockStatus === 'partial' ? '部分锁定' :
                 item.lockStatus === 'unlocked' ? '未锁定' : '已发料'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="优先级">
              <Tag color={item.priority === 'urgent' ? 'red' : 'blue'}>
                {item.priority === 'urgent' ? '紧急' : '普通'}
              </Tag>
            </Descriptions.Item>
            {item.lockTime && (
              <>
                <Descriptions.Item label="锁定时间">{item.lockTime}</Descriptions.Item>
                <Descriptions.Item label="锁定人员">{item.lockBy}</Descriptions.Item>
              </>
            )}
            {item.issueTime && (
              <>
                <Descriptions.Item label="发料时间">{item.issueTime}</Descriptions.Item>
                <Descriptions.Item label="发料人员">{item.issueBy}</Descriptions.Item>
              </>
            )}
            {item.notes && (
              <Descriptions.Item label="备注" span={2}>
                {item.notes}
              </Descriptions.Item>
            )}
          </Descriptions>
          
          {/* 数量进度 */}
          <div style={{ marginTop: 16 }}>
            <h4>物料进度</h4>
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="需求数量"
                  value={item.requiredQuantity}
                  suffix={item.unit}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="锁定比例"
                  value={((item.lockedQuantity / item.requiredQuantity) * 100).toFixed(1)}
                  suffix="%"
                  valueStyle={{
                    color: item.lockedQuantity >= item.requiredQuantity ? '#3f8600' :
                           item.lockedQuantity > 0 ? '#faad14' : '#cf1322'
                  }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="发料比例"
                  value={((item.issuedQuantity / item.requiredQuantity) * 100).toFixed(1)}
                  suffix="%"
                  valueStyle={{
                    color: item.issuedQuantity >= item.requiredQuantity ? '#3f8600' :
                           item.issuedQuantity > 0 ? '#1890ff' : '#d9d9d9'
                  }}
                />
              </Col>
            </Row>
          </div>
        </div>
      ),
    });
  };

  // 锁定物料
  const handleLock = (item: MaterialLockItem) => {
    setSelectedItem(item);
    Modal.confirm({
      title: '确认锁定物料',
      content: (
        <div>
          <p>确定要锁定以下物料吗？</p>
          <p>工单: {item.workOrderNumber}</p>
          <p>物料: {item.materialName}</p>
          <p>需求数量: {item.requiredQuantity} {item.unit}</p>
          <p>当前锁定: {item.lockedQuantity} {item.unit}</p>
        </div>
      ),
      onOk: async () => {
        try {
          // await productionApi.lockMaterial(item.id, { quantity: item.requiredQuantity });
          message.success('物料锁定成功');
          fetchLockItems();
        } catch (error) {
          message.error('物料锁定失败');
        }
      },
    });
  };

  // 解锁物料
  const handleUnlock = async (id: number) => {
    try {
      // await productionApi.unlockMaterial(id);
      message.success('物料解锁成功');
      fetchLockItems();
    } catch (error) {
      message.error('物料解锁失败');
    }
  };

  // 发料
  const handleIssue = (item: MaterialLockItem) => {
    setSelectedItem(item);
    issueForm.setFieldsValue({
      issueQuantity: item.lockedQuantity - item.issuedQuantity,
    });
    setIssueModalVisible(true);
  };

  // 提交发料
  const handleIssueSubmit = async (values: any) => {
    if (!selectedItem) return;
    
    try {
      // await productionApi.issueMaterial(selectedItem.id, values);
      message.success('发料成功');
      setIssueModalVisible(false);
      issueForm.resetFields();
      fetchLockItems();
    } catch (error) {
      message.error('发料失败');
    }
  };

  // 扫码锁定
  const handleScan = () => {
    setScanModalVisible(true);
  };

  // 处理扫码
  const handleScanSubmit = () => {
    if (!scanCode) {
      message.warning('请输入或扫描条码');
      return;
    }
    
    // 处理扫码逻辑
    message.success(`扫描到条码: ${scanCode}`);
    setScanCode('');
    setScanModalVisible(false);
  };

  // 导出锁料清单
  const handleExport = () => {
    message.success('锁料清单导出成功');
    // 实际应该调用导出API
  };

  // 过滤数据
  const filteredItems = lockItems.filter(item => {
    if (searchText && 
        !item.workOrderNumber.includes(searchText) && 
        !item.productName.includes(searchText) &&
        !item.materialCode.includes(searchText) &&
        !item.materialName.includes(searchText)) {
      return false;
    }
    if (statusFilter !== 'all' && item.lockStatus !== statusFilter) {
      return false;
    }
    return true;
  });

  // 统计信息
  const stats = {
    total: lockItems.length,
    locked: lockItems.filter(item => item.lockStatus === 'locked' || item.lockStatus === 'issued').length,
    partial: lockItems.filter(item => item.lockStatus === 'partial').length,
    unlocked: lockItems.filter(item => item.lockStatus === 'unlocked').length,
    urgent: lockItems.filter(item => item.priority === 'urgent').length,
  };

  return (
    <div>
      <Card>
        {/* 统计卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="总锁料项"
                value={stats.total}
                prefix={<LockOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="已锁定"
                value={stats.locked}
                valueStyle={{ color: '#3f8600' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="部分锁定"
                value={stats.partial}
                valueStyle={{ color: '#faad14' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="未锁定"
                value={stats.unlocked}
                valueStyle={{ color: '#cf1322' }}
                prefix={<CloseCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="紧急项"
                value={stats.urgent}
                valueStyle={{ color: '#cf1322' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="锁定率"
                value={((stats.locked / stats.total) * 100).toFixed(1)}
                suffix="%"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 警告信息 */}
        {stats.unlocked > 0 && (
          <Alert
            message={`有 ${stats.unlocked} 个物料未锁定，可能影响生产`}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            action={
              <Button size="small" type="link" onClick={() => setStatusFilter('unlocked')}>
                查看未锁定项
              </Button>
            }
          />
        )}

        {/* 搜索和操作 */}
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <Search
              placeholder="搜索工单、物料编码或名称"
              allowClear
              enterButton={<SearchOutlined />}
              style={{ width: 300 }}
              onSearch={handleSearch}
            />
            <Select
              placeholder="状态筛选"
              style={{ width: 120 }}
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Option value="all">全部状态</Option>
              <Option value="locked">已锁定</Option>
              <Option value="partial">部分锁定</Option>
              <Option value="unlocked">未锁定</Option>
              <Option value="issued">已发料</Option>
            </Select>
          </Space>
          
          <Space>
            <Button icon={<ScanOutlined />} onClick={handleScan}>
              扫码锁定
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出清单
            </Button>
          </Space>
        </div>

        {/* 锁料表格 */}
        <Table
          columns={columns}
          dataSource={filteredItems}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条锁料记录`,
          }}
        />
      </Card>

      {/* 扫码模态框 */}
      <Modal
        title="扫码锁定物料"
        open={scanModalVisible}
        onOk={handleScanSubmit}
        onCancel={() => {
          setScanModalVisible(false);
          setScanCode('');
        }}
      >
        <Input
          placeholder="请扫描物料条码或工单条码"
          value={scanCode}
          onChange={(e) => setScanCode(e.target.value)}
          onPressEnter={handleScanSubmit}
          autoFocus
        />
        <div style={{ marginTop: 8, color: '#666', fontSize: '12px' }}>
          提示: 将扫描枪对准条码，或手动输入条码后按回车
        </div>
      </Modal>

      {/* 发料模态框 */}
      <Modal
        title={`发料 - ${selectedItem?.workOrderNumber}`}
        open={issueModalVisible}
        onOk={() => issueForm.submit()}
        onCancel={() => {
          setIssueModalVisible(false);
          issueForm.resetFields();
        }}
      >
        {selectedItem && (
          <div>
            <Descriptions size="small" column={1}>
              <Descriptions.Item label="物料">
                {selectedItem.materialCode} - {selectedItem.materialName}
              </Descriptions.Item>
              <Descriptions.Item label="需求数量">
                {selectedItem.requiredQuantity} {selectedItem.unit}
              </Descriptions.Item>
              <Descriptions.Item label="已锁定">
                {selectedItem.lockedQuantity} {selectedItem.unit}
              </Descriptions.Item>
              <Descriptions.Item label="已发料">
                {selectedItem.issuedQuantity} {selectedItem.unit}
              </Descriptions.Item>
              <Descriptions.Item label="可发数量">
                {selectedItem.lockedQuantity - selectedItem.issuedQuantity} {selectedItem.unit}
              </Descriptions.Item>
            </Descriptions>
            
            <Form
              form={issueForm}
              layout="vertical"
              onFinish={handleIssueSubmit}
              style={{ marginTop: 16 }}
            >
              <Form.Item
                name="issueQuantity"
                label="发料数量"
                rules={[
                  { required: true, message: '请输入发料数量' },
                  { 
                    validator: (_, value) => {
                      if (value > selectedItem.lockedQuantity - selectedItem.issuedQuantity) {
                        return Promise.reject('发料数量不能超过可发数量');
                      }
                      if (value <= 0) {
                        return Promise.reject('发料数量必须大于0');
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <InputNumber
                  min={1}
                  max={selectedItem.lockedQuantity - selectedItem.issuedQuantity}
                  style={{ width: '100%' }}
                  placeholder="请输入发料数量"
                />
              </Form.Item>

              <Form.Item
                name="recipient"
                label="领料人"
                rules={[{ required: true, message: '请输入领料人' }]}
              >
                <Input placeholder="请输入领料人姓名" />
              </Form.Item>

              <Form.Item
                name="notes"
                label="备注"
              >
                <Input.TextArea placeholder="请输入备注信息" rows={3} />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MaterialLocking;