"""
认证路由
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import or_

from app.utils.auth import (
    authenticate_user, refresh_access_token, logout_user,
    require_login, require_permission, validate_password_strength
)
from app.utils.errors import ValidationError, APIError, NotFoundError
from app.models import User
from app import db

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """用户登录"""
    try:
        data = request.get_json()
        
        # 验证必需字段
        if not data:
            raise ValidationError('请求体不能为空')
        
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            raise ValidationError('用户名和密码不能为空')
        
        # 获取客户端信息
        ip_address = request.remote_addr
        user_agent = request.user_agent.string
        
        # 认证用户
        result = authenticate_user(username, password, ip_address, user_agent)
        
        return jsonify({
            'success': True,
            'data': result
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f'登录错误详情:\n{error_details}')  # 在控制台显示
        
        from flask import current_app
        return jsonify({
            'error': True,
            'message': '登录失败',
            'status_code': 500,
            'debug': str(e) if current_app.debug else None
        }), 500

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    """刷新访问令牌"""
    try:
        result = refresh_access_token()
        
        return jsonify({
            'success': True,
            'data': result
        }), 200
        
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '刷新令牌失败',
            'status_code': 500
        }), 500

@auth_bp.route('/logout', methods=['POST'])
@require_login
def logout():
    """用户登出"""
    try:
        result = logout_user()
        
        return jsonify({
            'success': True,
            'data': result
        }), 200
        
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '登出失败',
            'status_code': 500
        }), 500

@auth_bp.route('/profile', methods=['GET'])
@require_login
def get_profile():
    """获取用户资料"""
    try:
        from app.utils.auth import get_current_user
        
        user = get_current_user()
        
        return jsonify({
            'success': True,
            'data': user.to_dict(include_permissions=True)
        }), 200
        
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取用户资料失败',
            'status_code': 500
        }), 500

@auth_bp.route('/profile', methods=['PUT'])
@require_login
def update_profile():
    """更新用户资料"""
    try:
        from app.utils.auth import get_current_user
        
        user = get_current_user()
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新允许修改的字段
        allowed_fields = ['full_name', 'email', 'contact_phone']
        
        for field in allowed_fields:
            if field in data:
                setattr(user, field, data[field])
        
        # 验证邮箱唯一性
        if 'email' in data and data['email'] != user.email:
            existing_user = User.query.filter_by(email=data['email'], is_deleted=False).first()
            if existing_user and existing_user.id != user.id:
                raise ValidationError('邮箱已被使用')
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': user.to_dict(include_permissions=True),
            'message': '资料更新成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '更新用户资料失败',
            'status_code': 500
        }), 500

@auth_bp.route('/change-password', methods=['POST'])
@require_login
def change_password():
    """修改密码"""
    try:
        from app.utils.auth import get_current_user
        
        user = get_current_user()
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        current_password = data.get('current_password')
        new_password = data.get('new_password')
        confirm_password = data.get('confirm_password')
        
        if not current_password or not new_password or not confirm_password:
            raise ValidationError('所有密码字段都不能为空')
        
        # 验证当前密码
        if not user.verify_password(current_password):
            raise ValidationError('当前密码错误')
        
        # 验证新密码和确认密码是否一致
        if new_password != confirm_password:
            raise ValidationError('新密码和确认密码不一致')
        
        # 验证新密码不能与当前密码相同
        if user.verify_password(new_password):
            raise ValidationError('新密码不能与当前密码相同')
        
        # 验证密码强度
        is_valid, message = validate_password_strength(new_password)
        if not is_valid:
            raise ValidationError(message)
        
        # 更新密码
        user.password = new_password
        db.session.commit()
        
        # 记录密码修改操作
        from app.utils.auth import log_operation
        log_operation(
            user_id=user.id,
            action='CHANGE_PASSWORD',
            resource_type='USER',
            resource_id=user.id
        )
        
        return jsonify({
            'success': True,
            'message': '密码修改成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '修改密码失败',
            'status_code': 500
        }), 500

@auth_bp.route('/reset-password-request', methods=['POST'])
def reset_password_request():
    """请求重置密码"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        email = data.get('email')
        
        if not email:
            raise ValidationError('邮箱不能为空')
        
        # 查找用户
        user = User.query.filter_by(email=email, is_deleted=False, is_active=True).first()
        
        # 即使找不到用户也返回成功，防止邮箱枚举攻击
        if not user:
            return jsonify({
                'success': True,
                'message': '如果邮箱存在，重置链接已发送'
            }), 200
        
        # 生成重置令牌（实际应用中应该发送邮件）
        from app.utils.auth import generate_password_reset_token
        reset_token = generate_password_reset_token(user.id)
        
        # 这里应该发送包含重置链接的邮件
        # reset_link = f"https://example.com/reset-password?token={reset_token}"
        # send_reset_email(user.email, reset_link)
        
        # 记录重置请求
        from app.utils.auth import log_operation
        log_operation(
            user_id=user.id,
            action='REQUEST_PASSWORD_RESET',
            resource_type='USER',
            resource_id=user.id,
            details={'ip_address': request.remote_addr}
        )
        
        # 开发环境返回令牌（生产环境不应该返回）
        if request.headers.get('X-Environment') == 'development':
            return jsonify({
                'success': True,
                'message': '重置链接已发送',
                'data': {'reset_token': reset_token}  # 仅开发环境
            }), 200
        
        return jsonify({
            'success': True,
            'message': '重置链接已发送'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '请求重置密码失败',
            'status_code': 500
        }), 500

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """重置密码"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        token = data.get('token')
        new_password = data.get('new_password')
        confirm_password = data.get('confirm_password')
        
        if not token or not new_password or not confirm_password:
            raise ValidationError('所有字段都不能为空')
        
        # 验证新密码和确认密码是否一致
        if new_password != confirm_password:
            raise ValidationError('新密码和确认密码不一致')
        
        # 验证密码强度
        is_valid, message = validate_password_strength(new_password)
        if not is_valid:
            raise ValidationError(message)
        
        # 验证令牌并获取用户ID（实际应用中需要实现令牌验证）
        # 这里简化处理，实际应该验证JWT令牌
        from flask_jwt_extended import decode_token
        try:
            decoded_token = decode_token(token)
            user_id = decoded_token['sub']
            
            # 检查令牌用途
            if decoded_token.get('purpose') != 'password_reset':
                raise ValidationError('无效的令牌')
            
        except Exception as e:
            raise ValidationError('无效或过期的令牌')
        
        # 查找用户
        user = User.query.filter_by(id=user_id, is_deleted=False, is_active=True).first()
        if not user:
            raise ValidationError('用户不存在')
        
        # 更新密码
        user.password = new_password
        db.session.commit()
        
        # 记录密码重置操作
        from app.utils.auth import log_operation
        log_operation(
            user_id=user.id,
            action='RESET_PASSWORD',
            resource_type='USER',
            resource_id=user.id,
            details={'ip_address': request.remote_addr}
        )
        
        return jsonify({
            'success': True,
            'message': '密码重置成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '重置密码失败',
            'status_code': 500
        }), 500

@auth_bp.route('/sessions', methods=['GET'])
@require_login
def get_sessions():
    """获取用户会话列表"""
    try:
        from app.utils.auth import get_current_user
        
        user = get_current_user()
        sessions = user.sessions.filter_by(is_deleted=False).order_by(UserSession.created_at.desc()).all()
        
        return jsonify({
            'success': True,
            'data': {
                'items': [session.to_dict() for session in sessions],
                'total': len(sessions)
            }
        }), 200
        
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取会话列表失败',
            'status_code': 500
        }), 500

@auth_bp.route('/sessions/<session_id>', methods=['DELETE'])
@require_login
def revoke_session(session_id):
    """撤销会话"""
    try:
        from app.utils.auth import get_current_user
        
        user = get_current_user()
        session = user.sessions.filter_by(id=session_id, is_deleted=False).first()
        
        if not session:
            raise ValidationError('会话不存在')
        
        session.is_revoked = True
        db.session.commit()
        
        # 记录会话撤销操作
        from app.utils.auth import log_operation
        log_operation(
            user_id=user.id,
            action='REVOKE_SESSION',
            resource_type='SESSION',
            resource_id=session_id
        )
        
        return jsonify({
            'success': True,
            'message': '会话已撤销'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '撤销会话失败',
            'status_code': 500
        }), 500

@auth_bp.route('/audit-logs', methods=['GET'])
@require_login
def get_audit_logs():
    """获取审计日志"""
    try:
        from app.utils.auth import get_current_user
        from app.models import AuditLog
        
        user = get_current_user()
        
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)  # 限制每页最大数量
        
        # 查询条件
        query = AuditLog.query.filter_by(user_id=user.id)
        
        # 按时间排序
        query = query.order_by(AuditLog.created_at.desc())
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'success': True,
            'data': {
                'items': [log.to_dict() for log in pagination.items],
                'pagination': {
                    'page': pagination.page,
                    'per_page': pagination.per_page,
                    'total': pagination.total,
                    'pages': pagination.pages
                }
            }
        }), 200
        
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取审计日志失败',
            'status_code': 500
        }), 500


# ========== 用户管理 CRUD ==========

@auth_bp.route('/users', methods=['GET'])
@require_login
@require_permission('user_view')
def get_users():
    """获取用户列表"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)

        search = request.args.get('search', '')
        status = request.args.get('status', '')
        role_id = request.args.get('role_id', '')
        department = request.args.get('department', '')

        query = User.query.filter_by(is_deleted=False)

        if search:
            query = query.filter(
                or_(
                    User.username.ilike(f'%{search}%'),
                    User.full_name.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%'),
                    User.employee_id.ilike(f'%{search}%')
                )
            )

        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'inactive':
            query = query.filter_by(is_active=False)

        if role_id:
            query = query.filter_by(role_id=role_id)
        if department:
            query = query.filter_by(department=department)

        query = query.order_by(User.created_at.desc())
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)

        return jsonify({
            'success': True,
            'data': {
                'items': [u.to_dict() for u in pagination.items],
                'pagination': {
                    'page': pagination.page,
                    'per_page': pagination.per_page,
                    'total': pagination.total,
                    'pages': pagination.pages
                }
            }
        }), 200

    except Exception as e:
        from flask import current_app
        current_app.logger.error(f'get_users error: {str(e)}')
        return jsonify({'error': True, 'message': '获取用户列表失败', 'status_code': 500}), 500


