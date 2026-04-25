import React, { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Button,
  Space,
  Tag,
  Timeline,
  Table,
  message,
  Spin,
  Row,
  Col,
  Statistic,
  Typography,
  Divider,
  Image,
  Progress,
} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
  CameraOutlined,
  UserOutlined,
  CalendarOutlined,
  BarcodeOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface InspectionDetail {
  id: number;
  inspection_number: string;
  order_number: string;
  material_code: string;
  material_name: string;
  supplier: string;
  batch_number: string;
  quantity: number;
  inspection_type: string;
  inspector: string;
  inspection_date: string;
  sample_size: number;
  defect_count: number;
  result: 'PASS' | 'FAIL' | 'CONDITIONAL';
  status: 'PENDING' | 'COMPLETED' | 'REVIEW';
  notes: string;
  defects: Array<{
    type: string;
    count: number;
    description: string;
  }>;
  images: string[];
  history: Array<{
    action: string;
    operator: string;
    time: string;
    result: string;
  }>;
}

const QualityInspectionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<InspectionDetail | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: InspectionDetail = {
        id: Number(id) || 42,
        inspection_number: 'IQC-2026-0042',
        order_number: 'PO-2026-0042',
        material_code: 'ELEC-001',
        material_name: '贴片电阻 10KΩ',
        supplier: '深圳华强电子科技有限公司',
        batch_number: 'B20260415',
        quantity: 10000,
        inspection_type: 'INCOMING',
        inspector: '张三',
        inspection_date: '2026-04-22',
        sample_size: 200,
        defect_count: 1,
        result: 'CONDITIONAL',
        status: 'COMPLETED',
        notes: '外观有个别划痕，让步接收',
        defects: [
          { type: '外观不良', count: 1, description: '个别电阻表面有轻微划痕，不影响使用' },
        ],
        images: [],
        history: [
          { action: '创建检验单', operator: '张三', time: '2026-04-22 09:30', result: '' },
          { action: '完成抽检', operator: '张三', time: '2026-04-22 10:15', result: '条件合格' },
          { action: '审核通过', operator: '李四', time: '2026-04-22 11:00', result: '让步接收' },
        ],
      };
      setData(mockData);
    } catch (error) {
      message.error('获取检验详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  if (loading || !data) return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;

  const resultTag = (result: string) => {
    const map: Record<string, { color: string; text: string }> = {
      PASS: { color: 'success', text: '合格' },
      FAIL: { color: 'error', text: '不合格' },
      CONDITIONAL: { color: 'warning', text: '让步接收' },
    };
    return <Tag color={map[result]?.color} style={{ fontSize: 14, padding: '2px 12px' }}>{map[result]?.text}</Tag>;
  };

  const typeLabel = (t: string) => {
    const map: Record<string, string> = {
      INCOMING: '来料检验(IQC)',
      IN_PROCESS: '制程检验(IPQC)',
      FINAL: '出货检验(OQC)',
    };
    return map[t] || t;
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/quality/inspections')}>返回列表</Button>
          <Button type="primary" icon={<EditOutlined />} onClick={() => navigate(`/quality/inspections/${id}/edit`)}>编辑</Button>
          <Button icon={<FileTextOutlined />} onClick={() => message.success('检验报告已导出')}>导出报告</Button>
        </Space>

        <Row gutter={24}>
          <Col span={16}>
            <Space size={16}>
              <div style={{
                width: 56, height: 56, borderRadius: 12,
                background: 'linear-gradient(135deg, #52c41a, #389e0d)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <FileTextOutlined style={{ fontSize: 28, color: '#fff' }} />
              </div>
              <div>
                <Title level={4} style={{ margin: 0 }}>{data.inspection_number}</Title>
                <Space style={{ marginTop: 4 }}>
                  <Tag color="blue">{typeLabel(data.inspection_type)}</Tag>
                  {resultTag(data.result)}
                  <Text type="secondary">{data.inspection_date}</Text>
                </Space>
              </div>
            </Space>
          </Col>
          <Col span={8}>
            <Space direction="vertical" align="end" size={4}>
              <Text><BarcodeOutlined /> 物料：{data.material_code} - {data.material_name}</Text>
              <Text><UserOutlined /> 检验员：{data.inspector}</Text>
              <Text><CalendarOutlined /> 检验日期：{data.inspection_date}</Text>
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={4}><Card size="small"><Statistic title="来料数量" value={data.quantity.toLocaleString()} suffix="件" /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="抽检数量" value={data.sample_size} suffix="件" /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="不良数量" value={data.defect_count} suffix="件" valueStyle={{ color: data.defect_count > 0 ? '#f5222d' : '#52c41a' }} /></Card></Col>
        <Col span={4}><Card size="small">
          <Statistic title="不良率" value={data.sample_size > 0 ? ((data.defect_count / data.sample_size) * 100).toFixed(2) : 0} suffix="%" valueStyle={{ color: data.defect_count > 0 ? '#faad14' : '#52c41a' }} />
        </Card></Col>
        <Col span={4}><Card size="small"><Statistic title="供应商" value={data.supplier || '-'} valueStyle={{ fontSize: 14 }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="批次号" value={data.batch_number || '-'} valueStyle={{ fontSize: 14 }} /></Card></Col>
      </Row>

      <Row gutter={16}>
        <Col span={16}>
          <Card title="基本信息" style={{ marginBottom: 16 }}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="检验单号">{data.inspection_number}</Descriptions.Item>
              <Descriptions.Item label="关联单号">{data.order_number}</Descriptions.Item>
              <Descriptions.Item label="物料编码">{data.material_code}</Descriptions.Item>
              <Descriptions.Item label="物料名称">{data.material_name}</Descriptions.Item>
              <Descriptions.Item label="检验类型">{typeLabel(data.inspection_type)}</Descriptions.Item>
              <Descriptions.Item label="检验员">{data.inspector}</Descriptions.Item>
              <Descriptions.Item label="来料数量">{data.quantity.toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="批次号">{data.batch_number}</Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>{data.notes}</Descriptions.Item>
            </Descriptions>
          </Card>

          {data.defects.length > 0 && (
            <Card title="不良记录" style={{ marginBottom: 16 }}>
              <Table
                dataSource={data.defects}
                columns={[
                  { title: '不良类型', dataIndex: 'type', width: 150 },
                  { title: '数量', dataIndex: 'count', width: 100 },
                  { title: '描述', dataIndex: 'description' },
                ]}
                rowKey="type"
                pagination={false}
                summary={() => (
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0}><Text strong>合计</Text></Table.Summary.Cell>
                    <Table.Summary.Cell index={1}><Text strong type="danger">{data.defects.reduce((s, d) => s + d.count, 0)}</Text></Table.Summary.Cell>
                    <Table.Summary.Cell index={2} />
                  </Table.Summary.Row>
                )}
              />
            </Card>
          )}

          {data.images.length > 0 && (
            <Card title="检验图片" style={{ marginBottom: 16 }}>
              <Image.PreviewGroup>
                <Space>
                  {data.images.map((img, i) => (
                    <Image key={i} width={120} src={img} />
                  ))}
                </Space>
              </Image.PreviewGroup>
            </Card>
          )}
        </Col>

        <Col span={8}>
          <Card title="操作记录">
            <Timeline
              items={data.history.map((h, i) => ({
                color: i === 0 ? 'blue' : 'gray',
                children: (
                  <div>
                    <Text strong>{h.action}</Text>
                    <br />
                    <Text type="secondary">{h.operator} - {h.time}</Text>
                    {h.result && <div><Tag>{h.result}</Tag></div>}
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default QualityInspectionDetail;
