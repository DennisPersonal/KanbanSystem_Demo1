import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ConfigProvider, App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

import router from './routes';
import store from './store';
import './styles/index.css';

// 设置dayjs本地化
dayjs.locale('zh-cn');

const App: React.FC = () => {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1890ff',
          borderRadius: 6,
          colorLink: '#1890ff',
        },
        components: {
          Layout: {
            headerBg: '#001529',
            headerColor: '#fff',
            siderBg: '#fff',
          },
          Menu: {
            itemBg: 'transparent',
            itemHoverBg: '#f0f0f0',
            itemSelectedBg: '#e6f7ff',
            itemSelectedColor: '#1890ff',
          },
          Table: {
            headerBg: '#fafafa',
            headerColor: '#666',
            rowHoverBg: '#fafafa',
          },
          Card: {
            borderRadiusLG: 8,
          },
          Button: {
            borderRadius: 6,
          },
          Input: {
            borderRadius: 6,
          },
          Select: {
            borderRadius: 6,
          },
        },
      }}
    >
      <Provider store={store}>
        <AntdApp>
          <RouterProvider router={router} />
        </AntdApp>
      </Provider>
    </ConfigProvider>
  );
};

export default App;