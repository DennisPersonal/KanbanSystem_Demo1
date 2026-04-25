import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Tag,
  Progress,
  Modal,
  message,
  Timeline,
  Statistic,
  Alert,
  Space,
  Descriptions,
  Typography,
  Input,
  Select,
  DatePicker,
  Form,
  Badge,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  EyeOutlined,
  LineChartOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExperimentOutlined,
  RadarChartOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface TestRecord {
  id: string;
  product_code: string;
  batch_number: string;
  test_number: number;
  test_name: string;
  standard_value: number;
  actual_value: number;
  tolerance: string;
  result: 'PASS' | 'FAIL' | 'RETEST';
  instrument: string;
  operator: string;
  test_time: string;
  data_source: 'manual' | 'auto';
  remarks: string;
}

interface TestSummary {
  total_tests: number;
  passed: number;
  failed: number;
  retest: number;
  pass_rate: number;
  avg_deviation: number;
}

const TestDataTrace: React.FC = () => {
  const [searchForm] = Form.useForm();
  const [testRecords, setTestRecords] = useState<TestRecord[]>([]);
  const [summary, setSummary] = useState<TestSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<TestRecord | null>(null);
  const [filteredRecords, setFilteredRecords] = useState<TestRecord[]>([]);

  // 模拟测试数据
  const mockTestRecords: TestRecord[] = [
    {
      id: 'TEST-001',
      product_code: 'PROD-A001',
      batch_number: 'BATCH-20240423-001',
      test_number: 1,
      test_name: '电压测试',
      standard_value: 220,
      actual_value: 219.8,
      tolerance: '±1%',
      result: 'PASS',
      instrument: '电压表-001',
      operator: '张三',
      test_time: '2024-04-23 09:30:00',
      data_source: 'auto',
      remarks: '正常',
    },
    {
      id: 'TEST-002',
      product_code: 'PROD-A001',
      batch_number: 'BATCH-20240423-001',
      test_number: 2,
      test_name: '电流测试',
      standard_value: 10,
      actual_value: 10.2,
      tolerance: '±2%',
      result: 'PASS',
      instrument: '电流表-001',
      operator: '张三',
      test_time: '2024-04-23 09:35:00',
      data_source: 'auto',
      remarks: '正常',
    },
    {
      id: 'TEST-003',
      product_code: 'PROD-A001',
      batch_number: 'BATCH-20240423-001',
      test_number: 3,
      test_name: '功率测试',
      standard_value: 2200,
      actual_value: 2250,
      tolerance: '±3%',
      result: 'FAIL',
      instrument: '功率计-001',
      operator: '李四',
      test_time: '2024-04-23 09:40:00',
      data_source: 'manual',
      remarks: '功率偏高，需要调整',
    },
    {
      id: 'TEST-004',
      product_code: 'PROD-A001',
      batch_number: 'BATCH-20240423-001',
      test_number: 4,
      test_name: '温度测试',
      standard_value: 25,
      actual_value: 24.8,
      tolerance: '±1°C',
      result: 'PASS',
      instrument: '温度计-001',
      operator: '王五',
      test_time: '2024-04-23 09:45:00',
      data_source: 'auto',
      remarks: '正常',
    },
    {
      id: 'TEST-005',
      product_code: 'PROD-A001',
      batch_number: 'BATCH-20240423-001',
      test_number: 5,
      test_name: '湿度测试',
      standard_value: 50,
      actual_value: 52,
      tolerance: '±5%',
      result: 'RETEST',
      instrument: '湿度计-001',
      operator: '赵六',
      test_time: '2024-04-23 09:50:00',
      data_source: 'manual',
      remarks: '湿度偏高，需要复测',
    },
    {
      id: 'TEST-006',
      product_code: 'PROD-B002',
      batch_number: 'BATCH-20240423-002',
      test_number: 1,
      test_name: '外观检查',
      standard_value: 100,
      actual_value: 95,
      tolerance: '≥95分',
      result: 'PASS',
      instrument: '视觉检测系统',
      operator: '视觉系统',
      test_time: '2024-04-23 10:00:00',
      data_source: 'auto',
      remarks: '外观合格',
    },
    {
      id: 'TEST-007',
      product_code: 'PROD-B002',
      batch_number: 'BATCH-20240423-002',
      test_number: 2,
      test_name: '尺寸测量',
      standard_value: 100,
      actual_value: 100.1,
      tolerance: '±0.2mm',
      result: 'PASS',
      instrument: '三坐标测量机',
      operator: '测量系统',
      test_time: '2024-04-23 10:05:00',
      data_source: 'auto',
      remarks: '尺寸合格',
    },
    {
      id: 'TEST-008',
      product_code: 'PROD-B002',
      batch_number: 'BATCH-20240423-002',
      test_number: 3,
      test_name: '硬度测试',
      standard_value: 60,
      actual_value: 58,
      tolerance: '±2HRC',
      result: 'FAIL',
      instrument: '硬度计-001',
      operator: '钱七',
      test_time: '2024-04-23 10:10:00',
      data_source: 'manual',
      remarks: '硬度不足',
    },
    {
      id: 'TEST-009',
      product_code: 'PROD-B002',
      batch_number: 'BATCH-20240423-002',
      test_number: 4,
      test_name: '拉力测试',
      standard_value: 1000,
      actual_value: 980,
      tolerance: '≥950N',
      result: 'PASS',
      instrument: '拉力试验机',
      operator: '孙八',
      test_time: '2024-04-23 10:15:00',
      data_source: 'manual',
      remarks: '拉力合格',
    },
    {
      id: 'TEST-010',
      product_code: 'PROD-B002',
      batch_number: 'BATCH-20240423-002',
      test_number: 5,
      test_name: '耐压测试',
      standard_value: 3000,
      actual_value: 3200,
      tolerance: '≥3000V',
      result: 'PASS',
      instrument: '耐压测试仪',
      operator: '周九',
      test_time: '2024-04-23 10:20:00',
      data_source: 'auto',
      remarks: '耐压合格',
    },
  ];

  useEffect(() => {
    loadTestData();
  }, []);

  const loadTestData = () => {
    setLoading(true);
    setTimeout(() => {
      setTestRecords(mockTestRecords);
      setFilteredRecords(mockTestRecords);
      
      // 计算统计信息
      const total = mockTestRecords.length;
      const passed = mockTestRecords.filter(r => r.result === 'PASS').length;
      const failed = mockTestRecords.filter(r => r.result === 'FAIL').length;
      const retest = mockTestRecords.filter(r => r.result === 'RETEST').length;
      
      // 计算平均偏差
      const deviations = mockTestRecords.map(r => {
        const deviation = Math.abs(r.actual_value - r.standard_value) / r.standard_value * 100;
        return deviation;
      });
      const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
      
      setSummary({
        total_tests: total,
        passed,
        failed,
        retest,
        pass_rate: (passed / total) * 100,
        avg_deviation: avgDeviation,
      });
      
      setLoading(false);
    }, 1000);
  };

  const handleSearch = (values: any) => {
    let filtered = [...mockTestRecords];
    
    if (values.product_code) {
      filtered = filtered.filter(r => r.product_code.includes(values.product_code));
    }
    
    if (values.batch_number) {
      filtered = filtered.filter(r => r.batch_number.includes(values.batch_number));
    }
    
    if (values.result) {
      filtered = filtered.filter(r => r.result === values.result);
    }
    
    if (values.test_time) {
      const [start, end] = values.test_time;
      filtered = filtered.filter(r => {
        const testTime = dayjs(r.test_time);
        return testTime.isAfter(start) && testTime.isBefore(end);
      });
    }
    
    setFilteredRecords(filtered);
    message.success(`找到 ${filtered.length} 条测试记录`);
  };

  const handleViewDetail = (record: TestRecord) => {
    setSelectedRecord(record);
    setDetailModalVisible(true);
  };

  const handleExport = () => {
    message.success('测试数据导出成功');
  };

  const handleReset = () => {
    searchForm.resetFields();
    setFilteredRecords(mockTestRecords);
  };

  // 测试项目矩阵
  const testMatrix = [
    { number: 1, name: '电压测试', status: 'pass' },
    { number: 2, name: '电流测试', status: 'pass' },
    { number: 3, name: '功率测试', status: 'fail' },
    { number: 4, name: '温度测试', status: 'pass' },
    { number: 5, name: '湿度测试', status: 'retest' },
    { number: 6, name: '外观检查', status: 'pass' },
    { number: 7, name: '尺寸测量', status: 'pass' },
    { number: 8, name: '硬度测试', status: 'fail' },
    { number: 9, name: '拉力测试', status: 'pass' },
    { number: 10, name: '耐压测试', status: 'pass' },
    { number: 11, name: '绝缘测试', status: 'pass' },
    { number: 12, name: '振动测试', status: 'pass' },
    { number: 13, name: '噪音测试', status: 'pass' },
    { number: 14, name: '寿命测试', status: 'testing' },
    { number: 15, name: '环境测试', status: 'pending' },
  ];

  // 表格列定义
  const columns: ColumnsType<TestRecord> = [
    {
      title: '测试ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
    },
    {
      title: '产品编码',
      dataIndex: 'product_code',
      key: 'product_code',
      width: 120,
    },
    {
      title: '批次号',
      dataIndex: 'batch_number',
      key: 'batch_number',
      width: 150,
    },
    {
      title: '测试项目',
      dataIndex: 'test_name',
      key: 'test_name',
      width: 120,
      render: (text, record) => (
        <Space>
          <Text strong>{text}</Text>
          <Text type="secondary">#{record.test_number}</Text>
        </Space>
      ),
    },
    {
      title: '标准值',
      dataIndex: 'standard_value',
      key: 'standard_value',
      width: 100,
      render: (value, record) => (
        <div>
          <div>{value}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            公差: {record.tolerance}
          </Text>
        </div>
      ),
    },
    {
      title: '实测值',
      dataIndex: 'actual_value',
      key: 'actual_value',
      width: 100,
      render: (value, record) => {
        const deviation = Math.abs(value - record.standard_value) / record.standard_value * 100;
        const color = deviation <= 1 ? 'green' : deviation <= 3 ? 'orange' : 'red';
        return (
          <div>
            <Text strong style={{ color }}>{value}</Text>
            <div style={{ fontSize: '12px', color }}>
              偏差: {deviation.toFixed(2)}%
            </div>
          </div>
        );
      },
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      width: 100,
      render: (result) => {
        const color = result === 'PASS' ? 'green' : result === 'FAIL' ? 'red' : 'orange';
        const icon = result === 'PASS' ? <CheckCircleOutlined /> : 
                    result === 'FAIL' ? <CloseCircleOutlined /> : <ClockCircleOutlined />;
        return (
          <Tag color={color} icon={icon}>
            {result === 'PASS' ? '合格' : result === 'FAIL' ? '不合格' : '复测'}
          </Tag>
        );
      },
    },
    {
      title: '测试时间',
      dataIndex: 'test_time',
      key: 'test_time',
      width: 150,
    },
    {
      title: '数据来源',
      dataIndex: 'data_source',
      key: 'data_source',
      width: 100,
      render: (source) => (
        <Tag color={source === 'auto' ? 'blue' : 'purple'}>
          {source === 'auto' ? '自动采集' : '手动录入'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>
        <RadarChartOutlined /> 15道测试数据追溯
      </Title>
      
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总测试数"
              value={summary?.total_tests || 0}
              prefix={<ExperimentOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="合格数"
              value={summary?.passed || 0}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="不合格数"
              value={summary?.failed || 0}
              valueStyle={{ color: '#cf1322' }}
              prefix={<CloseCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="合格率"
              value={summary?.pass_rate || 0}
              precision={2}
              suffix="%"
              valueStyle={{ color: '#1890ff' }}
              prefix={<LineChartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 测试项目矩阵 */}
      <Card 
        title="15道测试项目矩阵" 
        style={{ marginBottom: 16 }}
        extra={
          <Text type="secondary">
            绿点: 合格 | 红点: 不合格 | 黄点: 复测 | 灰点: 待测
          </Text>
        }
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          {testMatrix.map((test) => (
            <Tooltip key={test.number} title={`${test.name} - ${test.status}`}>
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '8px',
                  backgroundColor: 
                    test.status === 'pass' ? '#f6ffed' :
                    test.status === 'fail' ? '#fff2e8' :
                    test.status === 'retest' ? '#fffbe6' :
                    test.status === 'testing' ? '#e6f7ff' : '#f5f5f5',
                  border: `2px solid ${
                    test.status === 'pass' ? '#52c41a' :
                    test.status === 'fail' ? '#ff4d4f' :
                    test.status === 'retest' ? '#faad14' :
                    test.status === 'testing' ? '#1890ff' : '#d9d9d9'
                  }`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  {test.number}
                </div>
                <div style={{ fontSize: '12px', textAlign: 'center', marginTop: '4px' }}>
                  {test.name}
                </div>
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: 
                      test.status === 'pass' ? '#52c41a' :
                      test.status === 'fail' ? '#ff4d4f' :
                      test.status === 'retest' ? '#faad14' :
                      test.status === 'testing' ? '#1890ff' : '#d9d9d9',
                    marginTop: '4px',
                  }}
                />
              </div>
            </Tooltip>
          ))}
        </div>
      </Card>

      {/* 搜索和过滤 */}
      <Card 
        title="测试数据查询" 
        style={{ marginBottom: 16 }}
        extra={
          <Space>
            <Button icon={<FilterOutlined />} onClick={handleReset}>
              重置
            </Button>
            <Button 
              type="primary" 
              icon={<DownloadOutlined />} 
              onClick={handleExport}
            >
              导出数据
            </Button>
          </Space>
        }
      >
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
        >
          <Form.Item name="product_code" label="产品编码">
            <Input placeholder="输入产品编码" style={{ width: 150 }} />
          </Form.Item>

          <Form.Item name="batch_number" label="批次号">
            <Input placeholder="输入批次号" style={{ width: 180 }} />
          </Form.Item>

          <Form.Item name="result" label="测试结果">
            <Select placeholder="选择结果" style={{ width: 120 }}>
              <Option value="PASS">合格</Option>
              <Option value="FAIL">不合格</Option>
              <Option value="RETEST">复测</Option>
            </Select>
          </Form.Item>

          <Form.Item name="test_time" label="测试时间">
            <RangePicker showTime />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              icon={<SearchOutlined />}
            >
              搜索
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 测试数据表格 */}
      <Card title="测试数据记录">
        <Table
          columns={columns}
          dataSource={filteredRecords}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1300 }}
        />
      </Card>

      {/* 仪器数据展示区 */}
      <Card 
        title="仪器自动数据展示区" 
        style={{ marginTop: 16 }}
        extra={
          <Text type="secondary">实时数据更新</Text>
        }
      >
        <Row gutter={16}>
          <Col span={8}>
            <Card size="small" title="电压表-001">
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ color: '#1890ff' }}>219.8V</Title>
                <Progress percent={95} status="active" />
                <Text type="secondary">标准: 220V ±1%</Text>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="电流表-001">
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ color: '#52c41a' }}>10.2A</Title>
                <Progress percent={98} status="active" />
                <Text type="secondary">标准: 10A ±2%</Text>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" title="功率计-001">
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ color: '#ff4d4f' }}>2250W</Title>
                <Progress percent={102} status="exception" />
                <Text type="secondary">标准: 2200W ±3%</Text>
              </div>
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 测试详情模态框 */}
      <Modal
        title="测试数据详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={600}
        footer={null}
      >
        {selectedRecord && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="测试ID">{selectedRecord.id}</Descriptions.Item>
              <Descriptions.Item label="产品编码">{selectedRecord.product_code}</Descriptions.Item>
              <Descriptions.Item label="批次号">{selectedRecord.batch_number}</Descriptions.Item>
              <Descriptions.Item label="测试项目">
                {selectedRecord.test_name} (#{selectedRecord.test_number})
              </Descriptions.Item>
              <Descriptions.Item label="标准值">
                {selectedRecord.standard_value} {selectedRecord.tolerance}
              </Descriptions.Item>
              <Descriptions.Item label="实测值">
                <Text 
                  strong 
                  style={{
                    color: selectedRecord.result === 'PASS' ? '#52c41a' : 
                           selectedRecord.result === 'FAIL' ? '#ff4d4f' : '#faad14'
                  }}
                >
                  {selectedRecord.actual_value}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="偏差">
                {((Math.abs(selectedRecord.actual_value - selectedRecord.standard_value) / selectedRecord.standard_value) * 100).toFixed(2)}%
              </Descriptions.Item>
              <Descriptions.Item label="测试结果">
                <Tag 
                  color={selectedRecord.result === 'PASS' ? 'green' : 
                         selectedRecord.result === 'FAIL' ? 'red' : 'orange'}
                >
                  {selectedRecord.result === 'PASS' ? '合格' : 
                   selectedRecord.result === 'FAIL' ? '不合格' : '复测'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="测试仪器">{selectedRecord.instrument}</Descriptions.Item>
              <Descriptions.Item label="操作员">{selectedRecord.operator}</Descriptions.Item>
              <Descriptions.Item label="测试时间">{selectedRecord.test_time}</Descriptions.Item>
              <Descriptions.Item label="数据来源">
                <Tag color={selectedRecord.data_source === 'auto' ? 'blue' : 'purple'}>
                  {selectedRecord.data_source === 'auto' ? '自动采集' : '手动录入'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>
                {selectedRecord.remarks}
              </Descriptions.Item>
            </Descriptions>

            {/* 数据趋势分析 */}
            <div style={{ marginTop: 24 }}>
              <Title level={5}>数据趋势分析</Title>
              <Alert
                message={
                  selectedRecord.result === 'PASS' ? 
                  '测试数据在正常范围内' :
                  selectedRecord.result === 'FAIL' ? 
                  '测试数据超出公差范围，需要调整工艺参数' :
                  '测试数据接近临界值，建议复测确认'
                }
                type={
                  selectedRecord.result === 'PASS' ? 'success' :
                  selectedRecord.result === 'FAIL' ? 'error' : 'warning'
                }
                showIcon
              />
            </div>

            {/* 历史数据对比 */}
            <div style={{ marginTop: 24 }}>
              <Title level={5}>历史数据对比</Title>
              <Timeline>
                <Timeline.Item color="green">
                  <p>2024-04-22 09:30:00 - 219.9V (合格)</p>
                </Timeline.Item>
                <Timeline.Item color="green">
                  <p>2024-04-21 09:30:00 - 220.1V (合格)</p>
                </Timeline.Item>
                <Timeline.Item color="green">
                  <p>2024-04-20 09:30:00 - 219.8V (合格)</p>
                </Timeline.Item>
                <Timeline.Item color="green">
                  <p>2024-04-19 09:30:00 - 220.2V (合格)</p>
                </Timeline.Item>
              </Timeline>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TestDataTrace;