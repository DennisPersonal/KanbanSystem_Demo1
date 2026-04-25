# 智能制造执行系统 (MES)

基于Python Flask和HTML/JavaScript的现代化智能制造执行系统。

## 系统概述

智能制造执行系统（MES）是一个全面的生产管理解决方案，涵盖从物料采购、生产计划、车间执行到质量控制和产品出货的全流程管理。

### 核心功能

- **产品管理**: 产品BOM、工艺路线、测试标准
- **物料管理**: 物料台账、分类管理、供应商绑定
- **供应商管理**: 供应商评级、物料供应、质量跟踪
- **生产管理**: 生产订单、工单管理、生产进度跟踪
- **质量管理**: 质量检验、问题跟踪、标准管理
- **库存管理**: 库存水平、交易记录、仓库管理
- **出货管理**: 出货单、客户管理、物流跟踪
- **报表分析**: 生产报表、质量报表、库存报表
- **实时监控**: 生产指挥中心、实时数据仪表板

## 技术架构

### 后端技术栈
- **框架**: Python Flask
- **数据库**: PostgreSQL
- **ORM**: SQLAlchemy
- **认证**: JWT (JSON Web Tokens)
- **缓存**: Redis
- **消息队列**: RabbitMQ + Celery
- **监控**: Prometheus + Grafana
- **容器化**: Docker + Docker Compose

### 前端技术栈
- **技术**: HTML5 + CSS3 + JavaScript (ES6+)
- **样式**: 现代化深色主题设计
- **图标**: Font Awesome 6
- **字体**: Google Fonts (Inter)
- **响应式**: 支持桌面和移动端

## 快速开始

### 环境要求
- Python 3.8+
- PostgreSQL 12+
- Redis 6+
- Docker 20+ (可选)

### 1. 克隆项目
```bash
git clone <repository-url>
cd Kanban_system_2
```

### 2. 安装后端依赖
```bash
pip install -r backend/requirements.txt
```

### 3. 配置环境变量
```bash
cp .env.example .env.dev
# 编辑.env.dev文件，配置数据库连接等信息
```

### 4. 启动后端服务
```bash
./start_system.sh
```
后端服务将在 http://localhost:5000 启动

### 5. 启动前端应用
```bash
./start_frontend.sh
```
前端应用将在 http://localhost:8080 启动

### 6. 使用Docker启动（推荐）
```bash
docker-compose up -d
```
所有服务将通过Docker容器启动

## 系统访问

### 默认登录账号
- **用户名**: admin
- **密码**: admin123

### 主要功能页面
1. **仪表板** - 生产指挥中心，实时监控生产状态
2. **产品管理** - 产品信息、BOM管理、工艺路线
3. **物料管理** - 物料台账、分类管理、库存查询
4. **供应商管理** - 供应商信息、评级管理、物料供应
5. **生产管理** - 生产订单、工单管理、生产进度
6. **质量管理** - 质量检验、问题跟踪、标准管理
7. **库存管理** - 库存水平、交易记录、仓库管理
8. **出货管理** - 出货单、客户管理、物流跟踪
9. **报表分析** - 各类报表生成和导出
10. **系统设置** - 用户管理、权限配置、系统配置

## API文档

### API基础URL
```
http://localhost:5000/api/v1
```

### 主要API端点

#### 认证相关
- `POST /auth/login` - 用户登录
- `POST /auth/logout` - 用户登出
- `GET /auth/profile` - 获取用户资料
- `POST /auth/refresh` - 刷新访问令牌

#### 产品管理
- `GET /products` - 获取产品列表
- `POST /products` - 创建产品
- `GET /products/{id}` - 获取产品详情
- `PUT /products/{id}` - 更新产品
- `DELETE /products/{id}` - 删除产品

#### 物料管理
- `GET /materials` - 获取物料列表
- `POST /materials` - 创建物料
- `GET /materials/{id}` - 获取物料详情
- `GET /materials/categories` - 获取物料分类

#### 生产管理
- `GET /production/orders` - 获取生产订单列表
- `POST /production/orders` - 创建生产订单
- `GET /production/orders/{id}` - 获取生产订单详情
- `POST /production/orders/{id}/start` - 开始生产订单
- `POST /production/orders/{id}/complete` - 完成生产订单

#### 质量管理
- `GET /quality/inspections` - 获取质量检验记录
- `POST /quality/inspections` - 创建质量检验
- `GET /quality/issues` - 获取质量问题列表

#### 仪表板数据
- `GET /dashboard/stats` - 获取仪表板统计数据
- `GET /dashboard/production-trend` - 获取生产趋势数据
- `GET /dashboard/quality-trend` - 获取质量趋势数据

## 数据库设计

系统包含8个核心业务模块：

### 1. 用户系统模块
- `users` - 用户信息
- `roles` - 角色定义
- `permissions` - 权限定义
- `user_sessions` - 用户会话
- `audit_logs` - 审计日志

### 2. 产品管理模块
- `products` - 产品信息
- `product_boms` - 产品BOM
- `product_processes` - 工艺路线
- `product_tests` - 测试标准

