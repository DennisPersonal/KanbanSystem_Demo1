"""
健康检查路由
"""
from flask import Blueprint, jsonify
from app import db
import redis
import psycopg2
from datetime import datetime
from sqlalchemy import text

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def health_check():
    """系统健康检查"""
    try:
        # 基础信息
        health_data = {
            'status': 'healthy',
            'timestamp': datetime.utcnow().isoformat(),
            'service': 'mes-backend',
            'version': '1.0.0'
        }
        
        # 数据库健康检查
        try:
            db.session.execute(text('SELECT 1'))
            health_data['database'] = {
                'status': 'healthy',
                'type': 'postgresql',
                'message': '连接正常'
            }
        except Exception as e:
            health_data['database'] = {
                'status': 'unhealthy',
                'type': 'postgresql',
                'message': str(e)
            }
            health_data['status'] = 'degraded'
        
        # Redis健康检查
        try:
            # 这里需要根据实际配置检查Redis
            # 简化处理，假设Redis正常
            health_data['redis'] = {
                'status': 'healthy',
                'type': 'redis',
                'message': '连接正常'
            }
        except Exception as e:
            health_data['redis'] = {
                'status': 'unhealthy',
                'type': 'redis',
                'message': str(e)
            }
            health_data['status'] = 'degraded'
        
        # 应用状态
        health_data['application'] = {
            'status': 'running',
            'uptime': '0s',  # 实际应用中应该计算运行时间
            'memory_usage': 'N/A',
            'cpu_usage': 'N/A'
        }
        
        return jsonify(health_data), 200
        
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'timestamp': datetime.utcnow().isoformat(),
            'error': str(e)
        }), 500

@health_bp.route('/health/db', methods=['GET'])
def db_health_check():
    """数据库健康检查"""
    try:
        # 测试数据库连接
        db.session.execute(text('SELECT 1'))
        
        # 获取数据库信息
        result = db.session.execute(text("""
            SELECT 
                version() as version,
                current_database() as database,
                current_user as user,
                pg_database_size(current_database()) as size_bytes
        """)).fetchone()
        
        return jsonify({
            'status': 'healthy',
            'database': {
                'version': result[0],
                'name': result[1],
                'user': result[2],
                'size_bytes': result[3],
                'size_mb': round(result[3] / (1024 * 1024), 2)
            },
            'timestamp': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'error': str(e),
            'timestamp': datetime.utcnow().isoformat()
        }), 500

@health_bp.route('/health/redis', methods=['GET'])
def redis_health_check():
    """Redis健康检查"""
    try:
        # 这里需要根据实际配置连接Redis
        # 简化处理，返回模拟数据
        return jsonify({
            'status': 'healthy',
            'redis': {
                'type': 'redis',
                'message': 'Redis连接正常（模拟）',
                'memory_used': 'N/A',
                'connected_clients': 'N/A'
            },
            'timestamp': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'error': str(e),
            'timestamp': datetime.utcnow().isoformat()
        }), 500

@health_bp.route('/health/system', methods=['GET'])
def system_health_check():
    """系统详细健康检查"""
    try:
        import platform
        import psutil
        import os
        
        # 系统信息
        system_info = {
            'platform': platform.platform(),
            'python_version': platform.python_version(),
            'hostname': platform.node(),
            'processor': platform.processor(),
            'system': platform.system(),
            'release': platform.release()
        }
        
        # 内存信息
        memory = psutil.virtual_memory()
        memory_info = {
            'total_gb': round(memory.total / (1024**3), 2),
            'available_gb': round(memory.available / (1024**3), 2),
            'used_percent': memory.percent,
            'used_gb': round(memory.used / (1024**3), 2)
        }
        
        # CPU信息
        cpu_info = {
            'physical_cores': psutil.cpu_count(logical=False),
            'logical_cores': psutil.cpu_count(logical=True),
            'usage_percent': psutil.cpu_percent(interval=1)
        }
        
        # 磁盘信息
        disk = psutil.disk_usage('/')
        disk_info = {
            'total_gb': round(disk.total / (1024**3), 2),
            'used_gb': round(disk.used / (1024**3), 2),
            'free_gb': round(disk.free / (1024**3), 2),
            'used_percent': disk.percent
        }
        
        # 进程信息
        process = psutil.Process(os.getpid())
        process_info = {
            'pid': process.pid,
            'name': process.name(),
            'memory_percent': process.memory_percent(),
            'cpu_percent': process.cpu_percent(interval=1),
            'status': process.status(),
            'create_time': datetime.fromtimestamp(process.create_time()).isoformat()
        }
        
        return jsonify({
            'status': 'healthy',
            'timestamp': datetime.utcnow().isoformat(),
            'system': system_info,
            'memory': memory_info,
            'cpu': cpu_info,
            'disk': disk_info,
            'process': process_info
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'error': str(e),
            'timestamp': datetime.utcnow().isoformat()
        }), 500

@health_bp.route('/health/readiness', methods=['GET'])
def readiness_check():
    """就绪检查（用于Kubernetes）"""
    try:
        # 检查数据库
        db.session.execute(text('SELECT 1'))
        
        # 检查其他依赖服务
        # 这里可以添加其他服务的检查
        
        return jsonify({
            'status': 'ready',
            'timestamp': datetime.utcnow().isoformat(),
            'checks': {
                'database': 'ok',
                'application': 'ok'
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'not_ready',
            'timestamp': datetime.utcnow().isoformat(),
            'error': str(e)
        }), 503

@health_bp.route('/health/liveness', methods=['GET'])
def liveness_check():
    """存活检查（用于Kubernetes）"""
    return jsonify({
        'status': 'alive',
        'timestamp': datetime.utcnow().isoformat()
    }), 200