# MES制造执行系统

现代化的制造执行系统，用于生产管理、库存控制、质量管理和出货管理。

## 系统架构

### 后端技术栈
- **框架**: Flask 3.0.0 + SQLAlchemy
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **认证**: JWT + 权限系统
- **API**: RESTful API (v1版本)

### 前端技术栈
- **框架**: React 18 + TypeScript
- **UI库**: Ant Design 5.x
- **状态管理**: Redux Toolkit
- **构建工具**: Vite
- **路由**: React Router 6

## 快速开始

### 环境要求
- Python 3.8+
- Node.js 16+
- npm 8+

### 1. 克隆项目
```bash
git clone <repository-url>
cd Kanban_system_2
```

### 2. 安装后端依赖
```bash
pip install -r backend/requirements.txt
```

### 3. 安装前端依赖
```bash
cd frontend
npm install
cd ..
```

### 4. 初始化数据库
```bash
./init_db.sh
```

### 5. 启动系统
```bash
# 方式1: 使用完整启动脚本（推荐）
./start_full.sh

# 方式2: 分别启动
# 启动后端
cd backend && python3 run.py

# 启动前端（新终端）
cd frontend && npm run dev
```

## 系统功能

### ✅ 已完成功能
1. **用户认证系统**
   - JWT登录/登出
   - 权限管理
   - 角色控制

2. **仪表板**
   - 生产概览
   - 库存状态
   - 质量统计
   - 最近活动

3. **物料管理**
   - 物料列表
   - 物料分类
   - 库存预警

4. **生产管理**
   - 生产订单
   - 工单管理
   - 生产线管理

5. **库存管理**
   - 库存查询
   - 库存调拨
   - 库存盘点

6. **质量管理**
   - 质量检验
   - 质量问题跟踪
   - 质量报表

### 🔧 开发中功能
1. **出货管理**
2. **报表系统**
3. **系统设置**

## 默认账号

| 用户名 | 密码 | 角色 | 权限 |
|--------|------|------|------|
| admin | admin123 | 系统管理员 | 所有权限 |
| manager | manager123 | 生产经理 | 生产管理相关 |
| operator1 | operator123 | 操作员 | 基础操作权限 |

## API文档

### 健康检查
```bash
GET /api/v1/health
```

### 用户登录
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

### 获取用户信息
```bash
GET /api/v1/auth/profile
Authorization: Bearer <token>
```

## 项目结构

```
Kanban_system_2/
├── backend/                    # 后端代码
│   ├── app/                   # Flask应用
│   │   ├── __init__.py       # 应用工厂
│   │   ├── models/           # 数据库模型
│   │   ├── routes/           # API路由
│   │   ├── utils/            # 工具函数
│   │   └── commands.py       # 命令行工具
│   ├── run.py               # 启动脚本
│   └── requirements.txt     # Python依赖
├── frontend/                 # 前端代码
│   ├── src/                 # 源代码
│   │   ├── api/             # API接口
│   │   ├── components/      # 组件
│   │   ├── pages/           # 页面
│   │   ├── store/           # 状态管理
│   │   ├── styles/          # 样式文件
│   │   └── utils/           # 工具函数
│   ├── package.json         # 前端依赖
│   └── vite.config.ts       # Vite配置
├── database/                 # 数据库脚本
├── docs/                    # 文档
├── start_full.sh           # 完整启动脚本
├── init_db.sh              # 数据库初始化脚本
└── README.md               # 项目说明
```

## 开发指南

### 后端开发
1. 添加新的API路由在 `backend/app/routes/`
2. 添加新的数据库模型在 `backend/app/models/`
3. 运行测试: `cd backend && python -m pytest`

### 前端开发
1. 添加新的页面在 `frontend/src/pages/`
2. 添加新的组件在 `frontend/src/components/`
3. 运行开发服务器: `cd frontend && npm run dev`

### 数据库迁移
```bash
# 生成迁移
cd backend && flask db migrate -m "description"

# 应用迁移
cd backend && flask db upgrade
```

## 部署

### 生产环境部署
1. 设置环境变量
```bash
export FLASK_ENV=production
export DATABASE_URL=postgresql://user:password@localhost/mes
```

2. 构建前端
```bash
cd frontend
npm run build
```

3. 使用Gunicorn启动后端
```bash
cd backend
gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app('production')"
```

### Docker部署
```bash
# 构建镜像
docker build -t mes-system .

# 运行容器
docker run -p 5000:5000 -p 3000:3000 mes-system
```

## 故障排除

### 常见问题

1. **端口被占用**
   ```bash
   # 查找占用端口的进程
   lsof -i :5000
   # 或
   netstat -tulpn | grep :5000
   ```

2. **Python依赖问题**
   ```bash
   # 重新安装依赖
   pip install -r backend/requirements.txt --upgrade
   ```

3. **Node.js依赖问题**
   ```bash
   # 清除缓存并重新安装
   cd frontend
   rm -rf node_modules package-lock.json
   npm cache clean --force
   npm install
   ```

### 日志查看
- 后端日志: `backend/logs/app.log`
- 前端日志: 浏览器开发者工具控制台

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 联系方式

- 项目维护者: MES开发团队
- 问题反馈: [GitHub Issues](<issues-url>)
- 文档: [项目Wiki](<wiki-url>)

---

**最后更新**: 2026-04-22
**版本**: 1.0.0