import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Tag,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Progress,
  Alert,
  Timeline,
  Table,
  message,
  Spin,
} from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  HistoryOutlined,
  AppstoreOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';

import { AppDispatch } from '../../store';
import {
  fetchMaterialDetail,
  deleteMaterial,
  selectCurrentMaterial,
  selectMaterialLoading,
  selectMaterialDeleting,
} from '../../store/slices/materialSlice';
import type { Material } from '../../types';

const { Title, Text, Paragraph } = Typography;

const MaterialDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // 从Redux获取数据
  const material = useSelector(selectCurrentMaterial);
  const loading = useSelector(selectMaterialLoading);
  const deleting = useSelector(selectMaterialDeleting);
  
  // 本地状态
  const [stockHistory, setStockHistory] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  // 加载物料详情
  useEffect(() => {
    if (id) {
      dispatch(fetchMaterialDetail(parseInt(id)));
      // 这里可以加载库存历史和供应商信息
      loadAdditionalData();
    }
  }, [id, dispatch]);

  // 加载附加数据（模拟）
  const loadAdditionalData = () => {
    // 模拟库存历史数据
    const mockStockHistory = [
      { date: '2026-04-22', type: '入库', quantity: 100, operator: '张三', remark: '采购入库' },
      { date: '2026-04-20', type: '出库', quantity: -50, operator: '李四', remark: '生产领用' },
      { date: '2026-04-18', type: '入库', quantity: 200, operator: '王五', remark: '采购入库' },
      { date: '2026-04-15', type: '调整', quantity: 10, operator: '系统', remark: '库存盘点调整' },
      { date: '2026-04-10', type: '出库', quantity: -30, operator: '赵六', remark: '生产领用' },
    ];
    setStockHistory(mockStockHistory);

    // 模拟供应商数据
    const mockSuppliers = [
      { id: 1, name: '华东钢材有限公司', contact: '张经理', phone: '13800138001', rating: '优秀' },
      { id: 2, name: '华南电子元件厂', contact: '李主任', phone: '13800138002', rating: '良好' },
      { id: 3, name: '北方塑料制品厂', contact: '王总', phone: '13800138003', rating: '一般' },
    ];
    setSuppliers(mockSuppliers);
  };

  // 处理删除
  const handleDelete = async () => {
    if (!material) return;
    
    try {
      await dispatch(deleteMaterial(material.id)).unwrap();
      message.success('删除成功');
      navigate('/materials');
    } catch (error: any) {
      message.error(error || '删除失败');
    }
  };

  // 计算库存状态
  const getStockStatus = () => {
    if (!material) return { status: 'unknown', color: '#d9d9d9', text: '未知' };
    
    if (material.stock_quantity === 0) {
      return { status: 'danger', color: '#f5222d', text: '缺货' };
    } else if (material.stock_quantity < material.min_stock) {
      return { status: 'warning', color: '#faad14', text: '不足' };
    } else if (material.stock_quantity < material.safety_stock) {
      return { status: 'normal', color: '#52c41a', text: '正常' };
    } else {
      return { status: 'success', color: '#1890ff', text: '充足' };
    }
  };

  // 计算库存百分比
  const getStockPercentage = () => {
    if (!material) return 0;
    return Math.round((material.stock_quantity / material.max_stock) * 100);
  };

  // 库存历史表格列
  const stockHistoryColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 100,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type: string) => {
        const color = type === '入库' ? 'green' : type === '出库' ? 'red' : 'blue';
        return <Tag color={color}>{type}</Tag>;
      },
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (quantity: number) => (
        <Text type={quantity > 0 ? 'success' : 'danger'}>
          {quantity > 0 ? `+${quantity}` : quantity}
        </Text>
      ),
    },
    {
      title: '操作员',
      dataIndex: 'operator',
      key: 'operator',
      width: 100,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];

  // 供应商表格列
  const supplierColumns = [
    {
      title: '供应商名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '联系人',
      dataIndex: 'contact',
      key: 'contact',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: '评级',
      dataIndex: 'rating',
      key: 'rating',
      width: 80,
      render: (rating: string) => {
        const color = rating === '优秀' ? 'green' : rating === '良好' ? 'blue' : 'orange';
        return <Tag color={color}>{rating}</Tag>;
      },
    },
  ];

  if (loading && !material) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!material) {
    return (
      <Alert
        message="物料不存在"
        description="请求的物料不存在或已被删除"
        type="error"
        showIcon
        action={
          <Button type="primary" onClick={() => navigate('/materials')}>
            返回物料列表
          </Button>
        }
      />
    );
  }

  const stockStatus = getStockStatus();
  const stockPercentage = getStockPercentage();

  return (
    <div>
      {/* 标题和操作按钮 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/materials')}
          >
            返回
          </Button>
          <Title level={2} style={{ margin: 0 }}>
            <AppstoreOutlined style={{ marginRight: 8 }} />
            {material.material_name}
          </Title>
          <Tag color="blue">{material.material_code}</Tag>
        </Space>
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => navigate(`/materials/${material.id}/edit`)}
          >
            编辑
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleDelete}
            loading={deleting}
          >
            删除
          </Button>
        </Space>
      </div>

      {/* 库存状态警告 */}
      {stockStatus.status === 'danger' && (
        <Alert
          message="库存严重不足"
          description={`当前库存 ${material.stock_quantity} ${material.unit}，低于最小库存 ${material.min_stock} ${material.unit}，请及时补货！`}
          type="error"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 24 }}
          action={
            <Button type="primary" size="small">
              立即补货
            </Button>
          }
        />
      )}

      {stockStatus.status === 'warning' && (
        <Alert
          message="库存不足"
          description={`当前库存 ${material.stock_quantity} ${material.unit}，低于安全库存 ${material.safety_stock} ${material.unit}，建议补货。`}
          type="warning"
          showIcon
          style={{ marginBottom: 24 }}
        />
      )}

      {/* 基本信息卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={16}>
          <Card title="基本信息">
            <Descriptions column={2} bordered>
              <Descriptions.Item label="物料编码">
                <Text strong>{material.material_code}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="物料名称">
                <Text strong>{material.material_name}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="分类">
                {material.category || '未分类'}
              </Descriptions.Item>
              <Descriptions.Item label="单位">
                {material.unit}
              </Descriptions.Item>
              <Descriptions.Item label="规格描述">
                {material.description || '暂无描述'}
              </Descriptions.Item>
              <Descriptions.Item label="存放位置">
                {material.location || '未指定'}
              </Descriptions.Item>
              <Descriptions.Item label="单价">
                {material.unit_price ? `¥${material.unit_price.toFixed(2)}` : '未设置'}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={material.status === 'ACTIVE' ? 'green' : material.status === 'INACTIVE' ? 'orange' : 'red'}>
                  {material.status === 'ACTIVE' ? '正常' : material.status === 'INACTIVE' ? '停用' : '废弃'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(material.created_at).toLocaleString('zh-CN')}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {material.updated_at ? new Date(material.updated_at).toLocaleString('zh-CN') : '--'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="库存信息">
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Progress
                type="dashboard"
                percent={stockPercentage}
                strokeColor={stockStatus.color}
                width={200}
                format={() => (
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: stockStatus.color }}>
                      {material.stock_quantity}
                    </div>
                    <div style={{ fontSize: 12, color: '#666' }}>{material.unit}</div>
                  </div>
                )}
              />
              <div style={{ marginTop: 16 }}>
                <Tag color={stockStatus.color} style={{ fontSize: 14 }}>
                  {stockStatus.text}
                </Tag>
              </div>
            </div>

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="当前库存"
                  value={material.stock_quantity}
                  suffix={material.unit}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="安全库存"
                  value={material.safety_stock}
                  suffix={material.unit}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="最小库存"
                  value={material.min_stock}
                  suffix={material.unit}
                  valueStyle={{ color: '#faad14' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="最大库存"
                  value={material.max_stock}
                  suffix={material.unit}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
            </Row>

            <div style={{ marginTop: 24 }}>
              <Paragraph type="secondary">
                <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                库存建议: 
                {material.stock_quantity < material.min_stock ? '立即补货' :
                 material.stock_quantity < material.safety_stock ? '建议补货' :
                 '库存充足'}
              </Paragraph>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 库存历史 */}
      <Card
        title={
          <Space>
            <HistoryOutlined />
            <span>库存历史</span>
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        <Table
          columns={stockHistoryColumns}
          dataSource={stockHistory}
          rowKey="date"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 供应商信息 */}
      <Card title="供应商信息">
        <Table
          columns={supplierColumns}
          dataSource={suppliers}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 操作时间线 */}
      <Card title="操作记录" style={{ marginTop: 24 }}>
        <Timeline>
          <Timeline.Item color="green">
            <p>创建物料</p>
            <p>{new Date(material.created_at).toLocaleString('zh-CN')}</p>
          </Timeline.Item>
          {material.updated_at && (
            <Timeline.Item color="blue">
              <p>最后更新</p>
              <p>{new Date(material.updated_at).toLocaleString('zh-CN')}</p>
            </Timeline.Item>
          )}
          <Timeline.Item color="gray">
            <p>暂无更多记录</p>
          </Timeline.Item>
        </Timeline>
      </Card>
    </div>
  );
};

export default MaterialDetail;