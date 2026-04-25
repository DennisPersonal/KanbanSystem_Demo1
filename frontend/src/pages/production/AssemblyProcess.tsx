import React, { useState, useEffect } from 'react';
import {
  Card,
  Steps,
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
  Timeline,
  Progress,
  Descriptions,
  Alert,
  Tooltip,
  Badge,
} from 'antd';
import {
  SearchOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  EyeOutlined,
  ScanOutlined,
  LineChartOutlined,
} from '@ant-design/icons';

const { Search } = Input;
const { Option } = Select;
const { Step } = Steps;

interface AssemblyProcess {
  id: number;
  workOrderNumber: string;
  productName: string;
  currentStep: number;
  totalSteps: number;
  steps: AssemblyStep[];
  status: 'not_started' | 'in_progress' | 'paused' | 'completed' | 'aborted';
  startTime?: string;
  endTime?: string;
  operator?: string;
  equipment?: string;
  qualityStatus: 'pending' | 'passed' | 'failed';
  efficiency: number; // 效率百分比
}

interface AssemblyStep {
  stepNumber: number;
  name: string;
  description: string;
  standardTime: number; // 标准时间（分钟）
  actualTime?: number; // 实际时间（分钟）
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'failed';
  startTime?: string;
  endTime?: string;
  operator?: string;
  equipment?: string;
  qualityCheck: boolean;
  qualityResult?: 'passed' | 'failed';
  notes?: string;
}

