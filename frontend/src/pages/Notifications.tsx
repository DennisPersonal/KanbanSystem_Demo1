import React, { useState } from 'react';
import {
  Card,
  List,
  Tag,
  Button,
  Space,
  Typography,
  message,
  Tabs,
  Badge,
  Empty,
  Switch,
} from 'antd';
import {
  BellOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  SettingOutlined,
  DeleteOutlined,
  CheckOutlined,
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface Notification {
  id: number;
  type: 'warning' | 'info' | 'success' | 'error';
  title: string;
  content: string;
  time: string;
  read: boolean;
  module: string;
}

const Notifications: React.FC = () => {
  const [tabKey, setTabKey] = useState('all');

  const allNotifications: Notification[] = [
    { id: 1, type: 'warning', title: '库存预警：贴片电阻库存不足', content: '贴片电阻 10KΩ (ELEC-001) 当前库存500，低于安全库存2000，请安排采购。', time: '10分钟前', read: false, module: '库存' },
    { id: 2, type: 'error', title: '紧急：IC芯片 STM32F103 已缺货', content: 'IC芯片 STM32F103 当前库存为0，产线A可能停产，请紧急补货！', time: '30分钟前', read: false, module: '库存' },
    { id: 3, type: 'warning', title: '交期预警：SO-2026-0031 可能延期', content: '客户广州电力设备的订单 SO-2026-0031 距交期仅剩2天，生产进度65%。', time: '1小时前', read: false, module: '生产' },
    { id: 4, type: 'info', title: '质检提醒：IQC-2026-0042 待审核', content: '来料检验 IQC-2026-0042 已完成抽检，判定结果为让步接收，请审核。', time: '2小时前', read: false, module: '质量' },
    { id: 5, type: 'success', title: '工单 WO-2026-0040 已完工', content: '工单 WO-2026-0040 已完成全部工序，确认合格。', time: '3小时前', read: true, module: '生产' },
    { id: 6, type: 'info', title: '系统自动备份完成', content: '今日数据库自动备份已完成，备份文件大小 256MB。', time: '5小时前', read: true, module: '系统' },
    { id: 7, type: 'warning', title: '清洗剂 500ml 即将过期', content: '危化品仓中的清洗剂 500ml (CHEM-002) 距保质期剩余7天，请优先使用。', time: '1天前', read: true, module: '库存' },
    { id: 8, type: 'success', title: '出货 SP-2026-0033 已签收', content: '上海电气集团已确认收货，签收人：张经理。', time: '1天前', read: true, module: '出货' },
  ];

  const filtered = tabKey === 'all' ? allNotifications
    : tabKey === 'unread' ? allNotifications.filter(n => !n.read)
    : allNotifications.filter(n => n.module === tabKey);

  const unreadCount = allNotifications.filter(n => !n.read).length;

  const typeIcon = (t: string) => {
    const m: Record<string, { icon: any; color: string }> = {
      error: { icon: <ExclamationCircleOutlined />, color: '#f5222d' },
      warning: { icon: <WarningOutlined />, color: '#faad14' },
      info: { icon: <InfoCircleOutlined />, color: '#1890ff' },
      success: { icon: <CheckCircleOutlined />, color: '#52c41a' },
    };
    return <span style={{ color: m[t]?.color, fontSize: 20 }}>{m[t]?.icon}</span>;
  };

  return (
    <Card
      title={
        <Space>
          <BellOutlined />
          <span>通知中心</span>
          {unreadCount > 0 && <Badge count={unreadCount} style={{ backgroundColor: '#f5222d' }} />}
        </Space>
      }
      extra={
        <Space>
          <Button size="small" icon={<CheckOutlined />} onClick={() => message.success('全部标为已读')}>全部已读</Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => message.success('已清空已读通知')}>清空已读</Button>
        </Space>
      }
    >
      <Tabs activeKey={tabKey} onChange={setTabKey}
        items={[
          { key: 'all', label: <Badge size="small" count={allNotifications.length} offset={[5, 0]}>全部</Badge> },
          { key: 'unread', label: <Badge size="small" count={unreadCount} offset={[5, 0]}>未读</Badge> },
          { key: '库存', label: '库存' },
          { key: '生产', label: '生产' },
          { key: '质量', label: '质量' },
          { key: '出货', label: '出货' },
          { key: '系统', label: '系统' },
        ]}
      />

      {filtered.length === 0 ? <Empty description="暂无通知" /> : (
        <List
          dataSource={filtered}
          renderItem={(item) => (
            <List.Item
              style={{ backgroundColor: item.read ? 'transparent' : '#e6f7ff', padding: '12px 16px', borderRadius: 8, marginBottom: 4 }}
              actions={[
                !item.read && <Button key="read" type="link" size="small" onClick={() => message.info('已标为已读')}>标为已读</Button>,
              ].filter(Boolean)}
            >
              <List.Item.Meta
                avatar={typeIcon(item.type)}
                title={
                  <Space>
                    <Text strong={!item.read}>{item.title}</Text>
                    <Tag>{item.module}</Tag>
                    {!item.read && <Badge status="processing" color="#1890ff" />}
                  </Space>
                }
                description={
                  <div>
                    <Text type="secondary">{item.content}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>{item.time}</Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};

export default Notifications;
