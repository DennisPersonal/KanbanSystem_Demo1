"""
用户和权限模型
"""
from app import db
from . import BaseModel
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import uuid

class Role(BaseModel):
    """角色"""
    __tablename__ = 'roles'
    
    name = db.Column(db.String(50), unique=True, nullable=False)
    description = db.Column(db.String(200))
    permissions = db.relationship('Permission', secondary='role_permissions', backref='roles')
    users = db.relationship('User', backref='role', lazy='dynamic')
    
    def __repr__(self):
        return f'<Role {self.name}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'name': self.name,
            'description': self.description,
            'permission_count': len(self.permissions)
        })
        return data

class Permission(BaseModel):
    """权限"""
    __tablename__ = 'permissions'
    
    name = db.Column(db.String(100), unique=True, nullable=False)
    code = db.Column(db.String(50), unique=True, nullable=False)
    description = db.Column(db.String(200))
    module = db.Column(db.String(50))  # 模块：product, material, production等
    
    def __repr__(self):
        return f'<Permission {self.code}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'name': self.name,
            'code': self.code,
            'description': self.description,
            'module': self.module
        })
        return data

# 角色-权限关联表
role_permissions = db.Table('role_permissions',
    db.Column('role_id', db.String(36), db.ForeignKey('roles.id'), primary_key=True),
    db.Column('permission_id', db.String(36), db.ForeignKey('permissions.id'), primary_key=True),
    db.Column('created_at', db.DateTime, default=datetime.utcnow)
)

class User(BaseModel):
    """用户"""
    __tablename__ = 'users'
    
    username = db.Column(db.String(50), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    full_name = db.Column(db.String(100))
    employee_id = db.Column(db.String(20), unique=True)
    department = db.Column(db.String(50))  # 部门：生产、质量、仓库等
    position = db.Column(db.String(50))    # 职位：操作员、班组长、主管等
    
    # 状态
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    is_superuser = db.Column(db.Boolean, default=False, nullable=False)
    last_login = db.Column(db.DateTime)
    login_count = db.Column(db.Integer, default=0)
    
    # 外键
    role_id = db.Column(db.String(36), db.ForeignKey('roles.id'))
    
    # 关系
    permissions = db.relationship('Permission', secondary='user_permissions', backref='users')
    
    # 生产相关
    production_line_id = db.Column(db.String(36), db.ForeignKey('production_lines.id'))
    production_line = db.relationship('ProductionLine', foreign_keys=[production_line_id], backref='operators')
    
    def __repr__(self):
        return f'<User {self.username}>'
    
    @property
    def password(self):
        raise AttributeError('password is not a readable attribute')
    
    @password.setter
    def password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def verify_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def has_permission(self, permission_code):
        """检查用户是否有指定权限"""
        if self.is_superuser:
            return True
        
        # 检查用户直接权限
        user_permissions = {p.code for p in self.permissions}
        if permission_code in user_permissions:
            return True
        
        # 检查角色权限
        if self.role:
            role_permissions = {p.code for p in self.role.permissions}
            if permission_code in role_permissions:
                return True
        
        return False
    
    def has_module_permission(self, module):
        """检查用户是否有模块权限"""
        if self.is_superuser:
            return True
        
        # 检查用户直接权限
        user_modules = {p.module for p in self.permissions if p.module}
        if module in user_modules:
            return True
        
        # 检查角色权限
        if self.role:
            role_modules = {p.module for p in self.role.permissions if p.module}
            if module in role_modules:
                return True
        
        return False
    
    def to_dict(self, include_permissions=False):
        data = super().to_dict()
        data.update({
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'employee_id': self.employee_id,
            'department': self.department,
            'position': self.position,
            'is_active': self.is_active,
            'is_superuser': self.is_superuser,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'login_count': self.login_count,
            'role': self.role.to_dict() if self.role else None,
            'production_line': self.production_line.to_dict() if self.production_line else None
        })
        
        if include_permissions:
            data['permissions'] = [p.to_dict() for p in self.permissions]
            if self.role:
                data['role_permissions'] = [p.to_dict() for p in self.role.permissions]
        
        return data

# 用户-权限关联表
user_permissions = db.Table('user_permissions',
    db.Column('user_id', db.String(36), db.ForeignKey('users.id'), primary_key=True),
    db.Column('permission_id', db.String(36), db.ForeignKey('permissions.id'), primary_key=True),
    db.Column('created_at', db.DateTime, default=datetime.utcnow)
)

class UserSession(BaseModel):
    """用户会话"""
    __tablename__ = 'user_sessions'
    
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, index=True)
    session_token = db.Column(db.String(256), unique=True, nullable=False, index=True)
    ip_address = db.Column(db.String(45))  # 支持IPv6
    user_agent = db.Column(db.Text)
    expires_at = db.Column(db.DateTime, nullable=False)
    is_revoked = db.Column(db.Boolean, default=False, nullable=False)
    
    # 关系
    user = db.relationship('User', backref=db.backref('sessions', lazy='dynamic'))
    
    def __repr__(self):
        return f'<UserSession {self.session_token[:10]}...>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'user_id': self.user_id,
            'session_token': self.session_token[:20] + '...' if self.session_token else None,
            'ip_address': self.ip_address,
            'expires_at': self.expires_at.isoformat() if self.expires_at else None,
            'is_revoked': self.is_revoked
        })
        return data

class AuditLog(BaseModel):
    """审计日志"""
    __tablename__ = 'audit_logs'
    
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), index=True)
    username = db.Column(db.String(50))
    action = db.Column(db.String(50), nullable=False)  # CREATE, UPDATE, DELETE, LOGIN, LOGOUT等
    resource_type = db.Column(db.String(50))  # 资源类型：user, product, material等
    resource_id = db.Column(db.String(36))    # 资源ID
    resource_name = db.Column(db.String(200)) # 资源名称
    details = db.Column(db.JSON)              # 详细数据
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.Text)
    
    # 关系
    user = db.relationship('User', backref=db.backref('audit_logs', lazy='dynamic'))
    
    def __repr__(self):
        return f'<AuditLog {self.action} {self.resource_type}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'user_id': self.user_id,
            'username': self.username,
            'action': self.action,
            'resource_type': self.resource_type,
            'resource_id': self.resource_id,
            'resource_name': self.resource_name,
            'details': self.details,
            'ip_address': self.ip_address
        })
        return data