@auth_bp.route('/users', methods=['POST'])
@require_login
@require_permission('user_manage')
def create_user():
    """创建用户"""
    try:
        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '')

        if not username:
            raise ValidationError('用户名不能为空')
        if not email:
            raise ValidationError('邮箱不能为空')
        if not password:
            raise ValidationError('密码不能为空')

        if User.query.filter_by(username=username, is_deleted=False).first():
            raise ValidationError('用户名已存在')
        if User.query.filter_by(email=email, is_deleted=False).first():
            raise ValidationError('邮箱已被使用')

        is_valid, msg = validate_password_strength(password)
        if not is_valid:
            raise ValidationError(msg)

        user = User(
            username=username,
            email=email,
            full_name=data.get('full_name', ''),
            employee_id=data.get('employee_id'),
            department=data.get('department'),
            position=data.get('position'),
            role_id=data.get('role_id'),
            is_active=data.get('is_active', True),
        )
        user.password = password

        db.session.add(user)
        db.session.commit()

        return jsonify({'success': True, 'data': user.to_dict(), 'message': '用户创建成功'}), 201

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        from flask import current_app
        current_app.logger.error(f'create_user error: {str(e)}')
        return jsonify({'error': True, 'message': '创建用户失败', 'status_code': 500}), 500


@auth_bp.route('/users/<user_id>', methods=['GET'])
@require_login
@require_permission('user_view')
def get_user(user_id):
    """获取用户详情"""
    try:
        user = User.query.filter_by(id=user_id, is_deleted=False).first()
        if not user:
            raise NotFoundError('用户不存在')
        return jsonify({'success': True, 'data': user.to_dict(include_permissions=True)}), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        from flask import current_app
        current_app.logger.error(f'get_user error: {str(e)}')
        return jsonify({'error': True, 'message': '获取用户信息失败', 'status_code': 500}), 500


