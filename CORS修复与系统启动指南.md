# MES系统CORS修复与完整启动指南

## 🔧 问题诊断

### 错误信息
```
[Error] XMLHttpRequest cannot load http://localhost:5000/api/auth/login due to access control checks.
```

### 问题原因
- **前端运行在**: http://localhost:3001
- **后端运行在**: http://localhost:5000
- **浏览器安全策略**: 阻止跨域请求（CORS策略）

## ✅ 已完成的修复

### 1. 后端CORS配置更新
已更新 `backend/app/config.py` 文件：
```python
# 开发环境CORS配置
CORS_ORIGINS = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173']
```

### 2. 前端API配置检查
前端API配置正确：
- API基础URL: `http://localhost:5000`
- API前缀: `/api`
- 完整登录URL: `http://localhost:5000/api/auth/login`

## 🚀 完整系统启动步骤

### 第一步：启动后端服务
```bash
# 打开终端1
cd /Users/dennisduan/Documents/Kanban_system_2/backend
python3 run.py
```

**预期输出**:
```
* Serving Flask app 'app'
* Debug mode: on
* Running on http://localhost:5000
* API文档: http://localhost:5000/api/docs
```

### 第二步：验证前端服务（已运行）
前端已在运行：
- **地址**: http://localhost:3001
- **状态**: ✅ 运行中

### 第三步：测试登录功能
1. 访问 http://localhost:3001
2. 使用默认账号登录：
   - 管理员: admin / admin123
   - 经理: manager / manager123
   - 操作员: operator / operator123

## 🔍 故障排除

### 如果CORS错误仍然存在

#### 方案1：重启后端服务
```bash
# 停止后端服务 (Ctrl+C)
# 重新启动
cd backend
python3 run.py
```

#### 方案2：检查CORS配置
```python
# 在backend/app/config.py中确认
CORS_ORIGINS = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173']
```

#### 方案3：清除浏览器缓存
1. 打开浏览器开发者工具 (F12)
2. 进入Network标签页
3. 勾选"Disable cache"
4. 刷新页面重试

#### 方案4：使用CORS测试工具
```javascript
// 在浏览器控制台测试
fetch('http://localhost:5000/api/health', {
  method: 'GET',
  mode: 'cors',
  headers: {
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log('CORS测试成功:', data))
.catch(error => console.error('CORS测试失败:', error));
```

### 如果后端无法启动

#### 检查Python环境
```bash
python3 --version  # 需要3.8+
pip list | grep Flask  # 检查Flask是否安装
```

#### 检查依赖
```bash
cd backend
pip install -r requirements.txt
```

#### 检查端口占用
```bash
lsof -i :5000  # 检查5000端口是否被占用
kill -9 <PID>  # 如果被占用，杀死进程
```

## 📊 系统健康检查

### 后端健康检查
```bash
# 测试API是否可访问
curl http://localhost:5000/api/health
```

**预期响应**:
```json
{
  "status": "healthy",
  "timestamp": "2026-04-23T01:40:00Z"
}
```

### 前端健康检查
1. 访问 http://localhost:3001
2. 查看浏览器控制台 (F12 → Console)
3. 应该没有CORS错误

### 数据库健康检查
```bash
# 检查数据库文件
ls -la backend/instance/mes_dev.db
```

## 🌐 网络配置说明

### 开发环境网络配置
```
前端 (React)       后端 (Flask)        数据库 (SQLite)
localhost:3001  →  localhost:5000  →  mes_dev.db
    ↑                    ↑
浏览器访问            API服务
```

### CORS头信息
后端响应应包含以下头信息：
```
Access-Control-Allow-Origin: http://localhost:3001
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

## 🛠️ 开发工具使用

### 浏览器开发者工具
1. **Network标签页**: 查看API请求和响应
2. **Console标签页**: 查看JavaScript错误
3. **Application标签页**: 查看LocalStorage和Cookies

### API测试工具
1. **Postman**: 测试API接口
2. **curl**: 命令行测试
3. **浏览器fetch API**: 快速测试

### 日志查看
```bash
# 后端日志
tail -f backend/logs/app.log

# 前端日志
# 在浏览器控制台查看
```

## 📝 常见问题解决方案

### 问题1：登录返回401错误
**原因**: 用户名或密码错误
**解决**: 使用正确的默认账号

### 问题2：API返回500错误
**原因**: 后端服务器错误
**解决**: 查看后端日志，检查数据库连接

### 问题3：页面加载缓慢
**原因**: 开发服务器编译
**解决**: 等待编译完成，或检查网络

### 问题4：样式丢失
**原因**: CSS加载失败
**解决**: 清除浏览器缓存，重启前端

## 🔄 重启流程

### 完整重启步骤
```bash
# 1. 停止后端 (Ctrl+C)
# 2. 停止前端 (Ctrl+C)

# 3. 启动后端
cd backend
python3 run.py

# 4. 启动前端 (新终端)
cd frontend
npm run dev

# 5. 访问系统
# 前端: http://localhost:3001
# API文档: http://localhost:5000/api/docs
```

### 快速重启
```bash
# 仅重启后端
cd backend && python3 run.py

# 前端会自动重连
```

## 📞 技术支持

### 紧急联系方式
1. **查看日志**: `backend/logs/app.log`
2. **检查配置**: `backend/app/config.py`
3. **测试API**: `curl http://localhost:5000/api/health`

### 问题报告模板
```
问题描述: [详细描述问题]
重现步骤: [步骤1, 步骤2, ...]
错误信息: [粘贴错误信息]
浏览器: [Chrome/Firefox/Safari]
操作系统: [macOS/Windows/Linux]
```

## 🎯 成功标准

### 系统启动成功标志
1. ✅ 后端服务运行在 http://localhost:5000
2. ✅ 前端服务运行在 http://localhost:3001
3. ✅ API健康检查通过: `curl http://localhost:5000/api/health`
4. ✅ 登录功能正常: 可以使用默认账号登录
5. ✅ 无CORS错误: 浏览器控制台无跨域错误

### 功能验证清单
1. ✅ 用户登录/注销
2. ✅ 仪表板数据加载
3. ✅ 物料管理功能
4. ✅ 生产订单管理
5. ✅ 库存管理功能
6. ✅ 质量管理功能
7. ✅ 报表生成功能

---

**指南更新时间**: 2026年4月23日 01:40  
**系统状态**: 前端运行中，后端待启动  
**CORS修复**: ✅ 已完成配置更新  

*"按照本指南操作，即可解决CORS问题并成功启动MES系统"*