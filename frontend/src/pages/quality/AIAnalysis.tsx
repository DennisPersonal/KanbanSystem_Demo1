import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Form,
  Input,
  Select,
  Table,
  Tag,
  Progress,
  Modal,
  message,
  Timeline,
  Descriptions,
  Statistic,
  Alert,
  Space,
  Typography,
  Collapse,
} from 'antd';
import {
  RobotOutlined,
  LineChartOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  BulbOutlined,
  HistoryOutlined,
  SearchOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

interface AIAnalysisResult {
  analysis_id: string;
  timestamp: string;
  defect_summary: {
    description: string;
    type: string;
    location: string;
  };
  pattern_matching: Array<{
    category: string;
    pattern: string;
    confidence: number;
    solution: string;
  }>;
  root_cause_analysis: Array<{
    cause: string;
    category: string;
    confidence: number;
    evidence: string;
  }>;
  recommendations: Array<{
    action: string;
    priority: string;
    responsible: string;
    timeline: string;
  }>;
  risk_assessment: {
    score: number;
    level: 'critical' | 'high' | 'medium' | 'low';
    factors: string[];
  };
  confidence_score: number;
  next_steps: string[];
}

interface PredictiveAnalysis {
  predictions: Array<{
    type: string;
    description: string;
    confidence: number;
    reason: string;
    suggestion: string;
  }>;
  risk_level: string;
  recommendations: string[];
}

const AIAnalysis: React.FC = () => {
  const [analysisForm] = Form.useForm();
  const [predictiveForm] = Form.useForm();
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [predictiveResult, setPredictiveResult] = useState<PredictiveAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [predictiveLoading, setPredictiveLoading] = useState(false);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<AIAnalysisResult | null>(null);

  // 模拟历史分析数据
  const mockHistoryData = [
    {
      id: 'AI-20240423001',
      defect_description: '产品表面划痕，尺寸偏大',
      defect_type: '外观不良',
      analysis_time: '2024-04-23 10:30',
      confidence: 85,
      risk_level: 'medium',
      root_cause: '工艺参数不当',
      status: 'completed',
    },
    {
      id: 'AI-20240422001',
      defect_description: '焊接不良，虚焊点',
      defect_type: '焊接缺陷',
      analysis_time: '2024-04-22 14:20',
      confidence: 92,
      risk_level: 'high',
      root_cause: '设备温度不稳定',
      status: 'completed',
    },
    {
      id: 'AI-20240421001',
      defect_description: '装配间隙过大',
      defect_type: '装配问题',
      analysis_time: '2024-04-21 09:15',
      confidence: 78,
      risk_level: 'low',
      root_cause: '夹具磨损',
      status: 'completed',
    },
  ];

  useEffect(() => {
    // 加载历史数据
    setHistoryData(mockHistoryData);
  }, []);

  // 执行AI分析
  const handleAnalysis = async (values: any) => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 模拟分析结果
      const mockResult: AIAnalysisResult = {
        analysis_id: `AI-${Date.now()}`,
        timestamp: new Date().toISOString(),
        defect_summary: {
          description: values.description,
          type: values.defect_type,
          location: values.location || '未指定',
        },
        pattern_matching: [
          {
            category: 'process_problems',
            pattern: '工艺参数不当',
            confidence: 0.85,
            solution: '调整工艺参数，优化生产流程',
          },
          {
            category: 'material_problems',
            pattern: '物料质量问题',
            confidence: 0.72,
            solution: '加强来料检验，与供应商沟通',
          },
        ],
        root_cause_analysis: [
          {
            cause: '温度控制不稳定',
            category: 'process_problems',
            confidence: 0.88,
            evidence: '历史数据显示温度波动较大',
          },
          {
            cause: '操作员技能不足',
            category: 'human_problems',
            confidence: 0.65,
            evidence: '新员工操作，培训记录不完整',
          },
        ],
        recommendations: [
          {
            action: '优化温度控制参数',
            priority: 'high',
            responsible: '工艺工程部',
            timeline: '立即',
          },
          {
            action: '加强操作员培训',
            priority: 'medium',
            responsible: '人力资源部',
            timeline: '1周内',
          },
          {
            action: '增加巡检频率',
            priority: 'medium',
            responsible: '生产部',
            timeline: '立即',
          },
        ],
        risk_assessment: {
          score: 68,
          level: 'medium',
          factors: [
            '发现2个潜在根因',
            '最高置信度: 0.88',
            '需要立即分析处理',
          ],
        },
        confidence_score: 82.5,
        next_steps: [
          '立即停止相关生产批次',
          '召开质量分析会议',
          '实施临时对策',
          '跟踪改善效果',
        ],
      };
      
      setAnalysisResult(mockResult);
      message.success('AI分析完成');
      
      // 添加到历史记录
      setHistoryData(prev => [{
        id: mockResult.analysis_id,
        defect_description: values.description.substring(0, 50) + '...',
        defect_type: values.defect_type,
        analysis_time: new Date().toLocaleString(),
        confidence: mockResult.confidence_score,
        risk_level: mockResult.risk_assessment.level,
        root_cause: mockResult.root_cause_analysis[0]?.cause || '未知',
        status: 'completed',
      }, ...prev]);
      
    } catch (error) {
      message.error('分析失败');
    } finally {
      setLoading(false);
    }
  };

  // 执行预测性分析
  const handlePredictiveAnalysis = async (values: any) => {
    setPredictiveLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 模拟预测结果
      const mockPredictiveResult: PredictiveAnalysis = {
        predictions: [
          {
            type: 'defect_pattern',
            description: '预测可能出现外观不良问题',
            confidence: 0.82,
            reason: '历史出现频率: 82%',
            suggestion: '加强相关工序的质量控制',
          },
          {
            type: 'material_risk',
            description: '物料 MAT-001 可能存在质量问题',
            confidence: 0.75,
            reason: '与该物料相关的不良品占比: 75%',
            suggestion: '加强该物料的来料检验',
          },
          {
            type: 'equipment_risk',
            description: '设备 注塑机-01 可能需要维护',
            confidence: 0.68,
            reason: '设备运行时间已超过维护周期',
            suggestion: '安排预防性维护',
          },
        ],
        risk_level: 'medium',
        recommendations: [
          '增加抽样检验频率',
          '监控关键工艺参数',
          '安排操作员培训',
          '定期检查设备状态',
        ],
      };
      
      setPredictiveResult(mockPredictiveResult);
      message.success('预测性分析完成');
      
    } catch (error) {
      message.error('预测分析失败');
    } finally {
      setPredictiveLoading(false);
    }
  };

  // 查看分析详情
  const handleViewDetail = (record: any) => {
    // 在实际应用中，这里应该根据ID从API获取详细数据
    setSelectedAnalysis(analysisResult);
    setDetailModalVisible(true);
  };

  // 历史记录表格列定义
  const historyColumns: ColumnsType<any> = [
    {
      title: '分析ID',
      dataIndex: 'id',
      key: 'id',
      width: 150,
    },
    {
      title: '不良描述',
      dataIndex: 'defect_description',
      key: 'defect_description',
      width: 200,
      ellipsis: true,
    },
    {
      title: '不良类型',
      dataIndex: 'defect_type',
      key: 'defect_type',
      width: 120,
    },
    {
      title: '分析时间',
      dataIndex: 'analysis_time',
      key: 'analysis_time',
      width: 180,
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      width: 120,
      render: (confidence) => (
        <Progress percent={confidence} size="small" />
      ),
    },
    {
      title: '风险等级',
      dataIndex: 'risk_level',
      key: 'risk_level',
      width: 100,
      render: (level) => {
        const color = level === 'critical' ? 'red' : 
                     level === 'high' ? 'orange' : 
                     level === 'medium' ? 'blue' : 'green';
        return <Tag color={color}>{level}</Tag>;
      },
    },
    {
      title: '主要根因',
      dataIndex: 'root_cause',
      key: 'root_cause',
      width: 150,
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button type="link" onClick={() => handleViewDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>
        <RobotOutlined /> AI智能质量分析
      </Title>
      
      <Row gutter={16}>
        {/* 左侧：AI分析表单 */}
        <Col span={12}>
          <Card 
            title="不良品AI分析" 
            extra={<BulbOutlined />}
            style={{ marginBottom: 16 }}
          >
            <Form
              form={analysisForm}
              layout="vertical"
              onFinish={handleAnalysis}
            >
              <Form.Item
                name="defect_type"
                label="不良类型"
                rules={[{ required: true, message: '请选择不良类型' }]}
              >
                <Select placeholder="请选择不良类型">
                  <Option value="外观不良">外观不良</Option>
                  <Option value="尺寸不良">尺寸不良</Option>
                  <Option value="功能不良">功能不良</Option>
                  <Option value="装配不良">装配不良</Option>
                  <Option value="焊接不良">焊接不良</Option>
                  <Option value="其他">其他</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="description"
                label="不良描述"
                rules={[{ required: true, message: '请输入不良描述' }]}
              >
                <TextArea
                  placeholder="请详细描述不良现象、位置、特征等"
                  rows={4}
                />
              </Form.Item>

              <Form.Item
                name="location"
                label="不良位置"
              >
                <Input placeholder="如：产品正面、焊接点、装配接口等" />
              </Form.Item>

              <Form.Item
                name="material_code"
                label="物料编码"
              >
                <Input placeholder="可选：输入相关物料编码" />
              </Form.Item>

              <Form.Item
                name="production_line"
                label="生产线"
              >
                <Select placeholder="可选：选择生产线">
                  <Option value="生产线A">生产线A</Option>
                  <Option value="生产线B">生产线B</Option>
                  <Option value="生产线C">生产线C</Option>
                </Select>
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={loading}
                  icon={<PlayCircleOutlined />}
                  block
                >
                  开始AI分析
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {/* 预测性分析 */}
          <Card 
            title="预测性质量分析" 
            extra={<LineChartOutlined />}
          >
            <Form
              form={predictiveForm}
              layout="vertical"
              onFinish={handlePredictiveAnalysis}
              initialValues={{
                time_period: '7d',
                confidence_threshold: 0.7,
              }}
            >
              <Form.Item
                name="production_line"
                label="生产线"
              >
                <Select placeholder="选择生产线（可选）">
                  <Option value="all">全部生产线</Option>
                  <Option value="生产线A">生产线A</Option>
                  <Option value="生产线B">生产线B</Option>
                  <Option value="生产线C">生产线C</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="material_code"
                label="物料编码"
              >
                <Input placeholder="输入物料编码（可选）" />
              </Form.Item>

              <Form.Item
                name="time_period"
                label="分析周期"
              >
                <Select>
                  <Option value="7d">最近7天</Option>
                  <Option value="30d">最近30天</Option>
                  <Option value="90d">最近90天</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="confidence_threshold"
                label="置信度阈值"
              >
                <Select>
                  <Option value={0.6}>60%</Option>
                  <Option value={0.7}>70%</Option>
                  <Option value={0.8}>80%</Option>
                  <Option value={0.9}>90%</Option>
                </Select>
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={predictiveLoading}
                  icon={<LineChartOutlined />}
                  block
                >
                  执行预测分析
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* 右侧：分析结果 */}
        <Col span={12}>
          {analysisResult ? (
            <Card 
              title="AI分析结果" 
              extra={
                <Tag color="blue">
                  置信度: {analysisResult.confidence_score.toFixed(1)}%
                </Tag>
              }
              style={{ marginBottom: 16 }}
            >
              {/* 风险等级 */}
              <Alert
                message={`风险等级: ${analysisResult.risk_assessment.level.toUpperCase()}`}
                type={
                  analysisResult.risk_assessment.level === 'critical' ? 'error' :
                  analysisResult.risk_assessment.level === 'high' ? 'warning' :
                  analysisResult.risk_assessment.level === 'medium' ? 'info' : 'success'
                }
                showIcon
                style={{ marginBottom: 16 }}
              />

              {/* 根因分析 */}
              <Collapse defaultActiveKey={['1']} style={{ marginBottom: 16 }}>
                <Panel header="根因分析" key="1">
                  {analysisResult.root_cause_analysis.map((cause, index) => (
                    <div key={index} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text strong>{cause.cause}</Text>
                        <Tag color="blue">{cause.category}</Tag>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666' }}>
                        <span>置信度: {(cause.confidence * 100).toFixed(1)}%</span>
                        <span>证据: {cause.evidence}</span>
                      </div>
                    </div>
                  ))}
                </Panel>

                <Panel header="改善建议" key="2">
                  {analysisResult.recommendations.map((rec, index) => (
                    <div key={index} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text strong>{rec.action}</Text>
                        <Tag color={rec.priority === 'high' ? 'red' : 'orange'}>
                          {rec.priority === 'high' ? '高优先级' : '中优先级'}
                        </Tag>
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        负责人: {rec.responsible} | 时间: {rec.timeline}
                      </div>
                    </div>
                  ))}
                </Panel>

                <Panel header="下一步行动" key="3">
                  <Timeline>
                    {analysisResult.next_steps.map((step, index) => (
                      <Timeline.Item key={index} dot={<CheckCircleOutlined />}>
                        {step}
                      </Timeline.Item>
                    ))}
                  </Timeline>
                </Panel>
              </Collapse>

              {/* 统计信息 */}
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic
                    title="风险评分"
                    value={analysisResult.risk_assessment.score}
                    suffix="/100"
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="发现根因"
                    value={analysisResult.root_cause_analysis.length}
                    suffix="个"
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="改善建议"
                    value={analysisResult.recommendations.length}
                    suffix="条"
                  />
                </Col>
              </Row>
            </Card>
          ) : (
            <Card title="分析结果" style={{ marginBottom: 16 }}>
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <RobotOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                <Title level={4} style={{ color: '#666' }}>
                  等待分析结果
                </Title>
                <Text type="secondary">
                  请在左侧输入不良品信息，然后点击"开始AI分析"
                </Text>
              </div>
            </Card>
          )}

          {/* 预测性分析结果 */}
          {predictiveResult && (
            <Card 
              title="预测性分析结果" 
              extra={
                <Tag color={
                  predictiveResult.risk_level === 'high' ? 'red' :
                  predictiveResult.risk_level === 'medium' ? 'orange' : 'green'
                }>
                  风险等级: {predictiveResult.risk_level}
                </Tag>
              }
            >
              <Alert
                message="质量预警"
                description="基于历史数据的预测分析，建议提前采取预防措施"
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
              />

              {predictiveResult.predictions.map((prediction, index) => (
                <Card 
                  key={index} 
                  size="small" 
                  style={{ marginBottom: 12 }}
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{prediction.description}</span>
                      <Progress 
                        percent={prediction.confidence * 100} 
                        size="small" 
                        style={{ width: 100 }}
                      />
                    </div>
                  }
                >
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    <div>原因: {prediction.reason}</div>
                    <div>建议: {prediction.suggestion}</div>
                  </div>
                </Card>
              ))}

              <div style={{ marginTop: 16 }}>
                <Text strong>推荐措施:</Text>
                <ul style={{ marginTop: 8 }}>
                  {predictiveResult.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            </Card>
          )}
        </Col>
      </Row>

      {/* 历史分析记录 */}
      <Card 
        title="历史分析记录" 
        extra={<HistoryOutlined />}
        style={{ marginTop: 16 }}
      >
        <Table
          columns={historyColumns}
          dataSource={historyData}
          rowKey="id"
          pagination={{ pageSize: 5 }}
        />
      </Card>

      {/* 分析详情模态框 */}
      <Modal
        title="AI分析详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={800}
        footer={null}
      >
        {selectedAnalysis && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="分析ID">{selectedAnalysis.analysis_id}</Descriptions.Item>
              <Descriptions.Item label="分析时间">
                {new Date(selectedAnalysis.timestamp).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="不良类型" span={2}>
                {selectedAnalysis.defect_summary.type}
              </Descriptions.Item>
              <Descriptions.Item label="不良描述" span={2}>
                {selectedAnalysis.defect_summary.description}
              </Descriptions.Item>
              <Descriptions.Item label="置信度">
                <Progress percent={selectedAnalysis.confidence_score} />
              </Descriptions.Item>
              <Descriptions.Item label="风险等级">
                <Tag color={
                  selectedAnalysis.risk_assessment.level === 'critical' ? 'red' :
                  selectedAnalysis.risk_assessment.level === 'high' ? 'orange' :
                  selectedAnalysis.risk_assessment.level === 'medium' ? 'blue' : 'green'
                }>
                  {selectedAnalysis.risk_assessment.level}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <Title level={5}>根因分析:</Title>
              {selectedAnalysis.root_cause_analysis.map((cause, index) => (
                <Alert
                  key={index}
                  message={cause.cause}
                  description={`类别: ${cause.category} | 置信度: ${(cause.confidence * 100).toFixed(1)}%`}
                  type="info"
                  style={{ marginBottom: 8 }}
                />
              ))}
            </div>

            <div style={{ marginTop: 24 }}>
              <Title level={5}>改善建议:</Title>
              <Timeline>
                {selectedAnalysis.recommendations.map((rec, index) => (
                  <Timeline.Item key={index} color="green">
                    <p>{rec.action}</p>
                    <p style={{ fontSize: '12px', color: '#666' }}>
                      负责人: {rec.responsible} | 优先级: {rec.priority} | 时间: {rec.timeline}
                    </p>
                  </Timeline.Item>
                ))}
              </Timeline>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AIAnalysis;