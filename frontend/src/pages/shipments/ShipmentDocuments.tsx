import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Input,
  message,
  Typography,
  Row,
  Col,
  Statistic,
  Tooltip,
  Modal,
  Descriptions,
} from 'antd';
import {
  FileTextOutlined,
  DownloadOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

interface ShipmentDocument {
  id: number;
  doc_number: string;
  doc_type: string;
  shipment_id: string;
  customer: string;
  total_qty: number;
  total_amount: number;
  currency: string;
  created_at: string;
  status: 'draft' | 'issued' | 'confirmed' | 'void';
  prepared_by: string;
  notes: string;
}

const ShipmentDocuments: React.FC = () => {
  const [data, setData] = useState<ShipmentDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ShipmentDocument | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const mockData: ShipmentDocument[] = [
        { id: 1, doc_number: 'INV-2026-0030', doc_type: '发票', shipment_id: 'SP-2026-0030', customer: '深圳华强科技', total_qty: 500, total_amount: 250000, currency: 'CNY', created_at: '2026-04-23', status: 'issued', prepared_by: '张三', notes: '' },
        { id: 2, doc_number: 'PL-2026-0030', doc_type: '装箱单', shipment_id: 'SP-2026-0030', customer: '深圳华强科技', total_qty: 500, total_amount: 0, currency: '', created_at: '2026-04-23', status: 'confirmed', prepared_by: '张三', notes: '共10箱' },
        { id: 3, doc_number: 'CN-2026-0031', doc_type: '报关单', shipment_id: 'SP-2026-0031', customer: '广州电力设备', total_qty: 200, total_amount: 180000, currency: 'CNY', created_at: '2026-04-22', status: 'draft', prepared_by: '李四', notes: '待审核' },
        { id: 4, doc_number: 'INV-2026-0032', doc_type: '发票', shipment_id: 'SP-2026-0032', customer: '东莞精密制造', total_qty: 100, total_amount: 85000, currency: 'CNY', created_at: '2026-04-22', status: 'issued', prepared_by: '张三', notes: '' },
        { id: 5, doc_number: 'PL-2026-0032', doc_type: '装箱单', shipment_id: 'SP-2026-0032', customer: '东莞精密制造', total_qty: 100, total_amount: 0, currency: '', created_at: '2026-04-22', status: 'draft', prepared_by: '张三', notes: '共5箱' },
        { id: 6, doc_number: 'INV-2026-0033', doc_type: '发票', shipment_id: 'SP-2026-0033', customer: '上海电气集团', total_qty: 300, total_amount: 450000, currency: 'CNY', created_at: '2026-04-21', status: 'confirmed', prepared_by: '王五', notes: '已签收' },
        { id: 7, doc_number: 'DE-2026-0010', doc_type: '发货单', shipment_id: 'SP-2026-0033', customer: '上海电气集团', total_qty: 300, total_amount: 0, currency: '', created_at: '2026-04-21', status: 'confirmed', prepared_by: '王五', notes: '' },
      ];
      setData(mockData);
    } catch (error) {
      message.error('获取文档数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const typeTag = (t: string) => {
    const m: Record<string, string> = { '发票': 'red', '装箱单': 'blue', '报关单': 'purple', '发货单': 'cyan' };
    return <Tag color={m[t]}>{t}</Tag>;
  };

  const statusTag = (s: string) => {
    const m: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      issued: { color: 'blue', text: '已开具' },
      confirmed: { color: 'success', text: '已确认' },
      void: { color: 'error', text: '作废' },
    };
    return <Tag color={m[s]?.color}>{m[s]?.text}</Tag>;
  };

  const columns: ColumnsType<ShipmentDocument> = [
    { title: '单号', dataIndex: 'doc_number', key: 'doc_number', width: 150, render: (t) => <Text code>{t}</Text> },
    { title: '类型', dataIndex: 'doc_type', key: 'doc_type', width: 70, render: (t) => typeTag(t) },
    { title: '关联出货', dataIndex: 'shipment_id', key: 'shipment_id', width: 110 },
    { title: '客户', dataIndex: 'customer', key: 'customer', width: 130, ellipsis: true },
    { title: '数量', dataIndex: 'total_qty', key: 'total_qty', width: 70, render: (q) => q.toLocaleString() },
    { title: '金额', key: 'amount', width: 120, render: (_, r) => r.total_amount > 0 ? `¥${r.total_amount.toLocaleString()}` : '-' },
    { title: '创建日期', dataIndex: 'created_at', key: 'created_at', width: 100 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 70, render: (s) => statusTag(s) },
    { title: '制单人', dataIndex: 'prepared_by', key: 'prepared_by', width: 70 },
    {
      title: '操作', key: 'action', width: 140,
      render: (_, r) => (
        <Space>
          <Tooltip title="预览"><Button size="small" icon={<EyeOutlined />} onClick={() => { setPreviewDoc(r); setPreviewVisible(true); }} /></Tooltip>
          <Tooltip title="下载"><Button size="small" icon={<DownloadOutlined />} /></Tooltip>
          <Tooltip title="打印"><Button size="small" icon={<PrinterOutlined />} /></Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title={<Space><FileTextOutlined />出货文档管理</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索单号、客户..." allowClear style={{ width: 250 }} enterButton={<SearchOutlined />} />
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />}>新建文档</Button>
          </Space>
        }
      >
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1200 }}
          pagination={{ showSizeChanger: true, showQuickJumper: true, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal title="文档预览" open={previewVisible} onCancel={() => { setPreviewVisible(false); setPreviewDoc(null); }} width={600} footer={null}>
        {previewDoc && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 24 }}>
              {previewDoc.doc_type}
            </div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="单号">{previewDoc.doc_number}</Descriptions.Item>
              <Descriptions.Item label="类型">{typeTag(previewDoc.doc_type)}</Descriptions.Item>
              <Descriptions.Item label="客户" span={2}>{previewDoc.customer}</Descriptions.Item>
              <Descriptions.Item label="关联出货">{previewDoc.shipment_id}</Descriptions.Item>
              <Descriptions.Item label="状态">{statusTag(previewDoc.status)}</Descriptions.Item>
              <Descriptions.Item label="数量">{previewDoc.total_qty.toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="金额">{previewDoc.total_amount > 0 ? `¥${previewDoc.total_amount.toLocaleString()}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="创建日期">{previewDoc.created_at}</Descriptions.Item>
              <Descriptions.Item label="制单人">{previewDoc.prepared_by}</Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>{previewDoc.notes || '-'}</Descriptions.Item>
            </Descriptions>
            <div style={{ border: '1px dashed #d9d9d9', padding: 40, borderRadius: 8, color: '#999' }}>
              📄 文档内容预览区域（实际项目会嵌入 PDF 或 HTML 渲染）
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShipmentDocuments;
