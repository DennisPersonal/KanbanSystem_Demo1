"""
库存模型
"""
from app import db
from . import BaseModel
from datetime import datetime, date
from decimal import Decimal

class Warehouse(BaseModel):
    """仓库"""
    __tablename__ = 'warehouses'
    
    # 基本信息
    warehouse_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    warehouse_name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    
    # 分类
    warehouse_type = db.Column(db.String(50))  # 仓库类型：原材料仓、半成品仓、成品仓、不良品仓
    category = db.Column(db.String(50))        # 分类：主仓、分仓、临时仓
    
    # 位置信息
    address = db.Column(db.Text)
    area = db.Column(db.Numeric(10, 2))        # 面积（平方米）
    capacity = db.Column(db.Numeric(15, 4))    # 容量（根据单位）
    capacity_unit = db.Column(db.String(20))   # 容量单位
    
    # 管理信息
    manager_id = db.Column(db.String(36), db.ForeignKey('users.id'))  # 仓库管理员
    contact_phone = db.Column(db.String(50))
    
    # 温湿度控制
    temperature_control = db.Column(db.Boolean, default=False)  # 是否温控
    min_temperature = db.Column(db.Float)      # 最低温度
    max_temperature = db.Column(db.Float)      # 最高温度
    humidity_control = db.Column(db.Boolean, default=False)     # 是否湿控
    min_humidity = db.Column(db.Float)         # 最低湿度
    max_humidity = db.Column(db.Float)         # 最高湿度
    
    # 安全信息
    security_level = db.Column(db.String(50))  # 安全等级
    has_fire_system = db.Column(db.Boolean, default=False)  # 是否有消防系统
    has_security_system = db.Column(db.Boolean, default=False)  # 是否有安防系统
    
    # 状态
    status = db.Column(db.String(20), default='ACTIVE', nullable=False)  # ACTIVE, INACTIVE, MAINTENANCE
    
    # 关系
    manager = db.relationship('User', backref='managed_warehouses')
    storage_locations = db.relationship('StorageLocation', backref='warehouse', lazy='dynamic', cascade='all, delete-orphan')
    stock_levels = db.relationship('StockLevel', backref='warehouse', lazy='dynamic')
    
    # 索引
    __table_args__ = (
        db.Index('idx_warehouse_code', 'warehouse_code'),
        db.Index('idx_warehouse_type', 'warehouse_type'),
        db.Index('idx_warehouse_status', 'status'),
    )
    
    def __repr__(self):
        return f'<Warehouse {self.warehouse_code}>'
    
    def get_inventory_summary(self):
        """获取库存摘要"""
        from .material import Material
        
        # 统计物料种类
        material_count = db.session.query(db.func.count(db.distinct(StockLevel.material_id)))\
            .filter_by(warehouse_id=self.id, is_deleted=False)\
            .scalar() or 0
        
        # 统计总库存价值
        total_value = db.session.query(db.func.sum(StockLevel.quantity * Material.standard_cost))\
            .join(Material, StockLevel.material_id == Material.id)\
            .filter(StockLevel.warehouse_id == self.id, StockLevel.is_deleted == False)\
            .scalar() or 0
        
        # 统计总库存数量
        total_quantity = db.session.query(db.func.sum(StockLevel.quantity))\
            .filter_by(warehouse_id=self.id, is_deleted=False)\
            .scalar() or 0
        
        # 统计库位使用率
        total_locations = self.storage_locations.filter_by(is_deleted=False).count()
        used_locations = self.storage_locations.filter_by(is_deleted=False, status='OCCUPIED').count()
        location_usage = (used_locations / total_locations * 100) if total_locations > 0 else 0
        
        return {
            'material_count': material_count,
            'total_value': float(total_value),
            'total_quantity': float(total_quantity),
            'location_count': total_locations,
            'used_locations': used_locations,
            'location_usage': round(location_usage, 2)
        }
    
    def to_dict(self, include_summary=False):
        data = super().to_dict()
        data.update({
            'warehouse_code': self.warehouse_code,
            'warehouse_name': self.warehouse_name,
            'description': self.description,
            'warehouse_type': self.warehouse_type,
            'category': self.category,
            'address': self.address,
            'area': float(self.area) if self.area else None,
            'capacity': float(self.capacity) if self.capacity else None,
            'capacity_unit': self.capacity_unit,
            'manager_id': self.manager_id,
            'manager_name': self.manager.full_name if self.manager else None,
            'contact_phone': self.contact_phone,
            'temperature_control': self.temperature_control,
            'min_temperature': float(self.min_temperature) if self.min_temperature else None,
            'max_temperature': float(self.max_temperature) if self.max_temperature else None,
            'humidity_control': self.humidity_control,
            'min_humidity': float(self.min_humidity) if self.min_humidity else None,
            'max_humidity': float(self.max_humidity) if self.max_humidity else None,
            'security_level': self.security_level,
            'has_fire_system': self.has_fire_system,
            'has_security_system': self.has_security_system,
            'status': self.status
        })
        
        if include_summary:
            summary = self.get_inventory_summary()
            data.update(summary)
        
        return data

