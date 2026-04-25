#!/bin/bash

# MES系统完整启动脚本
# 同时启动后端API服务器和前端开发服务器

set -e

echo "========================================"
echo "启动 MES 制造执行系统"
echo "========================================"

# 获取当前目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查端口是否被占用
check_port() {
    local port=$1
    local service=$2
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        log_warning "端口 $port 已被占用 ($service)"
        return 1
    else
        log_info "端口 $port 可用"
        return 0
    fi
}

# 清理函数
cleanup() {
    log_info "正在停止所有服务..."
    
    # 停止前端服务
    if [ -n "$FRONTEND_PID" ]; then
        log_info "停止前端服务 (PID: $FRONTEND_PID)"
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    
    # 停止后端服务
    if [ -n "$BACKEND_PID" ]; then
        log_info "停止后端服务 (PID: $BACKEND_PID)"
        kill $BACKEND_PID 2>/dev/null || true
    fi
    
    # 停止虚拟环境
    if [ -n "$VENV_ACTIVATED" ]; then
        deactivate 2>/dev/null || true
    fi
    
    log_success "服务已停止"
    exit 0
}

# 设置退出时的清理
trap cleanup SIGINT SIGTERM EXIT

# 检查必要命令
check_commands() {
    local commands=("python3" "node" "npm")
    
    for cmd in "${commands[@]}"; do
        if ! command -v $cmd &> /dev/null; then
            log_error "未找到命令: $cmd"
            exit 1
        fi
        log_info "找到命令: $cmd ($($cmd --version 2>&1 | head -1))"
    done
}

# 设置虚拟环境
setup_virtualenv() {
    if [ ! -d "venv" ]; then
        log_info "创建Python虚拟环境..."
        python3 -m venv venv
    fi
    
    log_info "激活虚拟环境..."
    source venv/bin/activate
    VENV_ACTIVATED=1
    
    # 安装后端依赖
    if [ -f "backend/requirements.txt" ]; then
        log_info "安装后端依赖..."
        pip install -r backend/requirements.txt
    else
        log_warning "未找到 backend/requirements.txt 文件"
    fi
}

# 安装前端依赖
setup_frontend() {
    if [ ! -d "frontend/node_modules" ]; then
        log_info "安装前端依赖..."
        cd frontend
        npm install
        cd ..
    else
        log_info "前端依赖已安装"
    fi
}

# 初始化数据库
init_database() {
    log_info "初始化数据库..."
    
    # 清理旧数据库文件，确保干净初始化
    rm -f instance/*.db
    log_info "已清理旧数据库文件"
    
    if [ -f "database/init_database.py" ]; then
        python3 database/init_database.py
    else
        log_warning "未找到数据库初始化脚本"
    fi
}

# 启动后端服务
start_backend() {
    log_info "启动后端API服务..."
    
    # 检查端口
    if ! check_port 5000 "后端API"; then
        log_warning "尝试使用端口 5001..."
        export FLASK_RUN_PORT=5001
    fi
    
    # 启动后端
    cd backend
    python3 run.py &
    BACKEND_PID=$!
    cd ..
    
    sleep 3
    
    # 检查后端是否启动成功
    if kill -0 $BACKEND_PID 2>/dev/null; then
        local backend_port=${FLASK_RUN_PORT:-5000}
        log_success "后端服务启动成功 (PID: $BACKEND_PID, 端口: $backend_port)"
        log_info "API文档: http://localhost:$backend_port/api/docs"
    else
        log_error "后端服务启动失败"
        exit 1
    fi
}

# 启动前端服务
start_frontend() {
    log_info "启动前端开发服务器..."
    
    # 检查端口
    if ! check_port 3000 "前端开发服务器"; then
        log_warning "尝试使用端口 3001..."
        export PORT=3001
    fi
    
    # 启动前端
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    sleep 5
    
    # 检查前端是否启动成功
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        local frontend_port=${PORT:-3000}
        log_success "前端服务启动成功 (PID: $FRONTEND_PID, 端口: $frontend_port)"
        log_info "前端地址: http://localhost:$frontend_port"
    else
        log_error "前端服务启动失败"
        exit 1
    fi
}

# 显示系统信息
show_system_info() {
    local backend_port=${FLASK_RUN_PORT:-5000}
    local frontend_port=${PORT:-3000}
    
    echo ""
    echo "========================================"
    echo "MES 系统启动完成！"
    echo "========================================"
    echo ""
    echo "🌐 系统访问地址:"
    echo "   前端界面: http://localhost:$frontend_port"
    echo "   API文档: http://localhost:$backend_port/api/docs"
    echo ""
    echo "🔑 默认登录账号:"
    echo "   管理员: admin / admin123"
    echo "   经理: manager / manager123"
    echo "   操作员: operator / operator123"
    echo ""
    echo "📊 系统功能:"
    echo "   • 仪表板 - 系统概览和关键指标"
    echo "   • 物料管理 - 物料信息、库存管理"
    echo "   • 生产管理 - 生产订单、进度跟踪"
    echo "   • 库存管理 - 库存调拨、盘点"
    echo "   • 质量管理 - 质量检验、缺陷分析"
    echo "   • 用户管理 - 用户权限、角色管理"
    echo "   • 报表系统 - 生产、库存、质量报表"
    echo ""
    echo "🛠️ 技术栈:"
    echo "   后端: Flask + SQLAlchemy + JWT"
    echo "   前端: React 18 + TypeScript + Ant Design"
    echo "   数据库: SQLite"
    echo ""
    echo "📝 操作说明:"
    echo "   1. 使用默认账号登录系统"
    echo "   2. 在仪表板查看系统概览"
    echo "   3. 使用左侧菜单导航到各功能模块"
    echo "   4. 创建生产订单并跟踪进度"
    echo "   5. 查看各类统计报表"
    echo ""
    echo "🔄 停止系统: 按 Ctrl+C"
    echo "========================================"
    echo ""
}

# 监控服务状态
monitor_services() {
    log_info "开始监控服务状态..."
    
    while true; do
        # 检查后端服务
        if [ -n "$BACKEND_PID" ] && ! kill -0 $BACKEND_PID 2>/dev/null; then
            log_error "后端服务异常退出"
            break
        fi
        
        # 检查前端服务
        if [ -n "$FRONTEND_PID" ] && ! kill -0 $FRONTEND_PID 2>/dev/null; then
            log_error "前端服务异常退出"
            break
        fi
        
        sleep 5
    done
}

# 主函数
main() {
    log_info "开始启动 MES 系统..."
    
    # 检查命令
    check_commands
    
    # 设置虚拟环境
    setup_virtualenv
    
    # 安装前端依赖
    setup_frontend
    
    # 初始化数据库
    init_database
    
    # 启动后端服务
    start_backend
    
    # 启动前端服务
    start_frontend
    
    # 显示系统信息
    show_system_info
    
    # 监控服务状态
    monitor_services
}

# 运行主函数
main