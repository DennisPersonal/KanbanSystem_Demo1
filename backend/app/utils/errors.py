"""
错误处理工具
"""
from flask import jsonify
from werkzeug.exceptions import HTTPException
import traceback
import logging

logger = logging.getLogger(__name__)

class APIError(Exception):
    """API错误基类"""
    def __init__(self, message, status_code=400, error_code=None, details=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code
        self.details = details
    
    def to_dict(self):
        error_dict = {
            'error': True,
            'message': self.message,
            'status_code': self.status_code
        }
        
        if self.error_code:
            error_dict['error_code'] = self.error_code
        
        if self.details:
            error_dict['details'] = self.details
        
        return error_dict

class ValidationError(APIError):
    """验证错误"""
    def __init__(self, message='验证失败', details=None):
        super().__init__(message, 400, 'VALIDATION_ERROR', details)

class AuthenticationError(APIError):
    """认证错误"""
    def __init__(self, message='认证失败'):
        super().__init__(message, 401, 'AUTHENTICATION_ERROR')

class AuthorizationError(APIError):
    """授权错误"""
    def __init__(self, message='权限不足'):
        super().__init__(message, 403, 'AUTHORIZATION_ERROR')

class NotFoundError(APIError):
    """资源未找到错误"""
    def __init__(self, message='资源未找到'):
        super().__init__(message, 404, 'NOT_FOUND')

class ConflictError(APIError):
    """冲突错误"""
    def __init__(self, message='资源冲突'):
        super().__init__(message, 409, 'CONFLICT')

class RateLimitError(APIError):
    """速率限制错误"""
    def __init__(self, message='请求过于频繁'):
        super().__init__(message, 429, 'RATE_LIMIT')

class InternalServerError(APIError):
    """内部服务器错误"""
    def __init__(self, message='内部服务器错误'):
        super().__init__(message, 500, 'INTERNAL_ERROR')

def register_error_handlers(app):
    """注册错误处理器"""
    
    @app.errorhandler(APIError)
    def handle_api_error(error):
        """处理API错误"""
        response = jsonify(error.to_dict())
        response.status_code = error.status_code
        return response
    
    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        """处理HTTP错误"""
        response = jsonify({
            'error': True,
            'message': error.description,
            'status_code': error.code
        })
        response.status_code = error.code
        return response
    
    @app.errorhandler(Exception)
    def handle_general_error(error):
        """处理一般错误"""
        # 记录错误日志
        logger.error(f'未处理的异常: {str(error)}')
        logger.error(traceback.format_exc())
        
        # 生产环境返回通用错误信息
        if app.config['ENV'] == 'production':
            response = jsonify({
                'error': True,
                'message': '内部服务器错误',
                'status_code': 500
            })
        else:
            # 开发环境返回详细错误信息
            response = jsonify({
                'error': True,
                'message': str(error),
                'status_code': 500,
                'traceback': traceback.format_exc()
            })
        
        response.status_code = 500
        return response
    
    # 注册特定的HTTP错误处理器
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({
            'error': True,
            'message': '请求参数错误',
            'status_code': 400
        }), 400
    
    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({
            'error': True,
            'message': '未授权访问',
            'status_code': 401
        }), 401
    
    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({
            'error': True,
            'message': '禁止访问',
            'status_code': 403
        }), 403
    
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'error': True,
            'message': '资源未找到',
            'status_code': 404
        }), 404
    
    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({
            'error': True,
            'message': '方法不允许',
            'status_code': 405
        }), 405
    
    @app.errorhandler(429)
    def rate_limit_exceeded(error):
        return jsonify({
            'error': True,
            'message': '请求过于频繁',
            'status_code': 429
        }), 429
    
    @app.errorhandler(500)
    def internal_server_error(error):
        logger.error(f'服务器内部错误: {str(error)}')
        logger.error(traceback.format_exc())
        
        message = '内部服务器错误'
        if app.config['ENV'] != 'production':
            message = str(error)
        
        return jsonify({
            'error': True,
            'message': message,
            'status_code': 500
        }), 500

def validate_required_fields(data, required_fields):
    """验证必需字段"""
    missing_fields = []
    
    for field in required_fields:
        if field not in data or data[field] in (None, '', []):
            missing_fields.append(field)
    
    if missing_fields:
        raise ValidationError(
            f'缺少必需字段: {", ".join(missing_fields)}',
            details={'missing_fields': missing_fields}
        )
    
    return True

def validate_numeric_range(value, min_value=None, max_value=None, field_name='值'):
    """验证数值范围"""
    if value is None:
        return True
    
    try:
        num = float(value)
    except (ValueError, TypeError):
        raise ValidationError(f'{field_name}必须是数字')
    
    if min_value is not None and num < min_value:
        raise ValidationError(f'{field_name}不能小于{min_value}')
    
    if max_value is not None and num > max_value:
        raise ValidationError(f'{field_name}不能大于{max_value}')
    
    return True

def validate_string_length(value, min_length=None, max_length=None, field_name='字符串'):
    """验证字符串长度"""
    if value is None:
        return True
    
    if not isinstance(value, str):
        raise ValidationError(f'{field_name}必须是字符串')
    
    length = len(value)
    
    if min_length is not None and length < min_length:
        raise ValidationError(f'{field_name}长度不能小于{min_length}个字符')
    
    if max_length is not None and length > max_length:
        raise ValidationError(f'{field_name}长度不能大于{max_length}个字符')
    
    return True

def validate_date_range(start_date, end_date, field_name='日期范围'):
    """验证日期范围"""
    if start_date and end_date and start_date > end_date:
        raise ValidationError(f'{field_name}的开始日期不能晚于结束日期')
    
    return True

def validate_unique_constraint(model, field, value, exclude_id=None):
    """验证唯一性约束"""
    query = model.query.filter(getattr(model, field) == value)
    
    if exclude_id:
        query = query.filter(model.id != exclude_id)
    
    if query.first():
        raise ConflictError(f'{field} "{value}" 已存在')
    
    return True

def validate_status_transition(current_status, new_status, allowed_transitions):
    """验证状态转换"""
    if new_status not in allowed_transitions.get(current_status, []):
        raise ValidationError(
            f'不能从状态"{current_status}"转换到"{new_status}"',
            details={
                'current_status': current_status,
                'new_status': new_status,
                'allowed_transitions': allowed_transitions.get(current_status, [])
            }
        )
    
    return True

def handle_database_error(error):
    """处理数据库错误"""
    logger.error(f'数据库错误: {str(error)}')
    
    # 根据错误类型返回相应的错误信息
    error_str = str(error).lower()
    
    if 'unique constraint' in error_str:
        raise ConflictError('数据已存在，请检查唯一性约束')
    elif 'foreign key constraint' in error_str:
        raise ValidationError('关联数据不存在，请检查外键约束')
    elif 'not null constraint' in error_str:
        raise ValidationError('必需字段不能为空')
    elif 'check constraint' in error_str:
        raise ValidationError('数据不符合约束条件')
    else:
        raise InternalServerError('数据库操作失败')

def log_operation(user_id, action, resource_type, resource_id, details=None):
    """记录操作日志"""
    from app.models import AuditLog
    
    try:
        audit_log = AuditLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details
        )
        
        # 这里应该异步记录日志，避免影响主流程
        # 实际应用中可以使用消息队列或后台任务
        from app import db
        db.session.add(audit_log)
        db.session.commit()
        
    except Exception as e:
        logger.error(f'记录操作日志失败: {str(e)}')