@auth_bp.route('/users/<user_id>', methods=['PUT'])
@require_login
@require_permission('user_manage')
def update_user(user_id):
    """更新用户"""
    try:
        user = User.query.filter_by(id=user_id, is_deleted=False).first()
        if not user:
            raise NotFoundError('用户不存在')

        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        # 检查用户名/邮箱唯一性
        if 'username' in data and data['username'] != user.username:
            if User.query.filter_by(username=data['username'], is_deleted=False).first():
                raise ValidationError('用户名已存在')
            user.username = data['username']

        if 'email' in data and data['email'] != user.email:
            if User.query.filter_by(email=data['email'], is_deleted=False).first():
                raise ValidationError('邮箱已被使用')
            user.email = data['email']

        updatable = ['full_name', 'employee_id', 'department', 'position', 'role_id', 'is_active']
        for field in updatable:
            if field in data:
                setattr(user, field, data[field])

        if 'password' in data and data['password']:
            is_valid, msg = validate_password_strength(data['password'])
            if not is_valid:
                raise ValidationError(msg)
            user.password = data['password']

        db.session.commit()
        return jsonify({'success': True, 'data': user.to_dict(), 'message': '用户更新成功'}), 200

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        from flask import current_app
        current_app.logger.error(f'update_user error: {str(e)}')
        return jsonify({'error': True, 'message': '更新用户失败', 'status_code': 500}), 500


@auth_bp.route('/users/<user_id>/status', methods=['PATCH'])
@require_login
@require_permission('user_manage')
def update_user_status(user_id):
    """更新用户状态（启用/禁用）"""
    try:
        user = User.query.filter_by(id=user_id, is_deleted=False).first()
        if not user:
            raise NotFoundError('用户不存在')
        if user.is_superuser:
            raise ValidationError('不能禁用超级管理员')

        data = request.get_json()
        if not data or 'is_active' not in data:
            raise ValidationError('is_active 字段不能为空')

        user.is_active = bool(data['is_active'])
        db.session.commit()
        return jsonify({'success': True, 'data': user.to_dict(), 'message': '状态更新成功'}), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'update_user_status error: {str(e)}')
        return jsonify({'error': True, 'message': '更新用户状态失败', 'status_code': 500}), 500


@auth_bp.route('/users/<user_id>', methods=['DELETE'])
@require_login
@require_permission('user_manage')
def delete_user(user_id):
    """软删除用户"""
    try:
        user = User.query.filter_by(id=user_id, is_deleted=False).first()
        if not user:
            raise NotFoundError('用户不存在')
        if user.is_superuser:
            raise ValidationError('不能删除超级管理员')

        user.is_deleted = True
        user.is_active = False
        db.session.commit()
        return jsonify({'success': True, 'message': '用户已删除'}), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        from flask import current_app
        current_app.logger.error(f'delete_user error: {str(e)}')
        return jsonify({'error': True, 'message': '删除用户失败', 'status_code': 500}), 500