# MES系统快速开始指南

## 系统概述

智能制造执行系统（MES）是一个全面的生产管理平台，覆盖从物料计划到产品出货的全流程管理。

## 环境要求

### 开发环境
- Docker 20.10+
- Docker Compose 2.0+
- Python 3.9+ (可选，用于本地开发)
- Node.js 16+ (可选，用于前端开发)

### 生产环境
- Linux服务器 (Ubuntu 20.04+ / CentOS 8+)
- Docker & Docker Compose
- 至少4GB RAM，2核CPU
- 至少20GB存储空间

## 快速部署

### 1. 克隆项目
```bash
git clone <repository-url>
cd Kanban_system_2
```

### 2. 配置环境变量
```bash
# 复制环境变量示例文件
cp .env.example .env.dev

# 编辑环境变量（根据需要修改）
vim .env.dev
```

### 3. 一键部署
```bash
# 给予脚本执行权限
chmod +x scripts/deploy.sh

# 开发环境部署
./scripts/deploy.sh --env dev --build --seed

# 生产环境部署
./scripts/deploy.sh --env prod --build
```

### 4. 访问系统
- 后端API: http://localhost:5000
- API文档: http://localhost:5000/api/docs
- 健康检查: http://localhost:5000/health

## 详细部署步骤

### 使用Docker Compose部署

#### 开发环境
```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

#### 生产环境
```bash
# 使用生产环境配置
docker-compose -f docker-compose.prod.yml up -d
```

### 手动部署

#### 1. 启动数据库
```bash
# PostgreSQL
docker run -d \
  --name mes-postgres \
  -e POSTGRES_DB=mes_production \
  -e POSTGRES_USER=mes_user \
  -e POSTGRES_PASSWORD=mes_password \
  -p 5432:5432 \
  postgres:15-alpine

# Redis
docker run -d \
  --name mes-redis \
  -p 6379:6379 \
  redis:7-alpine
```

#### 2. 启动后端服务
```bash
# 进入后端目录
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
export DATABASE_URL=postgresql://mes_user:mes_password@localhost:5432/mes_production
export REDIS_URL=redis://localhost:6379/0
export SECRET_KEY=your-secret-key
export JWT_SECRET_KEY=your-jwt-secret-key

# 初始化数据库
flask init-db
flask create-admin
flask seed-data

# 启动服务
python run.py
```

## 系统初始化

### 1. 创建管理员账户
```bash
# 使用Docker
docker-compose exec backend flask create-admin

# 或直接运行
cd backend
flask create-admin
```

默认管理员账户:
- 用户名: admin
- 密码: admin123

**注意**: 生产环境请立即修改默认密码！

### 2. 填充测试数据
```bash
# 填充测试数据（开发环境）
docker-compose exec backend flask seed-data
```

### 3. 数据库迁移
```bash
# 创建迁移
docker-compose exec backend flask db migrate -m "迁移描述"

# 应用迁移
docker-compose exec backend flask db upgrade
```

## 系统配置

### 配置文件位置
- 后端配置: `backend/app/config.py`
- 环境变量: `.env.*` 文件
- Docker配置: `docker-compose*.yml`

### 重要配置项

#### 数据库配置
```bash
DATABASE_URL=postgresql://username:password@host:port/database
```

#### Redis配置
```bash
REDIS_URL=redis://:password@host:port/db
```

#### JWT配置
```bash
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
```

#### CORS配置
```bash
CORS_ORIGINS=http://localhost:3000,http://frontend:3000
```

## 系统管理

### 常用命令

#### 服务管理
```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f [service_name]
```

#### 数据库管理
```bash
# 备份数据库
docker-compose exec postgres pg_dump -U mes_user mes_production > backup.sql

# 恢复数据库
cat backup.sql | docker-compose exec -T postgres psql -U mes_user mes_production

# 进入数据库控制台
docker-compose exec postgres psql -U mes_user mes_production
```

#### 应用管理
```bash
# 进入后端容器
docker-compose exec backend bash

# 运行Flask命令
docker-compose exec backend flask [command]

# 查看系统状态
docker-compose exec backend flask system-status
```

### 监控和维护

#### 健康检查
```bash
# API健康检查
curl http://localhost:5000/health

# 数据库健康检查
curl http://localhost:5000/health/db

# Redis健康检查
curl http://localhost:5000/health/redis
```

#### 监控面板
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (admin/admin)

#### 日志查看
```bash
# 查看所有日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend

# 查看应用日志文件
docker-compose exec backend tail -f /app/logs/mes.log
```

## 开发指南

### 本地开发环境

#### 1. 启动开发服务
```bash
# 启动后端服务
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python run.py

# 启动前端服务（如果有）
cd frontend
npm install
npm start
```

#### 2. 代码结构
```
backend/
├── app/                    # 应用代码
│   ├── models/           # 数据模型
│   ├── routes/           # 路由定义
│   ├── services/         # 业务逻辑
│   ├── utils/            # 工具函数
│   └── __init__.py       # 应用初始化
├── migrations/           # 数据库迁移
├── tests/               # 单元测试
└── run.py               # 启动脚本
```

#### 3. 开发工作流
```bash
# 1. 创建虚拟环境
python -m venv venv
source venv/bin/activate

# 2. 安装依赖
pip install -r requirements.txt
pip install -r requirements-dev.txt  # 开发依赖

# 3. 设置环境变量
cp .env.example .env
# 编辑 .env 文件

