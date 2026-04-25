import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Progress,
  Tag,
  Typography,
  Space,
  Select,
  DatePicker,
  Button,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  RiseOutlined,
  FallOutlined,
  BarChartOutlined,
  PieChartOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface QualityStat {
  total_inspections: number;
  pass_count: number;
  fail_count: number;
  pass_rate: number;
  defect_rate: number;
  total_defects: number;
  month_defect_trend: number[];
  defect_by_type: Array<{ type: string; count: number; pct: number }>;
  defect_by_source: Array<{ source: string; count: number; pct: number }>;
  top_defects: Array<{ defect: string; count: number; trend: 'up' | 'down' | 'stable' }>;
  daily_stats: Array<{ date: string; inspections: number; pass: number; fail: number }>;
}

const QualityStatistics: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<QualityStat | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: QualityStat = {
        total_inspections: 1846,
        pass_count: 1758,
        fail_count: 88,
        pass_rate: 95.2,
        defect_rate: 4.8,
        total_defects: 156,
        month_defect_trend: [12, 8, 15, 10, 6, 18, 9, 14, 11, 7, 5, 13, 9, 16, 8, 12, 10, 6, 14, 7, 11, 9, 13, 5, 8, 12, 6, 10, 15, 7],
        defect_by_type: [
          { type: '外观不良', count: 52, pct: 33.3 },
          { type: '尺寸不良', count: 38, pct: 24.4 },
          { type: '功能不良', count: 28, pct: 17.9 },
          { type: '材料不良', count: 22, pct: 14.1 },
          { type: '包装不良', count: 16, pct: 10.3 },
        ],
        defect_by_source: [
          { source: '来料检验(IQC)', count: 62, pct: 39.7 },
          { source: '制程检验(IPQC)', count: 48, pct: 30.8 },
          { source: '出货检验(OQC)', count: 28, pct: 17.9 },
          { source: '客户投诉', count: 18, pct: 11.5 },
        ],
        top_defects: [
          { defect: '表面划痕', count: 28, trend: 'down' },
          { defect: '焊接虚焊', count: 22, trend: 'up' },
          { defect: '尺寸超差', count: 18, trend: 'stable' },
          { defect: '装配松动', count: 15, trend: 'down' },
          { defect: '标签错误', count: 12, trend: 'down' },
        ],
        daily_stats: [
          { date: '04-17', inspections: 85, pass: 82, fail: 3 },
          { date: '04-18', inspections: 92, pass: 88, fail: 4 },
          { date: '04-19', inspections: 78, pass: 75, fail: 3 },
          { date: '04-20', inspections: 95, pass: 90, fail: 5 },
          { date: '04-21', inspections: 88, pass: 84, fail: 4 },
          { date: '04-22', inspections: 102, pass: 97, fail: 5 },
          { date: '04-23', inspections: 65, pass: 62, fail: 3 },
        ],
      };
      setStats(mockData);
    } catch (error) {
      message.error('获取统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const miniBar = (value: number, max: number, color: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 8, backgroundColor: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${(value / max) * 100}%`, height: '100%', backgroundColor: color, borderRadius: 4 }} />
      </div>
      <Text style={{ fontSize: 12, minWidth: 40 }}>{value}</Text>
    </div>
  );

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={4}><Card size="small"><Statistic title="总检验数" value={stats?.total_inspections || 0} prefix={<BarChartOutlined />} valueStyle={{ color: '#1890ff' }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="合格数" value={stats?.pass_count || 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col span={4}><Card size="small"><Statistic title="不合格数" value={stats?.fail_count || 0} prefix={<CloseCircleOutlined />} valueStyle={{ color: '#f5222d' }} /></Card></Col>
        <Col span={4}><Card size="small">
          <Statistic title="合格率" value={stats?.pass_rate || 0} suffix="%" prefix={<RiseOutlined />}
            valueStyle={{ color: (stats?.pass_rate || 0) >= 95 ? '#52c41a' : (stats?.pass_rate || 0) >= 90 ? '#faad14' : '#f5222d' }} />
        </Card></Col>
        <Col span={4}><Card size="small">
          <Statistic title="不良率" value={stats?.defect_rate || 0} suffix="%" prefix={<FallOutlined />} valueStyle={{ color: '#f5222d' }} />
        </Card></Col>
        <Col span={4}><Card size="small"><Statistic title="不良项数" value={stats?.total_defects || 0} prefix={<WarningOutlined />} valueStyle={{ color: '#faad14' }} /></Card></Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="不良类型分布" style={{ marginBottom: 16 }}>
            {(stats?.defect_by_type || []).map((d, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text>{d.type}</Text>
                  <Text type="secondary">{d.pct}%</Text>
                </div>
                <Progress percent={d.pct} size="small" strokeColor={['#f5222d', '#faad14', '#1890ff', '#722ed1', '#13c2c2'][i]} />
              </div>
            ))}
          </Card>
        </Col>

        <Col span={12}>
          <Card title="不良来源分布" style={{ marginBottom: 16 }}>
            {(stats?.defect_by_source || []).map((d, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text>{d.source}</Text>
                  <Text type="secondary">{d.pct}%</Text>
                </div>
                <Progress percent={d.pct} size="small" strokeColor={['#1890ff', '#722ed1', '#13c2c2', '#f5222d'][i]} />
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card
            title="TOP不良项"
            extra={
              <Space>
                <RangePicker size="small" />
                <Button size="small" icon={<ReloadOutlined />} onClick={fetchData} />
              </Space>
            }
            style={{ marginBottom: 16 }}
          >
            {(stats?.top_defects || []).map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < 4 ? '1px solid #f0f0f0' : 'none' }}>
                <Space>
                  <Text style={{ width: 24, textAlign: 'center', fontWeight: 'bold', color: i < 3 ? '#f5222d' : '#666' }}>{i + 1}</Text>
                  <Text>{d.defect}</Text>
                </Space>
                <Space>
                  {d.trend === 'up' && <RiseOutlined style={{ color: '#f5222d' }} />}
                  {d.trend === 'down' && <FallOutlined style={{ color: '#52c41a' }} />}
                  {d.trend === 'stable' && <WarningOutlined style={{ color: '#faad14' }} />}
                  <Text strong>{d.count}</Text>
                </Space>
              </div>
            ))}
          </Card>
        </Col>

        <Col span={12}>
          <Card title="近7日检验趋势" style={{ marginBottom: 16 }}>
            <Table
              dataSource={stats?.daily_stats || []}
              columns={[
                { title: '日期', dataIndex: 'date', width: 80 },
                { title: '检验数', dataIndex: 'inspections', width: 80 },
                {
                  title: '合格/不合格', key: 'rate', render: (_, r) => (
                    <Space>
                      <Tag color="success">{r.pass}</Tag>
                      <Tag color="error">{r.fail}</Tag>
                    </Space>
                  ),
                },
                {
                  title: '合格率', key: 'pass_rate', render: (_, r) => (
                    <Progress percent={Math.round((r.pass / r.inspections) * 100)} size="small" strokeColor={r.fail === 0 ? '#52c41a' : '#faad14'} />
                  ),
                },
              ]}
              rowKey="date"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default QualityStatistics;
