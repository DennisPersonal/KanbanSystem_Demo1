#!/bin/bash
echo "🔄 重启MES后端服务..."
echo "=" * 40

# 查找并停止正在运行的后端进程
echo "1. 停止当前后端服务..."
pkill -f "python3 run.py" 2>/dev/null
sleep 2

# 检查是否还有进程在运行
if pgrep -f "python3 run.py" > /dev/null; then
    echo "   ⚠️  强制停止..."
    pkill -9 -f "python3 run.py" 2>/dev/null
    sleep 1
fi

echo "2. 启动后端服务..."
cd backend
python3 run.py &

# 等待服务启动
sleep 3

echo "3. 检查服务状态..."
if curl -s http://localhost:5000/health > /dev/null; then
    echo "   ✅ 后端服务已启动"
    echo "       地址: http://localhost:5000"
    echo "       健康检查: http://localhost:5000/health"
else
    echo "   ❌ 后端服务启动失败"
    echo "       请检查日志"
fi

echo ""
echo "4. 测试登录..."
echo "   运行以下命令测试:"
echo "   curl -X POST http://localhost:5000/api/v1/auth/login \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"username\": \"admin\", \"password\": \"admin123\"}'"
echo ""
echo "5. 访问系统:"
echo "   前端: http://localhost:3001"
echo "   API文档: http://localhost:5000/api/docs"