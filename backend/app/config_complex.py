"""
配置文件 - 最终版本
"""
import os
from datetime import timedelta

class Config:
    """基础配置"""
    # 安全配置
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    
    # JWT配置
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'jwt-secret-key-change-in-production'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
    JWT_TOKEN_LOCATION = ['headers']
    JWT_HEADER_NAME = 'Authorization'
    JWT_HEADER_TYPE = 'Bearer'
    
    # 数据库配置
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Redis配置
    REDIS_URL = os.environ.get('REDIS_URL') or 'redis://localhost:6379/0'
    
    # Celery配置
    CELERY_BROKER_URL = os.environ.get('CELERY_BROKER_URL') or 'redis://localhost:6379/1'
    CELERY_RESULT_BACKEND = os.environ.get('CELERY_RESULT_BACKEND') or 'redis://localhost:6379/2'
    
    # 文件上传配置
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB
    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'xlsx', 'csv'}
    
    # CORS配置
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(',')
    
    # 速率限制
    RATELIMIT_DEFAULT = '200 per day;50 per hour'
    RATELIMIT_STORAGE_URL = REDIS_URL
    
    # 日志配置
    LOG_LEVEL = 'INFO'
    
    # 业务配置
    DEFAULT_PAGE_SIZE = 20
    MAX_PAGE_SIZE = 100
    
    # 物料配置
    MATERIAL_SAFETY_STOCK_WARNING = 0.2  # 安全库存警告阈值（20%）
    MATERIAL_EXPIRY_WARNING_DAYS = 30    # 过期前警告天数
    
    # 生产配置
    DEFAULT_PRODUCTION_PRIORITY = 5
    URGENT_ORDER_PRIORITY = 1
    
    # 质量配置
    QUALITY_PASS_RATE_THRESHOLD = 0.95   # 合格率阈值
    DEFECT_RATE_WARNING = 0.05           # 缺陷率警告阈值
    
    @property
    def SQLALCHEMY_ENGINE_OPTIONS(self):
        """根据数据库类型返回不同的引擎选项"""
        uri = getattr(self, 'SQLALCHEMY_DATABASE_URI', '')
        if uri and 'sqlite' in uri:
            # SQLite不支持连接池
            return {}
        else:
            # PostgreSQL/MySQL支持连接池
            return {
                'pool_size': 10,
                'pool_recycle': 300,
                'pool_pre_ping': True,
            }

class DevelopmentConfig(Config):
    """开发环境配置"""
    DEBUG = True
    ENV = 'development'
    
    # 数据库
    SQLALCHEMY_DATABASE_URI = os.environ.get('DEV_DATABASE_URL') or \
        os.environ.get('DATABASE_URL') or \
        'sqlite:///mes_dev.db'
    
    # 日志
    LOG_LEVEL = 'DEBUG'
    
    # 测试数据
    SEED_TEST_DATA = True

class TestingConfig(Config):
    """测试环境配置"""
    TESTING = True
    DEBUG = False
    ENV = 'testing'
    
    # 数据库
    SQLALCHEMY_DATABASE_URI = os.environ.get('TEST_DATABASE_URL') or \
        'sqlite:///:memory:'
    
    # 禁用CSRF保护
    WTF_CSRF_ENABLED = False
    
    # 测试配置
    PRESERVE_CONTEXT_ON_EXCEPTION = False

class ProductionConfig(Config):
    """生产环境配置"""
    DEBUG = False
    ENV = 'production'
    
    # 数据库 - 使用属性而不是类变量
    @property
    def SQLALCHEMY_DATABASE_URI(self):
        uri = os.environ.get('DATABASE_URL')
        if not uri:
            raise ValueError("DATABASE_URL环境变量未设置")
        return uri
    
    # 安全配置 - 使用属性
    @property
    def SECRET_KEY(self):
        key = os.environ.get('SECRET_KEY')
        if not key:
            raise ValueError("SECRET_KEY环境变量必须设置")
        return key
    
    @property
    def JWT_SECRET_KEY(self):
        key = os.environ.get('JWT_SECRET_KEY')
        if not key:
            raise ValueError("JWT_SECRET_KEY环境变量必须设置")
        return key
    
    # Redis
    @property
    def REDIS_URL(self):
        return os.environ.get('REDIS_URL') or 'redis://localhost:6379/0'
    
    # CORS
    @property
    def CORS_ORIGINS(self):
        origins = os.environ.get('CORS_ORIGINS', '')
        return origins.split(',') if origins else []
    
    # 日志
    LOG_LEVEL = 'WARNING'
    
    @property
    def SQLALCHEMY_ENGINE_OPTIONS(self):
        """生产环境引擎选项"""
        return {
            'pool_size': 20,
            'max_overflow': 30,
            'pool_recycle': 3600,
            'pool_pre_ping': True,
            'pool_timeout': 30,
        }
    
    # 安全增强
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    
    # 缓存
    CACHE_TYPE = 'redis'
    CACHE_DEFAULT_TIMEOUT = 300

# 配置映射
config = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}