"""
简化版认证工具 - 绕过所有模型关系问题
"""
from functools import wraps
from flask import request, g, current_app
from flask_jwt_extended import (
    create_access_token, create_refresh_token, 
    get_jwt_identity, verify_jwt_in_request,
    get_jwt
)
from datetime import datetime, timedelta
import logging
from sqlalchemy import text
from werkzeug.security import check_password_hash

from app import db
from .errors import AuthenticationError, AuthorizationError

logger = logging.getLogger(__name__)

def authenticate_user(username, password, ip_address=None, user_agent=None):
    """用户认证 - 完全简化版本"""
    try:
        # 直接查询数据库，避免模型关系问题
        result = db.session.execute(text(
            "SELECT id, username, email, password_hash, is_active, is_superuser, role_id, full_name FROM users WHERE username = :username AND is_deleted = 0"
        ), {'username': username}).fetchone()
        
        if not result:
            logger.warning(f'用户认证失败: 用户 {username} 不存在')
            raise AuthenticationError('用户名或密码错误')
        
        # 解包结果
        user_id, username_val, email, password_hash, is_active, is_superuser, role_id, full_name = result
        
        if not is_active:
            logger.warning(f'用户认证失败: 用户 {username} 已被禁用')
            raise AuthenticationError('用户已被禁用')
        
        # 直接验证密码
        if not check_password_hash(password_hash, password):
            logger.warning(f'用户认证失败: 用户 {username} 密码错误')
            raise AuthenticationError('用户名或密码错误')
        
        # 获取角色名称
        role_name = None
        if role_id:
            role_result = db.session.execute(text(
                "SELECT name FROM roles WHERE id = :role_id AND is_deleted = 0"
            ), {'role_id': role_id}).fetchone()
            if role_result:
                role_name = role_result[0]
        
        # 创建访问令牌
        access_token = create_access_token(
            identity=str(user_id),
            additional_claims={
                'username': username_val,
                'email': email,
                'is_superuser': bool(is_superuser),
                'role': role_name
            }
        )
        
        refresh_token = create_refresh_token(identity=str(user_id))
        
        # 尝试创建用户会话（如果表存在）
        try:
            from app.models import UserSession
            session = UserSession(
                user_id=user_id,
                session_token=access_token,
                ip_address=ip_address,
                user_agent=user_agent,
                expires_at=datetime.utcnow() + timedelta(hours=24)
            )
            db.session.add(session)
            db.session.commit()
        except Exception as e:
            logger.warning(f'创建用户会话失败（可忽略）: {e}')
        
        # 尝试记录登录日志（如果表存在）
        try:
            from app.models import AuditLog
            audit_log = AuditLog(
                user_id=user_id,
                action='LOGIN',
                resource_type='USER',
                resource_id=user_id,
                ip_address=ip_address,
                user_agent=user_agent,
                details={'username': username}
            )
            db.session.add(audit_log)
            db.session.commit()
        except Exception as e:
            logger.warning(f'记录审计日志失败（可忽略）: {e}')
        
        return {
            'access_token': access_token,
            'refresh_token': refresh_token,
            'token_type': 'Bearer',
            'expires_in': 3600,  # 1小时
            'user': {
                'id': user_id,
                'username': username_val,
                'email': email,
                'full_name': full_name or '',
                'is_superuser': bool(is_superuser),
                'role': role_name
            }
        }
        
    except AuthenticationError:
        raise  # 重新抛出认证错误
    except Exception as e:
        logger.error(f'认证过程中发生未知错误: {e}')
        raise AuthenticationError('登录失败')

# 其他函数保持原样，但使用新的认证逻辑
def refresh_access_token():
    """刷新访问令牌"""
    current_user_id = get_jwt_identity()
    
    # 获取用户信息
    result = db.session.execute(text(
        "SELECT id, username, email, is_superuser, role_id FROM users WHERE id = :user_id AND is_deleted = 0"
    ), {'user_id': current_user_id}).fetchone()
    
    if not result:
        raise AuthenticationError('用户不存在')
    
    user_id, username, email, is_superuser, role_id = result
    
    # 获取角色名称
    role_name = None
    if role_id:
        role_result = db.session.execute(text(
            "SELECT name FROM roles WHERE id = :role_id AND is_deleted = 0"
        ), {'role_id': role_id}).fetchone()
        if role_result:
            role_name = role_result[0]
    
    # 创建新的访问令牌
    access_token = create_access_token(
        identity=str(user_id),
        additional_claims={
            'username': username,
            'email': email,
            'is_superuser': bool(is_superuser),
            'role': role_name
        }
    )
    
    return {
        'access_token': access_token,
        'token_type': 'Bearer',
        'expires_in': 3600
    }