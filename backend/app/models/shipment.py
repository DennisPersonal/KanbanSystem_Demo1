"""
出货管理模型
"""
from app import db
from . import BaseModel
from datetime import datetime
from sqlalchemy import Enum

class Shipment(BaseModel):
    """出货单"""
    __tablename__ = 'shipments'
    
    # 基本信息
    shipment_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    customer_order_number = db.Column(db.String(50), nullable=True, index=True)
    customer_id = db.Column(db.String(36), db.ForeignKey('customers.id'), nullable=True)
    customer_name = db.Column(db.String(100), nullable=False)
    customer_address = db.Column(db.Text, nullable=False)
    customer_contact = db.Column(db.String(50), nullable=True)
    customer_phone = db.Column(db.String(20), nullable=True)
    
    # 出货信息
    shipment_type = db.Column(
        Enum('STANDARD', 'EXPRESS', 'URGENT', 'INTERNATIONAL', name='shipment_type'),
        default='STANDARD',
        nullable=False
    )
    planned_ship_date = db.Column(db.DateTime, nullable=False)
    actual_ship_date = db.Column(db.DateTime, nullable=True)
    planned_delivery_date = db.Column(db.DateTime, nullable=False)
    actual_delivery_date = db.Column(db.DateTime, nullable=True)
    
    # 物流信息
    logistics_provider = db.Column(db.String(50), nullable=True)
    tracking_number = db.Column(db.String(100), nullable=True)
    vehicle_number = db.Column(db.String(20), nullable=True)
    driver_name = db.Column(db.String(50), nullable=True)
    driver_phone = db.Column(db.String(20), nullable=True)
    
    # 包装信息
    package_count = db.Column(db.Integer, default=1, nullable=False)
    total_weight = db.Column(db.Float, nullable=True)  # 公斤
    total_volume = db.Column(db.Float, nullable=True)  # 立方米
    packaging_type = db.Column(db.String(50), nullable=True)
    
    # 费用信息
    freight_charges = db.Column(db.Float, default=0.0)
    insurance_charges = db.Column(db.Float, default=0.0)
    other_charges = db.Column(db.Float, default=0.0)
    total_charges = db.Column(db.Float, default=0.0)
    payment_status = db.Column(
        Enum('UNPAID', 'PARTIAL', 'PAID', name='payment_status'),
        default='UNPAID',
        nullable=False
    )
    
    # 状态
    status = db.Column(
        Enum('PLANNED', 'PICKING', 'PACKING', 'LOADING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED', name='shipment_status'),
        default='PLANNED',
        nullable=False
    )
    
    # 备注
    notes = db.Column(db.Text, nullable=True)
    special_instructions = db.Column(db.Text, nullable=True)
    
    # 关联关系
    customer = db.relationship('Customer', backref='shipments', lazy=True)
    items = db.relationship('ShipmentItem', backref='shipment', lazy=True, cascade='all, delete-orphan')
    logistics = db.relationship('LogisticsInfo', backref='shipment', lazy=True, cascade='all, delete-orphan')
    
    def calculate_totals(self):
        """计算总计"""
        self.total_charges = self.freight_charges + self.insurance_charges + self.other_charges
        
        # 计算重量和体积
        total_weight = 0
        total_volume = 0
        for item in self.items:
            if item.weight:
                total_weight += item.weight * item.quantity
            if item.volume:
                total_volume += item.volume * item.quantity
        
        self.total_weight = total_weight if total_weight > 0 else None
        self.total_volume = total_volume if total_volume > 0 else None
    
    def to_dict(self, include_details=False):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'shipment_number': self.shipment_number,
            'customer_order_number': self.customer_order_number,
            'customer_id': self.customer_id,
            'customer_name': self.customer_name,
            'customer_address': self.customer_address,
            'customer_contact': self.customer_contact,
            'customer_phone': self.customer_phone,
            'shipment_type': self.shipment_type,
            'planned_ship_date': self.planned_ship_date.isoformat() if self.planned_ship_date else None,
            'actual_ship_date': self.actual_ship_date.isoformat() if self.actual_ship_date else None,
            'planned_delivery_date': self.planned_delivery_date.isoformat() if self.planned_delivery_date else None,
            'actual_delivery_date': self.actual_delivery_date.isoformat() if self.actual_delivery_date else None,
            'logistics_provider': self.logistics_provider,
            'tracking_number': self.tracking_number,
            'vehicle_number': self.vehicle_number,
            'driver_name': self.driver_name,
            'driver_phone': self.driver_phone,
            'package_count': self.package_count,
            'total_weight': self.total_weight,
            'total_volume': self.total_volume,
            'packaging_type': self.packaging_type,
            'freight_charges': self.freight_charges,
            'insurance_charges': self.insurance_charges,
            'other_charges': self.other_charges,
            'total_charges': self.total_charges,
            'payment_status': self.payment_status,
            'status': self.status,
            'notes': self.notes,
            'special_instructions': self.special_instructions
        })
        
        if include_details:
            data['items'] = [item.to_dict() for item in self.items]
            data['logistics'] = [log.to_dict() for log in self.logistics] if self.logistics else []
            data['customer'] = self.customer.to_dict() if self.customer else None
        
        return data