const AssemblyProcess: React.FC = () => {
  const [processes, setProcesses] = useState<AssemblyProcess[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedProcess, setSelectedProcess] = useState<AssemblyProcess | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [scanCode, setScanCode] = useState('');

  // 模拟数据 - 20道工序
  const generateSteps = (): AssemblyStep[] => {
    const stepNames = [
      '物料准备', 'PCB上料', '锡膏印刷', 'SPI检测', '元件贴装',
      'AOI检测', '回流焊接', '炉后AOI', '插件安装', '波峰焊接',
      '清洗处理', '功能测试', '老化测试', '外观检查', '包装准备',
      '标签打印', '产品包装', '重量检测', '扫码入库', '最终检验'
    ];
    
    return stepNames.map((name, index) => ({
      stepNumber: index + 1,
      name,
      description: `${name}工序`,
      standardTime: 30 + Math.floor(Math.random() * 30), // 30-60分钟
      status: index < 5 ? 'completed' : index === 5 ? 'in_progress' : 'pending',
      startTime: index < 6 ? `2024-04-23 ${8 + Math.floor(index * 0.5)}:${index % 2 === 0 ? '00' : '30'}` : undefined,
      endTime: index < 5 ? `2024-04-23 ${8 + Math.floor((index + 1) * 0.5)}:${(index + 1) % 2 === 0 ? '00' : '30'}` : undefined,
      operator: ['张三', '李四', '王五', '赵六'][index % 4],
      equipment: [`设备A-${index + 1}`, `设备B-${index + 1}`, `设备C-${index + 1}`][index % 3],
      qualityCheck: [3, 6, 8, 12, 14, 19].includes(index + 1), // 关键质检点
      qualityResult: index < 5 ? 'passed' : undefined,
      actualTime: index < 5 ? 25 + Math.floor(Math.random() * 10) : undefined,
    }));
  };

  // 模拟数据
  const mockProcesses: AssemblyProcess[] = [
    {
      id: 1,
      workOrderNumber: 'WO-20240423-001',
      productName: '智能控制器A型',
      currentStep: 6,
      totalSteps: 20,
      steps: generateSteps(),
      status: 'in_progress',
      startTime: '2024-04-23 08:00',
      operator: '张三',
      equipment: '生产线A',
      qualityStatus: 'pending',
      efficiency: 85,
    },
    {
      id: 2,
      workOrderNumber: 'WO-20240423-002',
      productName: '传感器模块B型',
      currentStep: 15,
      totalSteps: 20,
      steps: generateSteps().map(step => ({
        ...step,
        status: step.stepNumber <= 15 ? 'completed' : 'pending',
        qualityResult: step.stepNumber <= 15 ? 'passed' : undefined,
      })),
      status: 'in_progress',
      startTime: '2024-04-23 07:30',
      operator: '李四',
      equipment: '生产线B',
      qualityStatus: 'pending',
      efficiency: 92,
    },
    {
      id: 3,
      workOrderNumber: 'WO-20240422-001',
      productName: '通信模块C型',
      currentStep: 20,
      totalSteps: 20,
      steps: generateSteps().map(step => ({
        ...step,
        status: 'completed',
        qualityResult: 'passed',
      })),
      status: 'completed',
      startTime: '2024-04-22 08:00',
      endTime: '2024-04-23 16:30',
      operator: '王五',
      equipment: '生产线C',
      qualityStatus: 'passed',
      efficiency: 88,
    },
    {
      id: 4,
      workOrderNumber: 'WO-20240423-003',
      productName: '电源模块D型',
      currentStep: 3,
      totalSteps: 20,
      steps: generateSteps().map(step => ({
        ...step,
        status: step.stepNumber <= 3 ? 'completed' : 'pending',
        qualityResult: step.stepNumber === 3 ? 'failed' : 'passed',
      })),
      status: 'paused',
      startTime: '2024-04-23 09:00',
      operator: '赵六',
      equipment: '生产线A',
      qualityStatus: 'failed',
      efficiency: 65,
    },
  ];

  // 获取工序数据
  const fetchProcesses = async () => {
    setLoading(true);
    try {
      // 实际应该调用API
      setTimeout(() => {
        setProcesses(mockProcesses);
        setLoading(false);
      }, 500);
    } catch (error) {
      message.error('获取工序数据失败');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcesses();
  }, []);

  // 搜索处理
  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  // 查看详情
  const handleViewDetail = (process: AssemblyProcess) => {
    setSelectedProcess(process);
    setDetailModalVisible(true);
  };

  // 开始工序
  const handleStartProcess = (id: number) => {
    Modal.confirm({
      title: '确认开始工序',
      content: '确定要开始这个组装工序吗？',
      onOk: async () => {
        try {
          // await productionApi.startAssemblyProcess(id);
          message.success('工序开始成功');
          fetchProcesses();
        } catch (error) {
          message.error('工序开始失败');
        }
      },
    });
  };

  // 暂停工序
  const handlePauseProcess = (id: number) => {
    Modal.confirm({
      title: '确认暂停工序',
      content: '确定要暂停这个组装工序吗？',
      onOk: async () => {
        try {
          // await productionApi.pauseAssemblyProcess(id);
          message.success('工序暂停成功');
          fetchProcesses();
        } catch (error) {
          message.error('工序暂停失败');
        }
      },
    });
  };

  // 完成工序
  const handleCompleteProcess = (id: number) => {
    Modal.confirm({
      title: '确认完成工序',
      content: '确定要完成这个组装工序吗？',
      onOk: async () => {
        try {
          // await productionApi.completeAssemblyProcess(id);
          message.success('工序完成成功');
          fetchProcesses();
        } catch (error) {
          message.error('工序完成失败');
        }
      },
    });
  };

  // 扫码操作
  const handleScan = () => {
    setScanModalVisible(true);
  };

  // 处理扫码
  const handleScanSubmit = () => {
    if (!scanCode) {
      message.warning('请输入或扫描条码');
      return;
    }
    
    message.success(`扫描到条码: ${scanCode}`);
    setScanCode('');
    setScanModalVisible(false);
  };

  // 过滤数据
  const filteredProcesses = processes.filter(process => {
    if (searchText && 
        !process.workOrderNumber.includes(searchText) && 
        !process.productName.includes(searchText)) {
      return false;
    }
    return true;
  });

  // 统计信息
  const stats = {
    total: processes.length,
    inProgress: processes.filter(p => p.status === 'in_progress').length,
    completed: processes.filter(p => p.status === 'completed').length,
    paused: processes.filter(p => p.status === 'paused').length,
    avgEfficiency: processes.length > 0 
      ? processes.reduce((sum, p) => sum + p.efficiency, 0) / processes.length 
      : 0,
  };

  return (
    <div>
      <Card>
        {/* 统计卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="总工序数"
                value={stats.total}
                prefix={<LineChartOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="进行中"
                value={stats.inProgress}
                valueStyle={{ color: '#3f8600' }}
                prefix={<PlayCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="已完成"
                value={stats.completed}
                valueStyle={{ color: '#1890ff' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="已暂停"
                value={stats.paused}
                valueStyle={{ color: '#faad14' }}
                prefix={<PauseCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="平均效率"
                value={stats.avgEfficiency.toFixed(1)}
                suffix="%"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="今日完成"
                value={3}
                suffix="个"
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 搜索和操作 */}
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <Search
              placeholder="搜索工单或产品名称"
              allowClear
              enterButton={<SearchOutlined />}
              style={{ width: 300 }}
              onSearch={handleSearch}
            />
            <Select
              placeholder="状态筛选"
              style={{ width: 120 }}
              defaultValue="all"
            >
              <Option value="all">全部状态</Option>
              <Option value="in_progress">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="paused">已暂停</Option>
              <Option value="not_started">未开始</Option>
            </Select>
          </Space>
          
          <Button icon={<ScanOutlined />} onClick={handleScan}>
            扫码操作
          </Button>
        </div>

        {/* 工序列表 */}
        {filteredProcesses.map(process => (
          <Card 
            key={process.id} 
            style={{ marginBottom: 16 }}
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ marginRight: 16, fontWeight: 'bold' }}>
                    {process.workOrderNumber}
                  </span>
                  <span>{process.productName}</span>
                </div>
                <Space>
                  <Tag color={
                    process.status === 'in_progress' ? 'success' :
                    process.status === 'completed' ? 'blue' :
                    process.status === 'paused' ? 'warning' : 'default'
                  }>
                    {process.status === 'in_progress' ? '进行中' :
                     process.status === 'completed' ? '已完成' :
                     process.status === 'paused' ? '已暂停' : '未开始'}
                  </Tag>
                  <Tag color={process.qualityStatus === 'failed' ? 'error' : 'success'}>
                    {process.qualityStatus === 'passed' ? '质检通过' :
                     process.qualityStatus === 'failed' ? '质检失败' : '待质检'}
                  </Tag>
                  <Tag color="processing">效率: {process.efficiency}%</Tag>
                </Space>
              </div>
            }
            extra={
              <Space>
                <Tooltip title="查看详情">
                  <Button
                    type="link"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewDetail(process)}
                  />
                </Tooltip>
                {process.status === 'not_started' && (
                  <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    onClick={() => handleStartProcess(process.id)}
                  >
                    开始
                  </Button>
                )}
                {process.status === 'in_progress' && (
                  <>
                    <Button
                      icon={<PauseCircleOutlined />}
                      onClick={() => handlePauseProcess(process.id)}
                    >
                      暂停
                    </Button>
                    <Button
                      type="primary"
                      icon={<CheckCircleOutlined />}
                      onClick={() => handleCompleteProcess(process.id)}
                    >
                      完成
                    </Button>
                  </>
                )}
                {process.status === 'paused' && (
                  <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    onClick={() => handleStartProcess(process.id)}
                  >
                    继续
                  </Button>
                )}
              </Space>
            }
          >
            {/* 工序进度条 */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>工序进度: {process.currentStep}/{process.totalSteps}</span>
                <span>{((process.currentStep / process.totalSteps) * 100).toFixed(1)}%</span>
              </div>
              <Progress 
                percent={(process.currentStep / process.totalSteps) * 100}
                status={process.status === 'paused' ? 'exception' : 'normal'}
              />
            </div>

            {/* 工序步骤 */}
            <Steps 
              current={process.currentStep - 1}
              status={process.status === 'paused' ? 'error' : 'process'}
              size="small"
            >
              {process.steps.slice(0, 8).map(step => (
                <Step
                  key={step.stepNumber}
                  title={`${step.stepNumber}. ${step.name}`}
                  description={
                    <div style={{ fontSize: '12px' }}>
                      {step.status === 'completed' && (
                        <Tag color="success" size="small">完成</Tag>
                      )}
                      {step.status === 'in_progress' && (
                        <Tag color="processing" size="small">进行中</Tag>
                      )}
                      {step.qualityCheck && (
                        <Tag color="blue" size="small">质检点</Tag>
                      )}
                    </div>
                  }
                />
              ))}
              {process.totalSteps > 8 && (
                <Step
                  title={`... 共${process.totalSteps}道工序`}
                  description="查看更多"
                />
              )}
            </Steps>

            {/* 工序信息 */}
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={6}>
                <div>操作员: {process.operator || '未分配'}</div>
              </Col>
              <Col span={6}>
                <div>设备: {process.equipment || '未分配'}</div>
              </Col>
              <Col span={6}>
                <div>开始时间: {process.startTime || '未开始'}</div>
              </Col>
              <Col span={6}>
                <div>结束时间: {process.endTime || '未结束'}</div>
              </Col>
            </Row>
          </Card>
        ))}
      </Card>

      {/* 工序详情模态框 */}
      <Modal
        title={`工序详情 - ${selectedProcess?.workOrderNumber}`}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={1000}
        footer={null}
      >
        {selectedProcess && (
          <div>
            {/* 基本信息 */}
            <Descriptions bordered column={3} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="工单号">{selectedProcess.workOrderNumber}</Descriptions.Item>
              <Descriptions.Item label="产品名称">{selectedProcess.productName}</Descriptions.Item>
              <Descriptions.Item label="当前工序">
                第 {selectedProcess.currentStep} 道 / 共 {selectedProcess.totalSteps} 道
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={
                  selectedProcess.status === 'in_progress' ? 'success' :
                  selectedProcess.status === 'completed' ? 'blue' :
                  selectedProcess.status === 'paused' ? 'warning' : 'default'
                }>
                  {selectedProcess.status === 'in_progress' ? '进行中' :
                   selectedProcess.status === 'completed' ? '已完成' :
                   selectedProcess.status === 'paused' ? '已暂停' : '未开始'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="质检状态">
                <Tag color={selectedProcess.qualityStatus === 'failed' ? 'error' : 'success'}>
                  {selectedProcess.qualityStatus === 'passed' ? '通过' :
                   selectedProcess.qualityStatus === 'failed' ? '失败' : '待检'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="生产效率">
                <Progress 
                  percent={selectedProcess.efficiency} 
                  size="small" 
                  style={{ width: 100, display: 'inline-block' }}
                />
              </Descriptions.Item>
              <Descriptions.Item label="操作员">{selectedProcess.operator || '未分配'}</Descriptions.Item>
              <Descriptions.Item label="设备">{selectedProcess.equipment || '未分配'}</Descriptions.Item>
              <Descriptions.Item label="开始时间">{selectedProcess.startTime || '未开始'}</Descriptions.Item>
              {selectedProcess.endTime && (
                <Descriptions.Item label="结束时间">{selectedProcess.endTime}</Descriptions.Item>
              )}
            </Descriptions>

            {/* 工序时间线 */}
            <h4>20道组装工序进度</h4>
            <Timeline mode="left" style={{ marginBottom: 24 }}>
              {selectedProcess.steps.map(step => (
                <Timeline.Item
                  key={step.stepNumber}
                  color={
                    step.status === 'completed' ? 'green' :
                    step.status === 'in_progress' ? 'blue' :
                    step.status === 'failed' ? 'red' : 'gray'
                  }
                  label={`${step.stepNumber}. ${step.name}`}
                >
                  <div>
                    <div>
                      状态: 
                      <Tag color={
                        step.status === 'completed' ? 'success' :
                        step.status === 'in_progress' ? 'processing' :
                        step.status === 'failed' ? 'error' : 'default'
                      } size="small" style={{ marginLeft: 8 }}>
                        {step.status === 'completed' ? '完成' :
                         step.status === 'in_progress' ? '进行中' :
                         step.status === 'failed' ? '失败' : '待开始'}
                      </Tag>
                      {step.qualityCheck && (
                        <Tag color="blue" size="small" style={{ marginLeft: 8 }}>质检点</Tag>
                      )}
                    </div>
                    {step.startTime && (
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        开始: {step.startTime}
                        {step.endTime && ` | 结束: ${step.endTime}`}
                        {step.actualTime && ` | 耗时: ${step.actualTime}分钟`}
                      </div>
                    )}
                    {step.operator && (
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        操作员: {step.operator} | 设备: {step.equipment}
                      </div>
                    )}
                    {step.qualityResult && (
                      <div style={{ fontSize: '12px' }}>
                        质检结果: 
                        <Tag 
                          color={step.qualityResult === 'passed' ? 'success' : 'error'} 
                          size="small"
                          style={{ marginLeft: 8 }}
                        >
                          {step.qualityResult === 'passed' ? '通过' : '失败'}
                        </Tag>
                      </div>
                    )}
                    {step.notes && (
                      <div style={{ fontSize: '12px', color: '#999' }}>
                        备注: {step.notes}
                      </div>
                    )}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>

            {/* 效率分析 */}
            <h4>工序效率分析</h4>
            <Row gutter={16}>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="标准总工时"
                    value={selectedProcess.steps.reduce((sum, step) => sum + step.standardTime, 0)}
                    suffix="分钟"
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="实际总工时"
                    value={selectedProcess.steps
                      .filter(step => step.actualTime)
                      .reduce((sum, step) => sum + (step.actualTime || 0), 0)}
                    suffix="分钟"
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="整体效率"
                    value={selectedProcess.efficiency}
                    suffix="%"
                    valueStyle={{ color: selectedProcess.efficiency >= 85 ? '#3f8600' : '#cf1322' }}
                  />
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Modal>

      {/* 扫码模态框 */}
      <Modal
        title="扫码操作工序"
        open={scanModalVisible}
        onOk={handleScanSubmit}
        onCancel={() => {
          setScanModalVisible(false);
          setScanCode('');
        }}
      >
        <Input
          placeholder="请扫描工单条码或工序条码"
          value={scanCode}
          onChange={(e) => setScanCode(e.target.value)}
          onPressEnter={handleScanSubmit}
          autoFocus
        />
        <div style={{ marginTop: 8, color: '#666', fontSize: '12px' }}>
          提示: 可以扫描工单条码开始工序，或扫描工序条码记录进度
        </div>
      </Modal>
    </div>
  );
};

export default AssemblyProcess;