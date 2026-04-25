#!/bin/bash

# MES系统部署脚本
# 使用方法: ./scripts/deploy.sh [环境]

set -e  # 遇到错误退出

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

# 检查命令是否存在
check_command() {
    if ! command -v $1 &> /dev/null; then
        log_error "命令 $1 未找到，请先安装"
        exit 1
    fi
}

# 显示帮助
show_help() {
    echo "MES系统部署脚本"
    echo ""
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -e, --env ENV       部署环境 (dev|test|prod)，默认: dev"
    echo "  -b, --build         重新构建Docker镜像"
    echo "  -m, --migrate       运行数据库迁移"
    echo "  -s, --seed          填充测试数据"
    echo "  -c, --clean         清理旧镜像和容器"
    echo "  -r, --restart       重启服务"
    echo "  -d, --down          停止并删除服务"
    echo "  -l, --logs          查看服务日志"
    echo ""
}

# 默认参数
ENVIRONMENT="dev"
BUILD=false
MIGRATE=false
SEED=false
CLEAN=false
RESTART=false
DOWN=false
LOGS=false

# 解析参数
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--help)
            show_help
            exit 0
            ;;
        -e|--env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -b|--build)
            BUILD=true
            shift
            ;;
        -m|--migrate)
            MIGRATE=true
            shift
            ;;
        -s|--seed)
            SEED=true
            shift
            ;;
        -c|--clean)
            CLEAN=true
            shift
            ;;
        -r|--restart)
            RESTART=true
            shift
            ;;
        -d|--down)
            DOWN=true
            shift
            ;;
        -l|--logs)
            LOGS=true
            shift
            ;;
        *)
            log_error "未知参数: $1"
            show_help
            exit 1
            ;;
    esac
done

# 检查必需命令
check_command docker
check_command docker-compose

# 设置环境变量文件
ENV_FILE=".env.${ENVIRONMENT}"
if [ ! -f "$ENV_FILE" ]; then
    log_warning "环境变量文件 $ENV_FILE 不存在，使用默认配置"
    ENV_FILE=".env.example"
fi

# 加载环境变量
if [ -f "$ENV_FILE" ]; then
    log_info "加载环境变量文件: $ENV_FILE"
    export $(grep -v '^#' $ENV_FILE | xargs)
fi

# Docker Compose文件
COMPOSE_FILE="docker-compose.yml"
if [ "$ENVIRONMENT" = "prod" ]; then
    COMPOSE_FILE="docker-compose.prod.yml"
elif [ "$ENVIRONMENT" = "test" ]; then
    COMPOSE_FILE="docker-compose.test.yml"
fi

if [ ! -f "$COMPOSE_FILE" ]; then
    log_warning "Docker Compose文件 $COMPOSE_FILE 不存在，使用默认文件"
    COMPOSE_FILE="docker-compose.yml"
fi

# Docker Compose命令
DC_CMD="docker-compose -f $COMPOSE_FILE"

# 停止并删除服务
if [ "$DOWN" = true ]; then
    log_info "停止并删除服务..."
    $DC_CMD down -v
    log_success "服务已停止并删除"
    exit 0
fi

# 查看日志
if [ "$LOGS" = true ]; then
    log_info "查看服务日志..."
    $DC_CMD logs -f
    exit 0
fi

# 清理旧镜像和容器
if [ "$CLEAN" = true ]; then
    log_info "清理未使用的Docker资源..."
    
    # 停止并删除所有容器
    docker-compose down -v 2>/dev/null || true
    
    # 删除未使用的镜像
    docker image prune -af
    
    # 删除未使用的卷
    docker volume prune -f
    
    # 删除未使用的网络
    docker network prune -f
    
    log_success "Docker资源清理完成"
fi

# 构建镜像
if [ "$BUILD" = true ]; then
    log_info "构建Docker镜像..."
    $DC_CMD build --no-cache
    log_success "Docker镜像构建完成"
fi

# 启动服务
log_info "启动服务 (环境: $ENVIRONMENT)..."
$DC_CMD up -d

# 等待服务启动
log_info "等待服务启动..."
sleep 10

# 检查服务状态
log_info "检查服务状态..."
$DC_CMD ps

# 运行数据库迁移
if [ "$MIGRATE" = true ]; then
    log_info "运行数据库迁移..."
    $DC_CMD exec backend flask db upgrade
    log_success "数据库迁移完成"
fi

# 填充测试数据
if [ "$SEED" = true ]; then
    log_info "填充测试数据..."
    $DC_CMD exec backend flask seed-data
    log_success "测试数据填充完成"
fi

# 重启服务
if [ "$RESTART" = true ]; then
    log_info "重启服务..."
    $DC_CMD restart
    log_success "服务重启完成"
fi

# 显示服务信息
log_info "服务信息:"
echo "========================================"
echo "后端API: http://localhost:5000"
echo "API文档: http://localhost:5000/api/docs"
echo "健康检查: http://localhost:5000/health"
echo ""
echo "数据库:"
echo "  PostgreSQL: localhost:5432"
echo "  Redis: localhost:6379"
echo "  RabbitMQ管理: http://localhost:15672"
echo ""
echo "监控:"
echo "  Prometheus: http://localhost:9090"
echo "  Grafana: http://localhost:3001 (用户: admin, 密码: admin)"
echo "========================================"

log_success "MES系统部署完成！"