class ShipmentItem(BaseModel):
    """出货单明细"""
    __tablename__ = 'shipment_items'
    
    # 基本信息
    shipment_id = db.Column(db.String(36), db.ForeignKey('shipments.id'), nullable=False)
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=False)
    batch_number = db.Column(db.String(50), nullable=True)
    
    # 数量信息
    planned_quantity = db.Column(db.Integer, nullable=False)
    actual_quantity = db.Column(db.Integer, nullable=False)
    unit = db.Column(db.String(20), nullable=False, default='个')
    
    # 包装信息
    package_number = db.Column(db.String(50), nullable=True)
    weight = db.Column(db.Float, nullable=True)  # 单个重量，公斤
    volume = db.Column(db.Float, nullable=True)  # 单个体积，立方米
    dimensions = db.Column(db.String(50), nullable=True)  # 尺寸，格式：长x宽x高
    
    # 价格信息
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    
    # 状态
    status = db.Column(
        Enum('PLANNED', 'PICKED', 'PACKED', 'LOADED', 'SHIPPED', name='item_status'),
        default='PLANNED',
        nullable=False
    )
    
    # 备注
    notes = db.Column(db.Text, nullable=True)
    
    # 关联关系
    product = db.relationship('Product', backref='shipment_items', lazy=True)
    
    def calculate_total(self):
        """计算总价"""
        self.total_price = self.unit_price * self.actual_quantity
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'shipment_id': self.shipment_id,
            'product_id': self.product_id,
            'batch_number': self.batch_number,
            'planned_quantity': self.planned_quantity,
            'actual_quantity': self.actual_quantity,
            'unit': self.unit,
            'package_number': self.package_number,
            'weight': self.weight,
            'volume': self.volume,
            'dimensions': self.dimensions,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
            'status': self.status,
            'notes': self.notes
        })
        return data

class ShipmentPlan(BaseModel):
    """出货计划"""
    __tablename__ = 'shipment_plans'
    
    # 基本信息
    plan_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    plan_name = db.Column(db.String(100), nullable=False)
    plan_type = db.Column(
        Enum('DAILY', 'WEEKLY', 'MONTHLY', 'SPECIAL', name='plan_type'),
        default='DAILY',
        nullable=False
    )
    
    # 时间信息
    plan_date = db.Column(db.Date, nullable=False)
    start_time = db.Column(db.Time, nullable=True)
    end_time = db.Column(db.Time, nullable=True)
    
    # 资源信息
    warehouse_id = db.Column(db.String(36), db.ForeignKey('warehouses.id'), nullable=False)
    loading_dock = db.Column(db.String(50), nullable=True)
    assigned_staff = db.Column(db.JSON, nullable=True)  # 分配的人员
    
    # 车辆信息
    vehicle_count = db.Column(db.Integer, default=1, nullable=False)
    vehicle_types = db.Column(db.JSON, nullable=True)  # 车辆类型要求
    driver_requirements = db.Column(db.JSON, nullable=True)  # 司机要求
    
    # 状态
    status = db.Column(
        Enum('DRAFT', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', name='plan_status'),
        default='DRAFT',
        nullable=False
    )
    
    # 关联关系
    warehouse = db.relationship('Warehouse', backref='shipment_plans', lazy=True)
    shipments = db.relationship('Shipment', secondary='plan_shipment_association', backref='plans', lazy=True)
    
    def to_dict(self, include_details=False):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'plan_number': self.plan_number,
            'plan_name': self.plan_name,
            'plan_type': self.plan_type,
            'plan_date': self.plan_date.isoformat() if self.plan_date else None,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'warehouse_id': self.warehouse_id,
            'loading_dock': self.loading_dock,
            'assigned_staff': self.assigned_staff,
            'vehicle_count': self.vehicle_count,
            'vehicle_types': self.vehicle_types,
            'driver_requirements': self.driver_requirements,
            'status': self.status
        })
        
        if include_details:
            data['warehouse'] = self.warehouse.to_dict() if self.warehouse else None
            data['shipments'] = [shipment.to_dict() for shipment in self.shipments]
        
        return data

