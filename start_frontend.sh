#!/bin/bash

# MES前端应用启动脚本

echo "========================================="
echo "智能制造执行系统 (MES) - 前端应用"
echo "========================================="

# 检查是否在正确的目录
if [ ! -f "frontend/index.html" ]; then
    echo "错误: 请在项目根目录运行此脚本"
    exit 1
fi

# 检查Python依赖
echo "检查Python依赖..."
if ! command -v python3 &> /dev/null; then
    echo "错误: Python3 未安装"
    exit 1
fi

# 检查后端服务是否运行
echo "检查后端服务..."
if ! curl -s http://localhost:5000/api/v1/health > /dev/null; then
    echo "警告: 后端服务未运行在 http://localhost:5000"
    echo "请先启动后端服务: ./start_system.sh"
    read -p "是否继续? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 启动简单的HTTP服务器
echo "启动前端HTTP服务器..."
echo "前端应用将在 http://localhost:8080 可用"
echo "按 Ctrl+C 停止服务器"

# 使用Python启动HTTP服务器
cd frontend
python3 -m http.server 8080