class StorageLocation(BaseModel):
    """存储位置"""
    __tablename__ = 'storage_locations'
    
    warehouse_id = db.Column(db.String(36), db.ForeignKey('warehouses.id'), nullable=False, index=True)
    
    # 位置编码
    location_code = db.Column(db.String(50), nullable=False, index=True)
    location_name = db.Column(db.String(100))
    
    # 位置类型
    location_type = db.Column(db.String(50))  # 货架、地面、托盘、料箱等
    zone = db.Column(db.String(50))          # 区域：A区、B区等
    row = db.Column(db.String(10))           # 排
    column = db.Column(db.String(10))        # 列
    level = db.Column(db.String(10))         # 层
    
    # 容量信息
    capacity = db.Column(db.Numeric(15, 4))    # 容量
    capacity_unit = db.Column(db.String(20))   # 容量单位
    weight_limit = db.Column(db.Numeric(10, 2))  # 承重限制（kg）
    
    # 存储限制
    material_type_restriction = db.Column(db.JSON)  # 物料类型限制
    temperature_requirement = db.Column(db.Float)   # 温度要求
    humidity_requirement = db.Column(db.Float)      # 湿度要求
    
    # 状态
    status = db.Column(db.String(20), default='EMPTY', nullable=False)  # EMPTY, OCCUPIED, RESERVED, MAINTENANCE
    is_locked = db.Column(db.Boolean, default=False)  # 是否锁定
    
    # 当前存储
    current_material_id = db.Column(db.String(36), db.ForeignKey('materials.id'))
    current_quantity = db.Column(db.Numeric(15, 4))
    batch_number = db.Column(db.String(50))
    expiry_date = db.Column(db.Date)
    
    # 关系
    material = db.relationship('Material', backref='storage_locations')
    stock_levels = db.relationship('StockLevel', backref='storage_location', lazy='dynamic')
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('warehouse_id', 'location_code', name='uq_warehouse_location'),
        db.Index('idx_location_warehouse', 'warehouse_id'),
        db.Index('idx_location_code', 'location_code'),
        db.Index('idx_location_status', 'status'),
        db.Index('idx_location_material', 'current_material_id'),
    )
    
    def __repr__(self):
        return f'<StorageLocation {self.location_code}>'
    
    def get_location_path(self):
        """获取位置路径"""
        path_parts = []
        if self.zone:
            path_parts.append(self.zone)
        if self.row:
            path_parts.append(f"排{self.row}")
        if self.column:
            path_parts.append(f"列{self.column}")
        if self.level:
            path_parts.append(f"层{self.level}")
        
        return '-'.join(path_parts) if path_parts else self.location_code
    
    def check_capacity(self, quantity):
        """检查容量是否足够"""
        if self.capacity and self.current_quantity:
            available = float(self.capacity) - float(self.current_quantity)
            return quantity <= available
        return True
    
    def update_status(self):
        """更新状态"""
        if self.current_quantity and float(self.current_quantity) > 0:
            self.status = 'OCCUPIED'
        else:
            self.status = 'EMPTY'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'warehouse_id': self.warehouse_id,
            'warehouse_code': self.warehouse.warehouse_code if self.warehouse else None,
            'location_code': self.location_code,
            'location_name': self.location_name,
            'location_path': self.get_location_path(),
            'location_type': self.location_type,
            'zone': self.zone,
            'row': self.row,
            'column': self.column,
            'level': self.level,
            'capacity': float(self.capacity) if self.capacity else None,
            'capacity_unit': self.capacity_unit,
            'weight_limit': float(self.weight_limit) if self.weight_limit else None,
            'material_type_restriction': self.material_type_restriction,
            'temperature_requirement': float(self.temperature_requirement) if self.temperature_requirement else None,
            'humidity_requirement': float(self.humidity_requirement) if self.humidity_requirement else None,
            'status': self.status,
            'is_locked': self.is_locked,
            'current_material_id': self.current_material_id,
            'current_material_code': self.material.material_code if self.material else None,
            'current_material_name': self.material.material_name if self.material else None,
            'current_quantity': float(self.current_quantity) if self.current_quantity else None,
            'batch_number': self.batch_number,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None
        })
        return data