class LogisticsInfo(BaseModel):
    """物流跟踪信息"""
    __tablename__ = 'logistics_infos'
    
    # 基本信息
    shipment_id = db.Column(db.String(36), db.ForeignKey('shipments.id'), nullable=False)
    tracking_number = db.Column(db.String(100), nullable=False, index=True)
    
    # 位置信息
    current_location = db.Column(db.String(200), nullable=True)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    
    # 状态信息
    status = db.Column(
        Enum('PICKED_UP', 'IN_TRANSIT', 'AT_HUB', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELAYED', 'EXCEPTION', name='logistics_status'),
        default='PICKED_UP',
        nullable=False
    )
    status_description = db.Column(db.Text, nullable=True)
    
    # 时间信息
    status_time = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    estimated_delivery = db.Column(db.DateTime, nullable=True)
    
    # 联系人信息
    contact_person = db.Column(db.String(50), nullable=True)
    contact_phone = db.Column(db.String(20), nullable=True)
    signature_url = db.Column(db.String(500), nullable=True)  # 签收签名图片
    
    # 备注
    notes = db.Column(db.Text, nullable=True)
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'shipment_id': self.shipment_id,
            'tracking_number': self.tracking_number,
            'current_location': self.current_location,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'status': self.status,
            'status_description': self.status_description,
            'status_time': self.status_time.isoformat() if self.status_time else None,
            'estimated_delivery': self.estimated_delivery.isoformat() if self.estimated_delivery else None,
            'contact_person': self.contact_person,
            'contact_phone': self.contact_phone,
            'signature_url': self.signature_url,
            'notes': self.notes
        })
        return data

class Customer(BaseModel):
    """客户信息"""
    __tablename__ = 'customers'
    
    # 基本信息
    customer_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    customer_name = db.Column(db.String(100), nullable=False)
    customer_type = db.Column(
        Enum('DOMESTIC', 'INTERNATIONAL', 'DISTRIBUTOR', 'RETAILER', 'OEM', name='customer_type'),
        default='DOMESTIC',
        nullable=False
    )
    
    # 联系信息
    contact_person = db.Column(db.String(50), nullable=False)
    contact_phone = db.Column(db.String(20), nullable=False)
    contact_email = db.Column(db.String(100), nullable=True)
    
    # 地址信息
    billing_address = db.Column(db.Text, nullable=False)
    shipping_address = db.Column(db.Text, nullable=True)
    city = db.Column(db.String(50), nullable=True)
    province = db.Column(db.String(50), nullable=True)
    country = db.Column(db.String(50), nullable=True, default='中国')
    postal_code = db.Column(db.String(20), nullable=True)
    
    # 财务信息
    credit_limit = db.Column(db.Float, default=0.0)
    payment_terms = db.Column(db.String(50), nullable=True)  # 付款条件
    tax_number = db.Column(db.String(50), nullable=True)  # 税号
    
    # 评级信息
    customer_rating = db.Column(
        Enum('A', 'B', 'C', 'D', name='customer_rating'),
        default='B',
        nullable=False
    )
    satisfaction_score = db.Column(db.Float, default=0.0)
    order_frequency = db.Column(db.Integer, default=0)  # 月均订单次数
    
    # 状态
    status = db.Column(
        Enum('ACTIVE', 'INACTIVE', 'BLACKLISTED', name='customer_status'),
        default='ACTIVE',
        nullable=False
    )
    
    # 备注
    notes = db.Column(db.Text, nullable=True)
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'customer_code': self.customer_code,
            'customer_name': self.customer_name,
            'customer_type': self.customer_type,
            'contact_person': self.contact_person,
            'contact_phone': self.contact_phone,
            'contact_email': self.contact_email,
            'billing_address': self.billing_address,
            'shipping_address': self.shipping_address,
            'city': self.city,
            'province': self.province,
            'country': self.country,
            'postal_code': self.postal_code,
            'credit_limit': self.credit_limit,
            'payment_terms': self.payment_terms,
            'tax_number': self.tax_number,
            'customer_rating': self.customer_rating,
            'satisfaction_score': self.satisfaction_score,
            'order_frequency': self.order_frequency,
            'status': self.status,
            'notes': self.notes
        })
        return data

# 关联表
plan_shipment_association = db.Table('plan_shipment_association',
    db.Column('plan_id', db.String(36), db.ForeignKey('shipment_plans.id'), primary_key=True),
    db.Column('shipment_id', db.String(36), db.ForeignKey('shipments.id'), primary_key=True),
    db.Column('assigned_at', db.DateTime, default=datetime.utcnow)
)