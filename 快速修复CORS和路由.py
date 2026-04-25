#!/usr/bin/env python3
"""
快速修复CORS和路由问题
"""

import os
import sys

# 设置工作目录
os.chdir(os.path.dirname(os.path.abspath(__file__)))

print("🔧 快速修复CORS和路由问题")
print("=" * 50)

# 1. 更新CORS配置
print("\n1. 更新CORS配置...")
config_file = "backend/app/config.py"

with open(config_file, 'r') as f:
    content = f.read()

# 确保CORS配置包含3001端口
if "CORS_ORIGINS = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173']" not in content:
    # 替换CORS配置
    content = content.replace(
        "CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(',')",
        "CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000,http://localhost:3001').split(',')"
    )
    
    with open(config_file, 'w') as f:
        f.write(content)
    print("   ✅ 已更新CORS配置")
else:
    print("   ✅ CORS配置已正确")

# 2. 检查健康检查路由
print("\n2. 检查健康检查路由...")
health_file = "backend/app/routes/health.py"

with open(health_file, 'r') as f:
    health_content = f.read()

# 检查是否有/api前缀的路由
if "@health_bp.route('/api/health'" not in health_content:
    print("   ⚠️  健康检查路由可能需要/api前缀")
    print("   💡 前端调用的是 /api/health，但路由是 /health")
else:
    print("   ✅ 健康检查路由配置正确")

# 3. 创建测试脚本
print("\n3. 创建测试脚本...")
test_script = """#!/usr/bin/env python3
import requests
import json

def test_endpoints():
    base_url = "http://localhost:5000"
    
    print("测试API端点:")
    print("=" * 40)
    
    # 测试健康检查
    endpoints = [
        ("GET", "/health", "健康检查 (无前缀)"),
        ("GET", "/api/health", "健康检查 (有前缀)"),
        ("OPTIONS", "/api/v1/auth/login", "CORS预检"),
        ("POST", "/api/v1/auth/login", "用户登录"),
    ]
    
    for method, endpoint, description in endpoints:
        url = base_url + endpoint
        print(f"\\n{description}:")
        print(f"  {method} {url}")
        
        try:
            if method == "OPTIONS":
                headers = {
                    'Origin': 'http://localhost:3001',
                    'Access-Control-Request-Method': 'POST',
                    'Access-Control-Request-Headers': 'Content-Type, Authorization'
                }
                response = requests.options(url, headers=headers, timeout=5)
            elif method == "POST" and "login" in endpoint:
                headers = {
                    'Origin': 'http://localhost:3001',
                    'Content-Type': 'application/json'
                }
                data = {
                    'username': 'admin',
                    'password': 'admin123'
                }
                response = requests.post(url, headers=headers, json=data, timeout=5)
            else:
                headers = {'Origin': 'http://localhost:3001'}
                response = requests.get(url, headers=headers, timeout=5)
            
            print(f"  状态码: {response.status_code}")
            
            # 检查CORS头
            cors_headers = [
                ('Access-Control-Allow-Origin', response.headers.get('Access-Control-Allow-Origin')),
                ('Access-Control-Allow-Methods', response.headers.get('Access-Control-Allow-Methods')),
                ('Access-Control-Allow-Headers', response.headers.get('Access-Control-Allow-Headers')),
            ]
            
            for header_name, header_value in cors_headers:
                if header_value:
                    print(f"  {header_name}: {header_value}")
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    print(f"  响应: {json.dumps(data, ensure_ascii=False)[:100]}...")
                except:
                    print(f"  响应: {response.text[:100]}...")
            else:
                print(f"  错误: {response.text[:100]}...")
                
        except requests.exceptions.ConnectionError:
            print("  ❌ 无法连接到服务器")
            print("    请确保后端服务正在运行: python3 backend/run.py")
        except Exception as e:
            print(f"  ⚠️  错误: {e}")

if __name__ == "__main__":
    test_endpoints()
"""

with open("test_api_endpoints.py", "w") as f:
    f.write(test_script)
print("   ✅ 已创建测试脚本: test_api_endpoints.py")

# 4. 创建快速启动指南
print("\n4. 创建快速启动指南...")
guide = """# 🚀 MES系统快速启动指南

## 当前状态
✅ 后端服务已启动: http://localhost:5000
✅ 前端服务已启动: http://localhost:3001
⚠️  CORS和路由需要调整

## 立即测试
运行测试脚本:
```bash
python3 test_api_endpoints.py
```

## 如果测试失败

### 方案1: 添加/api前缀到健康检查
在 `backend/app/__init__.py` 中修改:
```python
# 修改这行:
app.register_blueprint(health_bp)
# 改为:
app.register_blueprint(health_bp, url_prefix='/api')
```

### 方案2: 更新前端API配置
在 `frontend/src/api/index.ts` 中修改:
```typescript
// 修改这行:
const API_PREFIX = '/api';
// 改为:
const API_PREFIX = '/api/v1';
```

### 方案3: 重启服务
```bash
# 1. 停止后端 (Ctrl+C)
# 2. 重启后端
cd backend && python3 run.py

# 3. 测试
curl -H "Origin: http://localhost:3001" http://localhost:5000/health
```

## 验证成功
1. ✅ 访问 http://localhost:5000/health 返回健康状态
2. ✅ 访问 http://localhost:3001 可以登录
3. ✅ 浏览器控制台无CORS错误

## 默认账号
- 管理员: admin / admin123
- 经理: manager / manager123
- 操作员: operator / operator123
"""

with open("快速启动指南.md", "w") as f:
    f.write(guide)
print("   ✅ 已创建快速启动指南: 快速启动指南.md")

print("\n" + "=" * 50)
print("🎯 下一步操作:")
print("1. 运行测试脚本: python3 test_api_endpoints.py")
print("2. 根据测试结果选择修复方案")
print("3. 访问 http://localhost:3001 测试登录")
print("=" * 50)