### 3. 物料管理模块
- `materials` - 物料信息
- `material_categories` - 物料分类
- `material_suppliers` - 物料供应商关系

### 4. 供应商管理模块
- `suppliers` - 供应商信息
- `supplier_ratings` - 供应商评级
- `supplier_materials` - 供应商物料供应

### 5. 库存管理模块
- `warehouses` - 仓库信息
- `storage_locations` - 存储位置
- `stock_levels` - 库存水平
- `inventory_transactions` - 库存交易
- `inventory_alerts` - 库存预警

### 6. 生产管理模块
- `production_orders` - 生产订单
- `work_orders` - 工单
- `work_order_steps` - 工单步骤
- `production_lines` - 生产线

### 7. 质量管理模块
- `quality_inspections` - 质量检验
- `quality_defects` - 质量缺陷
- `quality_standards` - 质量标准
- `test_records` - 测试记录
- `quality_issues` - 质量问题

### 8. 出货管理模块
- `shipments` - 出货单
- `shipment_items` - 出货项
- `customers` - 客户信息
- `shipping_methods` - 运输方式
- `shipment_tracking` - 运输跟踪

## 部署指南

### 开发环境部署
1. 安装Python依赖
2. 配置开发环境变量
3. 启动后端服务
4. 启动前端服务

### 生产环境部署
1. 使用Docker Compose部署
2. 配置生产环境变量
3. 设置SSL证书
4. 配置负载均衡
5. 设置监控告警

### Docker部署
```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 系统特点

### 1. 现代化界面
- 深色主题设计，减少视觉疲劳
- 响应式布局，支持各种设备
- 直观的操作界面，降低学习成本

### 2. 完整的功能覆盖
- 覆盖制造企业全业务流程
- 支持多工厂、多仓库管理
- 完整的质量追溯体系

### 3. 高性能架构
- 微服务就绪的架构设计
- 支持水平扩展
- 异步任务处理
- 缓存优化

### 4. 安全性
- JWT认证和授权
- RBAC权限控制
- 数据加密传输
- 审计日志记录

### 5. 可扩展性
- 模块化设计，易于扩展
- 插件系统支持
- API版本管理
- 第三方集成接口

## 开发指南

### 项目结构
```
Kanban_system_2/
├── backend/                    # 后端代码
│   ├── app/                   # Flask应用
│   │   ├── models/           # 数据模型
│   │   ├── routes/           # API路由
│   │   ├── services/         # 业务逻辑
│   │   ├── utils/            # 工具函数
│   │   └── __init__.py       # 应用工厂
│   ├── tests/                # 测试代码
│   ├── requirements.txt      # Python依赖
│   └── run.py               # 启动脚本
├── frontend/                 # 前端代码
│   ├── css/                 # 样式文件
│   ├── js/                  # JavaScript文件
│   │   ├── app.js           # 主应用逻辑
│   │   ├── pages.js         # 页面模块
│   │   └── utils.js         # 工具函数
│   └── index.html           # 主页面
├── database/                # 数据库相关
│   ├── schema.sql          # 数据库架构
│   └── init/               # 初始化脚本
├── scripts/                # 部署脚本
├── docker-compose.yml      # Docker编排
├── Dockerfile             # Docker镜像配置
├── .env.example           # 环境变量示例
├── start_system.sh        # 系统启动脚本
├── start_frontend.sh      # 前端启动脚本
├── QUICK_START.md         # 快速开始指南
└── README.md              # 项目说明
```

### 添加新功能模块
1. 在`backend/app/models/`中添加数据模型
2. 在`backend/app/routes/`中添加API路由
3. 在`frontend/js/pages.js`中添加前端页面
4. 更新数据库迁移脚本
5. 添加单元测试

## 故障排除

### 常见问题

#### 1. 数据库连接失败
- 检查PostgreSQL服务是否运行
- 验证数据库连接配置
- 检查防火墙设置

#### 2. 前端无法访问后端API
- 检查CORS配置
- 验证API地址是否正确
- 检查网络连接

#### 3. 登录失败
- 检查用户名和密码
- 验证JWT配置
- 检查用户状态是否激活

#### 4. 性能问题
- 检查数据库索引
- 优化查询语句
- 启用缓存

### 日志查看
```bash
# 查看后端日志
tail -f logs/mes.log

# 查看Docker容器日志
docker-compose logs -f

# 查看系统日志
journalctl -u mes-service
```

## 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开Pull Request

## 许可证

本项目采用MIT许可证。详见 [LICENSE](LICENSE) 文件。

## 联系方式

如有问题或建议，请通过以下方式联系：

- 项目仓库: [GitHub Repository](https://github.com/yourusername/mes-system)
- 问题反馈: [Issues](https://github.com/yourusername/mes-system/issues)
- 文档: [Wiki](https://github.com/yourusername/mes-system/wiki)

## 更新日志

### v1.0.0 (2026-04-21)
- 初始版本发布
- 完整的8大业务模块
- 现代化前端界面
- Docker容器化部署
- 完整的API文档

---

**智能制造执行系统** - 让生产管理更智能、更高效！