class StockLevel(BaseModel):
    """库存水平"""
    __tablename__ = 'stock_levels'
    
    warehouse_id = db.Column(db.String(36), db.ForeignKey('warehouses.id'), nullable=False, index=True)
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), nullable=False, index=True)
    location_id = db.Column(db.String(36), db.ForeignKey('storage_locations.id'), index=True)
    
    # 批次信息
    batch_number = db.Column(db.String(50), index=True)
    supplier_batch_number = db.Column(db.String(50))
    production_date = db.Column(db.Date)
    expiry_date = db.Column(db.Date)
    
    # 库存信息
    quantity = db.Column(db.Numeric(15, 4), nullable=False, default=0)
    reserved_quantity = db.Column(db.Numeric(15, 4), default=0)  # 预留数量
    available_quantity = db.Column(db.Numeric(15, 4), default=0)  # 可用数量
    
    # 成本信息
    unit_cost = db.Column(db.Numeric(10, 2))
    total_cost = db.Column(db.Numeric(15, 2))
    
    # 质量状态
    quality_status = db.Column(db.String(20), default='GOOD')  # GOOD, HOLD, REJECTED, QUARANTINE
    inspection_id = db.Column(db.String(36), db.ForeignKey('quality_inspections.id'))  # 关联检验记录
    
    # 状态
    status = db.Column(db.String(20), default='AVAILABLE')  # AVAILABLE, RESERVED, IN_TRANSIT, LOCKED
    
    # 关系
    material = db.relationship('Material', backref=db.backref('stock_level_assoc', lazy='dynamic'))
    location = db.relationship('StorageLocation', backref=db.backref('stock_level_assoc', lazy='dynamic'))
    inspection = db.relationship('QualityInspection', backref='stock_levels')
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('warehouse_id', 'material_id', 'batch_number', 'location_id', name='uq_stock_location'),
        db.Index('idx_stock_material', 'material_id'),
        db.Index('idx_stock_warehouse', 'warehouse_id'),
        db.Index('idx_stock_batch', 'batch_number'),
        db.Index('idx_stock_expiry', 'expiry_date'),
        db.Index('idx_stock_quality', 'quality_status'),
    )
    
    def __repr__(self):
        return f'<StockLevel {self.material.material_code} - {self.quantity}>'
    
    def calculate_available(self):
        """计算可用数量"""
        self.available_quantity = self.quantity - self.reserved_quantity
        if self.available_quantity < 0:
            self.available_quantity = 0
    
    def check_expiry(self):
        """检查是否过期"""
        if self.expiry_date:
            days_remaining = (self.expiry_date - date.today()).days
            return {
                'is_expired': days_remaining < 0,
                'days_remaining': days_remaining,
                'expiry_date': self.expiry_date.isoformat()
            }
        return None
    
    def reserve(self, quantity):
        """预留库存"""
        if quantity <= self.available_quantity:
            self.reserved_quantity += quantity
            self.calculate_available()
            return True
        return False
    
    def release(self, quantity):
        """释放预留库存"""
        if quantity <= self.reserved_quantity:
            self.reserved_quantity -= quantity
            self.calculate_available()
            return True
        return False
    
    def to_dict(self):
        data = super().to_dict()
        expiry_info = self.check_expiry()
        
        data.update({
            'warehouse_id': self.warehouse_id,
            'warehouse_code': self.warehouse.warehouse_code if self.warehouse else None,
            'material_id': self.material_id,
            'material_code': self.material.material_code if self.material else None,
            'material_name': self.material.material_name if self.material else None,
            'location_id': self.location_id,
            'location_code': self.location.location_code if self.location else None,
            'batch_number': self.batch_number,
            'supplier_batch_number': self.supplier_batch_number,
            'production_date': self.production_date.isoformat() if self.production_date else None,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None,
            'quantity': float(self.quantity) if self.quantity else None,
            'reserved_quantity': float(self.reserved_quantity) if self.reserved_quantity else None,
            'available_quantity': float(self.available_quantity) if self.available_quantity else None,
            'unit_cost': float(self.unit_cost) if self.unit_cost else None,
            'total_cost': float(self.total_cost) if self.total_cost else None,
            'quality_status': self.quality_status,
            'inspection_id': self.inspection_id,
            'status': self.status
        })
        
        if expiry_info:
            data.update({
                'is_expired': expiry_info['is_expired'],
                'days_remaining': expiry_info['days_remaining']
            })
        
        return data

