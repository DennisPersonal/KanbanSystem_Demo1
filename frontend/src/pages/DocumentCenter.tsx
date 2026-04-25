import React, { useState } from 'react';
import {
  Card,
  List,
  Tag,
  Typography,
  Space,
  Input,
  Button,
  Empty,
  message,
  Row,
  Col,
} from 'antd';
import {
  FileTextOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  DownloadOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  UploadOutlined,
  FolderOutlined,
} from '@ant-design/icons';

const { Text } = Typography;

interface DocFile {
  id: number;
  name: string;
  type: string;
  size: string;
  category: string;
  updated_at: string;
  uploader: string;
}

const DocumentCenter: React.FC = () => {
  const [category, setCategory] = useState('all');

  const files: DocFile[] = [
    { id: 1, name: 'IQC检验标准手册_v2.1.pdf', type: 'pdf', size: '2.3 MB', category: '质量标准', updated_at: '2026-04-20', uploader: '李四' },
    { id: 2, name: '产品BOM表_A100.xlsx', type: 'xlsx', size: '156 KB', category: '技术资料', updated_at: '2026-04-18', uploader: '张三' },
    { id: 3, name: '设备操作指导书_SMT.docx', type: 'docx', size: '1.8 MB', category: '操作规程', updated_at: '2026-04-15', uploader: '王五' },
    { id: 4, name: '供应商质量协议模板.pdf', type: 'pdf', size: '890 KB', category: '质量标准', updated_at: '2026-04-12', uploader: '李四' },
    { id: 5, name: '安全生产规章制度.pdf', type: 'pdf', size: '3.2 MB', category: '管理制度', updated_at: '2026-04-10', uploader: 'admin' },
    { id: 6, name: '月度质量报告_2026-03.pptx', type: 'pptx', size: '5.6 MB', category: '报告报表', updated_at: '2026-04-05', uploader: '张三' },
    { id: 7, name: '工装夹具图纸_DWG.zip', type: 'zip', size: '12 MB', category: '技术资料', updated_at: '2026-04-03', uploader: '赵六' },
    { id: 8, name: '培训记录表_新员工.xlsx', type: 'xlsx', size: '98 KB', category: '培训资料', updated_at: '2026-04-01', uploader: 'admin' },
  ];

  const filtered = category === 'all' ? files : files.filter(f => f.category === category);

  const fileIcon = (type: string) => {
    const m: Record<string, { icon: any; color: string }> = {
      pdf: { icon: <FilePdfOutlined />, color: '#f5222d' },
      xlsx: { icon: <FileExcelOutlined />, color: '#52c41a' },
      docx: { icon: <FileWordOutlined />, color: '#1890ff' },
      pptx: { icon: <FileTextOutlined />, color: '#fa8c16' },
      zip: { icon: <FolderOutlined />, color: '#722ed1' },
    };
    return <span style={{ color: m[type]?.color || '#999', fontSize: 24 }}>{m[type]?.icon || <FileTextOutlined />}</span>;
  };

  const categories = ['全部', '质量标准', '技术资料', '操作规程', '管理制度', '报告报表', '培训资料'];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {categories.slice(1).map((cat) => (
          <Col span={4} key={cat}>
            <Card
              hoverable
              size="small"
              onClick={() => setCategory(cat)}
              style={{ cursor: 'pointer', border: category === cat ? '2px solid #1890ff' : undefined }}
            >
              <Space direction="vertical" align="center" style={{ width: '100%' }}>
                <FolderOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                <Text>{cat}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>{files.filter(f => f.category === cat).length} 个文件</Text>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Card
        title={<Space><FileTextOutlined />文档中心</Space>}
        extra={
          <Space>
            <Input.Search placeholder="搜索文件名..." allowClear style={{ width: 250 }} enterButton={<SearchOutlined />} />
            <Button icon={<ReloadOutlined />}>刷新</Button>
            <Button type="primary" icon={<UploadOutlined />}>上传文档</Button>
          </Space>
        }
      >
        {filtered.length === 0 ? <Empty description="该分类下暂无文档" /> : (
          <List
            dataSource={filtered}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button key="view" type="text" icon={<EyeOutlined />} onClick={() => message.info('预览文档')} />,
                  <Button key="dl" type="text" icon={<DownloadOutlined />} onClick={() => message.success(`${item.name} 下载中`)} />,
                ]}
              >
                <List.Item.Meta
                  avatar={fileIcon(item.type.split('.').pop() || '')}
                  title={<Text strong>{item.name}</Text>}
                  description={
                    <Space>
                      <Tag>{item.category}</Tag>
                      <Text type="secondary">{item.size}</Text>
                      <Text type="secondary">{item.updated_at}</Text>
                      <Text type="secondary">{item.uploader}</Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
};

export default DocumentCenter;