# 4. 初始化数据库
flask init-db
flask create-admin

# 5. 运行测试
pytest

# 6. 启动开发服务器
python run.py
```

### API开发

#### API文档
启动服务后访问: http://localhost:5000/api/docs

#### API端点示例
```bash
# 用户认证
POST /api/v1/auth/login
{
  "username": "admin",
  "password": "admin123"
}

# 获取产品列表
GET /api/v1/products
Authorization: Bearer <token>

# 创建生产订单
POST /api/v1/production/orders
Authorization: Bearer <token>
{
  "product_id": "product-uuid",
  "planned_quantity": 100,
  "planned_start_date": "2024-01-01"
}
```

## 故障排除

### 常见问题

#### 1. 端口冲突
```bash
# 检查端口占用
netstat -tulpn | grep :5000

# 修改端口
# 在 docker-compose.yml 中修改 ports 配置
```

#### 2. 数据库连接失败
```bash
# 检查数据库服务
docker-compose ps postgres

# 检查数据库日志
docker-compose logs postgres

# 测试数据库连接
docker-compose exec postgres pg_isready -U mes_user
```

#### 3. 内存不足
```bash
# 查看Docker资源使用
docker stats

# 清理未使用的资源
docker system prune -af
```

#### 4. 应用启动失败
```bash
# 查看应用日志
docker-compose logs backend

# 进入容器调试
docker-compose exec backend bash

# 手动启动应用
python run.py
```

### 日志分析

#### 错误日志位置
- 应用日志: `/app/logs/mes.log`
- Docker日志: `docker-compose logs [service]`
- 系统日志: `/var/log/` (Linux)

#### 常见错误信息
```bash
# 数据库连接错误
sqlalchemy.exc.OperationalError: could not connect to server

# 认证错误
jwt.exceptions.InvalidTokenError: Invalid token

# 权限错误
PermissionError: [Errno 13] Permission denied
```

## 安全建议

### 生产环境安全配置

#### 1. 修改默认密码
```bash
# 修改管理员密码
curl -X POST http://localhost:5000/api/v1/auth/change-password \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "current_password": "admin123",
    "new_password": "StrongPassword123!",
    "confirm_password": "StrongPassword123!"
  }'
```

#### 2. 配置HTTPS
```nginx
# nginx配置示例
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://backend:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### 3. 防火墙配置
```bash
# 只开放必要端口
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

#### 4. 定期备份
```bash
# 创建备份脚本
#!/bin/bash
BACKUP_DIR="/backup/mes-$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR

# 备份数据库
docker-compose exec postgres pg_dump -U mes_user mes_production > $BACKUP_DIR/db.sql

# 备份上传文件
cp -r backend/uploads $BACKUP_DIR/

# 备份配置文件
cp docker-compose*.yml $BACKUP_DIR/
cp .env* $BACKUP_DIR/

# 压缩备份
tar -czf $BACKUP_DIR.tar.gz $BACKUP_DIR
```

## 性能优化

### 数据库优化
```sql
-- 创建索引
CREATE INDEX idx_production_orders_status ON production_orders(status);
CREATE INDEX idx_materials_code ON materials(material_code);

-- 定期清理
VACUUM ANALYZE;
```

### 缓存配置
```python
# Redis缓存配置
CACHE_CONFIG = {
    'CACHE_TYPE': 'redis',
    'CACHE_REDIS_URL': 'redis://localhost:6379/0',
    'CACHE_DEFAULT_TIMEOUT': 300
}
```

### 负载均衡
```nginx
# nginx负载均衡配置
upstream backend_servers {
    server backend1:5000;
    server backend2:5000;
    server backend3:5000;
}

server {
    location / {
        proxy_pass http://backend_servers;
    }
}
```

## 扩展和定制

### 添加新功能模块

#### 1. 创建数据模型
```python
# app/models/new_module.py
from app import db
from . import BaseModel

class NewModule(BaseModel):
    __tablename__ = 'new_modules'
    
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'name': self.name,
            'description': self.description
        })
        return data
```

#### 2. 创建路由
```python
# app/routes/new_module.py
from flask import Blueprint, request, jsonify
from app.utils.auth import require_login
from app.models import NewModule

new_module_bp = Blueprint('new_module', __name__)

@new_module_bp.route('', methods=['GET'])
@require_login
def get_items():
    # 实现逻辑
    pass
```

#### 3. 注册蓝图
```python
# app/__init__.py
from app.routes.new_module import new_module_bp

app.register_blueprint(new_module_bp, url_prefix='/api/v1/new-module')
```

### 集成第三方服务

#### 短信通知
```python
# 集成阿里云短信
import requests

def send_sms(phone, template_code, template_param):
    # 实现短信发送逻辑
    pass
```

#### 邮件服务
```python
# 集成SMTP邮件
import smtplib
from email.mime.text import MIMEText

def send_email(to, subject, content):
    # 实现邮件发送逻辑
    pass
```

## 技术支持

### 获取帮助
- 查看文档: `docs/` 目录
- 查看API文档: http://localhost:5000/api/docs
- 查看日志: `docker-compose logs`

### 报告问题
1. 查看错误日志
2. 描述复现步骤
3. 提供环境信息
4. 提交Issue到项目仓库

### 联系方式
- 项目负责人: [姓名]
- 技术支持: [邮箱]
- 问题反馈: [GitHub Issues]

---

**版本**: 1.0.0  
**最后更新**: 2026年4月21日  
**状态**: 正式发布