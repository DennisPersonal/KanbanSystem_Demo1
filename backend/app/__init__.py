"""
Flask应用工厂
"""
import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import logging
from logging.handlers import RotatingFileHandler

# 创建扩展实例
db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
limiter = Limiter(key_func=get_remote_address)

def create_app(config_name=None):
    """
    应用工厂函数
    """
    app = Flask(__name__)
    
    # 加载配置
    if config_name is None:
        config_name = os.getenv('FLASK_CONFIG', 'development')
    
    if config_name == 'production':
        app.config.from_object('app.config.ProductionConfig')
    elif config_name == 'testing':
        app.config.from_object('app.config.TestingConfig')
    else:
        app.config.from_object('app.config.DevelopmentConfig')
    
    # 初始化扩展
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    limiter.init_app(app)
    
    # 配置CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": app.config['CORS_ORIGINS'],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # 配置日志
    setup_logging(app)
    
    # 注册蓝图
    register_blueprints(app)
    
    # 注册错误处理器
    register_error_handlers(app)
    
    # 注册命令行
    register_commands(app)
    
    # 创建数据库表（开发环境）
    if app.config['ENV'] == 'development':
        with app.app_context():
            db.create_all()
    
    return app

def setup_logging(app):
    """
    配置日志
    """
    if not app.debug:
        # 生产环境日志
        if not os.path.exists('logs'):
            os.mkdir('logs')
        
        file_handler = RotatingFileHandler(
            'logs/mes.log',
            maxBytes=10240,
            backupCount=10
        )
        file_handler.setFormatter(logging.Formatter(
            '%(asctime)s %(levelname)s: %(message)s '
            '[in %(pathname)s:%(lineno)d]'
        ))
        file_handler.setLevel(logging.INFO)
        app.logger.addHandler(file_handler)
        app.logger.setLevel(logging.INFO)
        app.logger.info('MES系统启动')
    
    # 控制台日志
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.DEBUG if app.debug else logging.INFO)
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    console_handler.setFormatter(formatter)
    app.logger.addHandler(console_handler)

def register_blueprints(app):
    """
    注册蓝图
    """
    from app.routes.health import health_bp
    from app.routes.auth import auth_bp
    from app.routes.products import products_bp
    from app.routes.materials import materials_bp
    from app.routes.suppliers import suppliers_bp
    from app.routes.production import production_bp
    from app.routes.quality import quality_bp
    from app.routes.inventory import inventory_bp
    from app.routes.shipments import shipments_bp
    from app.routes.dashboard import dashboard_bp
    from app.routes.reports import reports_bp
    from app.routes.ai_analysis import ai_bp
    
    # API版本前缀
    api_prefix = '/api/v1'
    
    # 注册健康检查路由（兼容多个路径）
    app.register_blueprint(health_bp)  # /health
    app.register_blueprint(health_bp, url_prefix='/api', name='health_api')  # /api/health
    
    # 注册API路由（兼容新版本 /api/v1 和旧版本 /api）
    blueprints = [
        (auth_bp, 'auth'),
        (products_bp, 'products'),
        (materials_bp, 'materials'),
        (suppliers_bp, 'suppliers'),
        (production_bp, 'production'),
        (quality_bp, 'quality'),
        (inventory_bp, 'inventory'),
        (shipments_bp, 'shipments'),
        (dashboard_bp, 'dashboard'),
        (reports_bp, 'reports'),
        (ai_bp, 'ai'),
    ]
    for bp, name in blueprints:
        # /api/v1/xxx
        app.register_blueprint(bp, url_prefix=f'{api_prefix}/{name}')
        # /api/xxx (兼容前端)
        app.register_blueprint(bp, url_prefix=f'/api/{name}', name=f'{name}_compat')

def register_error_handlers(app):
    """
    注册错误处理器
    """
    # 错误处理器已经在errors.py中通过装饰器注册
    # 这里不需要额外导入和注册
    pass

def register_commands(app):
    """
    注册命令行命令
    """
    from app.commands import init_db, create_admin_user, seed_test_data, backup_db
    
    app.cli.add_command(init_db)
    app.cli.add_command(create_admin_user)
    app.cli.add_command(seed_test_data)
    app.cli.add_command(backup_db)