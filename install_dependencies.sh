#!/bin/bash

# MES系统依赖安装脚本

set -e

echo "========================================"
echo "安装 MES 系统依赖"
echo "========================================"

# 获取当前目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# 安装后端依赖
install_backend() {
    log_info "安装后端依赖..."
    
    # 创建虚拟环境
    if [ ! -d "venv" ]; then
        python3 -m venv venv
    fi
    
    # 激活虚拟环境
    source venv/bin/activate
    
    # 安装依赖
    if [ -f "backend/requirements.txt" ]; then
        pip install -r backend/requirements.txt
        log_success "后端依赖安装完成"
    else
        log_info "未找到 requirements.txt，安装基础依赖..."
        pip install flask flask-cors flask-sqlalchemy flask-jwt-extended python-dotenv
        log_success "后端基础依赖安装完成"
    fi
    
    deactivate
}

# 安装前端依赖
install_frontend() {
    log_info "安装前端依赖..."
    
    cd frontend
    
    # 检查node_modules是否存在
    if [ ! -d "node_modules" ]; then
        npm install
        log_success "前端依赖安装完成"
    else
        log_info "前端依赖已存在，跳过安装"
    fi
    
    cd ..
}

# 主函数
main() {
    log_info "开始安装 MES 系统依赖..."
    
    # 安装后端依赖
    install_backend
    
    # 安装前端依赖
    install_frontend
    
    log_success "所有依赖安装完成！"
    echo ""
    echo "下一步：运行 ./start_complete_system.sh 启动系统"
}

# 运行主函数
main