class InventoryTransaction(BaseModel):
    """库存交易记录"""
    __tablename__ = 'inventory_transactions'
    
    # 交易信息
    transaction_type = db.Column(db.String(50), nullable=False, index=True)  # INBOUND, OUTBOUND, TRANSFER, ADJUSTMENT
    transaction_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    transaction_date = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    # 关联信息
    reference_type = db.Column(db.String(50))  # 关联类型：PURCHASE_ORDER, PRODUCTION_ORDER, WORK_ORDER等
    reference_id = db.Column(db.String(36))    # 关联ID
    reference_number = db.Column(db.String(50))  # 关联单号
    
    # 仓库信息
    from_warehouse_id = db.Column(db.String(36), db.ForeignKey('warehouses.id'), index=True)
    to_warehouse_id = db.Column(db.String(36), db.ForeignKey('warehouses.id'), index=True)
    from_location_id = db.Column(db.String(36), db.ForeignKey('storage_locations.id'), index=True)
    to_location_id = db.Column(db.String(36), db.ForeignKey('storage_locations.id'), index=True)
    
    # 物料信息
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), nullable=False, index=True)
    batch_number = db.Column(db.String(50))
    quantity = db.Column(db.Numeric(15, 4), nullable=False)
    unit = db.Column(db.String(20))
    
    # 成本信息
    unit_cost = db.Column(db.Numeric(10, 2))
    total_cost = db.Column(db.Numeric(15, 2))
    
    # 操作信息
    operator_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, index=True)
    approver_id = db.Column(db.String(36), db.ForeignKey('users.id'), index=True)
    
    # 状态
    status = db.Column(db.String(20), default='COMPLETED', nullable=False)  # PENDING, APPROVED, COMPLETED, CANCELLED
    approval_date = db.Column(db.DateTime)
    
    # 备注
    notes = db.Column(db.Text)
    
    # 关系
    material = db.relationship('Material', backref='inventory_transactions')
    from_warehouse = db.relationship('Warehouse', foreign_keys=[from_warehouse_id], backref='outbound_transactions')
    to_warehouse = db.relationship('Warehouse', foreign_keys=[to_warehouse_id], backref='inbound_transactions')
    from_location = db.relationship('StorageLocation', foreign_keys=[from_location_id], backref='outbound_transactions')
    to_location = db.relationship('StorageLocation', foreign_keys=[to_location_id], backref='inbound_transactions')
    operator = db.relationship('User', foreign_keys=[operator_id], backref='inventory_transactions')
    approver = db.relationship('User', foreign_keys=[approver_id], backref='approved_transactions')
    
    # 索引
    __table_args__ = (
        db.Index('idx_transaction_type', 'transaction_type'),
        db.Index('idx_transaction_date', 'transaction_date'),
        db.Index('idx_transaction_reference', 'reference_type', 'reference_id'),
        db.Index('idx_transaction_material', 'material_id'),
        db.Index('idx_transaction_operator', 'operator_id'),
    )
    
    def __repr__(self):
        return f'<InventoryTransaction {self.transaction_number}>'
    
    def generate_transaction_number(self):
        """生成交易编号"""
        if not self.transaction_number:
            prefix = {
                'INBOUND': 'IN',
                'OUTBOUND': 'OUT',
                'TRANSFER': 'TR',
                'ADJUSTMENT': 'ADJ'
            }.get(self.transaction_type, 'TX')
            
            date_str = datetime.utcnow().strftime('%Y%m%d')
            # 在实际应用中，这里应该查询数据库获取序列号
            sequence = 1  # 临时值
            
            self.transaction_number = f"{prefix}{date_str}{sequence:06d}"
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'transaction_type': self.transaction_type,
            'transaction_number': self.transaction_number,
            'transaction_date': self.transaction_date.isoformat() if self.transaction_date else None,
            'reference_type': self.reference_type,
            'reference_id': self.reference_id,
            'reference_number': self.reference_number,
            'from_warehouse_id': self.from_warehouse_id,
            'from_warehouse_code': self.from_warehouse.warehouse_code if self.from_warehouse else None,
            'to_warehouse_id': self.to_warehouse_id,
            'to_warehouse_code': self.to_warehouse.warehouse_code if self.to_warehouse else None,
            'from_location_id': self.from_location_id,
            'from_location_code': self.from_location.location_code if self.from_location else None,
            'to_location_id': self.to_location_id,
            'to_location_code': self.to_location.location_code if self.to_location else None,
            'material_id': self.material_id,
            'material_code': self.material.material_code if self.material else None,
            'material_name': self.material.material_name if self.material else None,
            'batch_number': self.batch_number,
            'quantity': float(self.quantity) if self.quantity else None,
            'unit': self.unit,
            'unit_cost': float(self.unit_cost) if self.unit_cost else None,
            'total_cost': float(self.total_cost) if self.total_cost else None,
            'operator_id': self.operator_id,
            'operator_name': self.operator.full_name if self.operator else None,
            'approver_id': self.approver_id,
            'approver_name': self.approver.full_name if self.approver else None,
            'status': self.status,
            'approval_date': self.approval_date.isoformat() if self.approval_date else None,
            'notes': self.notes
        })
        return data