"""
物料模型
"""
from app import db
from . import BaseModel
from datetime import datetime, timedelta
from decimal import Decimal

class MaterialCategory(BaseModel):
    """物料分类"""
    __tablename__ = 'material_categories'
    
    category_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    category_name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    parent_id = db.Column(db.String(36), db.ForeignKey('material_categories.id'))
    
    # 分类属性
    is_raw_material = db.Column(db.Boolean, default=True)  # 是否原材料
    is_consumable = db.Column(db.Boolean, default=False)   # 是否消耗品
    is_finished_goods = db.Column(db.Boolean, default=False)  # 是否成品
    
    # 关系

    materials = db.relationship('Material', backref='category', lazy='dynamic')
    
    # 索引
    __table_args__ = (
        db.Index('idx_category_parent', 'parent_id'),
        db.Index('idx_category_code', 'category_code'),
    )
    
    def __repr__(self):
        return f'<MaterialCategory {self.category_code}>'
    
    def to_dict(self, include_counts=False):
        data = super().to_dict()
        data.update({
            'category_code': self.category_code,
            'category_name': self.category_name,
            'description': self.description,
            'parent_id': self.parent_id,
            'parent_name': self.parent.category_name if self.parent else None,
            'is_raw_material': self.is_raw_material,
            'is_consumable': self.is_consumable,
            'is_finished_goods': self.is_finished_goods
        })
        
        if include_counts:
            data['material_count'] = self.materials.count()
            data['child_count'] = len(self.children)
        
        return data

class Material(BaseModel):
    """物料"""
    __tablename__ = 'materials'
    
    # 基本信息
    material_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    material_name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    
    # 分类
    category_id = db.Column(db.String(36), db.ForeignKey('material_categories.id'), index=True)
    
    # 规格参数
    specifications = db.Column(db.JSON)  # 存储规格参数JSON
    unit = db.Column(db.String(20), nullable=False)  # 单位
    weight = db.Column(db.Float)         # 单重（kg）
    dimensions = db.Column(db.String(100))  # 尺寸
    
    # 库存管理
    safety_stock = db.Column(db.Numeric(15, 4), default=0)  # 安全库存
    max_stock = db.Column(db.Numeric(15, 4))                # 最大库存
    min_order_quantity = db.Column(db.Numeric(15, 4))       # 最小订购量
    order_multiple = db.Column(db.Numeric(15, 4))           # 订购倍数
    
    # 保质期管理
    has_expiry_date = db.Column(db.Boolean, default=False)  # 是否有保质期
    shelf_life_days = db.Column(db.Integer)                 # 保质期天数
    expiry_warning_days = db.Column(db.Integer, default=30) # 过期前警告天数
    
    # 成本信息
    standard_cost = db.Column(db.Numeric(10, 2))  # 标准成本
    current_cost = db.Column(db.Numeric(10, 2))   # 当前成本
    last_purchase_price = db.Column(db.Numeric(10, 2))  # 上次采购价
    
    # 替代物料
    alternative_material_id = db.Column(db.String(36), db.ForeignKey('materials.id'))
    
    # 状态
    status = db.Column(db.String(20), default='ACTIVE', nullable=False)  # ACTIVE, INACTIVE, OBSOLETE
    is_critical = db.Column(db.Boolean, default=False)  # 是否关键物料
    
    # 关系
    suppliers = db.relationship('Supplier', secondary='material_suppliers', backref='materials')
    
    # 索引
    __table_args__ = (
        db.Index('idx_material_category', 'category_id'),
        db.Index('idx_material_status', 'status'),
        db.Index('idx_material_code', 'material_code'),
    )
    
    def __repr__(self):
        return f'<Material {self.material_code}>'
    
    def get_current_stock(self, warehouse_id=None):
        """获取当前库存"""
        from .inventory import StockLevel
        
        query = StockLevel.query.filter_by(material_id=self.id, is_deleted=False)
        if warehouse_id:
            query = query.filter_by(warehouse_id=warehouse_id)
        
        stock_levels = query.all()
        total_stock = sum(float(sl.quantity) for sl in stock_levels)
        
        return {
            'total': total_stock,
            'details': [sl.to_dict() for sl in stock_levels]
        }
    
    def check_stock_status(self, warehouse_id=None):
        """检查库存状态"""
        current_stock = self.get_current_stock(warehouse_id)
        total_stock = current_stock['total']
        
        status = 'NORMAL'
        message = '库存正常'
        
        if total_stock <= 0:
            status = 'OUT_OF_STOCK'
            message = '缺货'
        elif total_stock <= float(self.safety_stock) * 1.2:  # 低于安全库存的120%
            status = 'LOW_STOCK'
            message = '库存偏低'
        elif self.max_stock and total_stock >= float(self.max_stock) * 0.9:  # 达到最大库存的90%
            status = 'HIGH_STOCK'
            message = '库存偏高'
        
        return {
            'status': status,
            'message': message,
            'current_stock': total_stock,
            'safety_stock': float(self.safety_stock) if self.safety_stock else 0,
            'max_stock': float(self.max_stock) if self.max_stock else None
        }
    
    def calculate_mrp_requirement(self, required_quantity, bom_quantity=1):
        """计算MRP需求"""
        # 考虑BOM用量和损耗率
        from .product import ProductBOM
        
        bom_items = ProductBOM.query.filter_by(material_id=self.id, is_deleted=False).all()
        
        requirements = []
        for bom in bom_items:
            # 计算净需求
            net_requirement = required_quantity * float(bom.quantity) * bom_quantity
            
            # 考虑损耗率
            if bom.loss_rate:
                gross_requirement = net_requirement / (1 - float(bom.loss_rate))
            else:
                gross_requirement = net_requirement
            
            # 考虑订购倍数
            if self.order_multiple and float(self.order_multiple) > 0:
                order_qty = ((gross_requirement // float(self.order_multiple)) + 1) * float(self.order_multiple)
            else:
                order_qty = gross_requirement
            
            requirements.append({
                'product_id': bom.product_id,
                'product_code': bom.product.product_code if bom.product else None,
                'bom_quantity': float(bom.quantity),
                'loss_rate': float(bom.loss_rate) if bom.loss_rate else 0,
                'net_requirement': net_requirement,
                'gross_requirement': gross_requirement,
                'order_quantity': order_qty,
                'is_critical': bom.is_critical
            })
        
        return requirements
    
    def to_dict(self, include_stock=False, include_suppliers=False):
        data = super().to_dict()
        data.update({
            'material_code': self.material_code,
            'material_name': self.material_name,
            'description': self.description,
            'category_id': self.category_id,
            'category_name': self.category.category_name if self.category else None,
            'specifications': self.specifications,
            'unit': self.unit,
            'weight': float(self.weight) if self.weight else None,
            'dimensions': self.dimensions,
            'safety_stock': float(self.safety_stock) if self.safety_stock else None,
            'max_stock': float(self.max_stock) if self.max_stock else None,
            'min_order_quantity': float(self.min_order_quantity) if self.min_order_quantity else None,
            'order_multiple': float(self.order_multiple) if self.order_multiple else None,
            'has_expiry_date': self.has_expiry_date,
            'shelf_life_days': self.shelf_life_days,
            'expiry_warning_days': self.expiry_warning_days,
            'standard_cost': float(self.standard_cost) if self.standard_cost else None,
            'current_cost': float(self.current_cost) if self.current_cost else None,
            'last_purchase_price': float(self.last_purchase_price) if self.last_purchase_price else None,
            'alternative_material_id': self.alternative_material_id,
            'alternative_material_code': self.alternative_material.material_code if self.alternative_material else None,
            'status': self.status,
            'is_critical': self.is_critical
        })
        
        if include_stock:
            stock_info = self.get_current_stock()
            data['current_stock'] = stock_info['total']
            data['stock_status'] = self.check_stock_status()
        
        if include_suppliers:
            data['suppliers'] = [s.to_dict() for s in self.suppliers]
            data['supplier_count'] = len(self.suppliers)
        
        return data

# 物料-供应商关联表
class MaterialSupplier(BaseModel):
    """物料供应商关联"""
    __tablename__ = 'material_suppliers'
    
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), primary_key=True)
    supplier_id = db.Column(db.String(36), db.ForeignKey('suppliers.id'), primary_key=True)
    
    # 供应商特定信息
    supplier_material_code = db.Column(db.String(50))  # 供应商物料代码
    lead_time_days = db.Column(db.Integer)             # 交期（天）
    min_order_quantity = db.Column(db.Numeric(15, 4))  # 最小订购量
    price = db.Column(db.Numeric(10, 2))               # 价格
    currency = db.Column(db.String(3), default='CNY')  # 货币
    is_preferred = db.Column(db.Boolean, default=False)  # 是否首选供应商
    priority = db.Column(db.Integer, default=1)        # 优先级（1最高）
    
    # 质量信息
    historical_quality_rate = db.Column(db.Numeric(5, 4))  # 历史合格率
    historical_delivery_rate = db.Column(db.Numeric(5, 4))  # 历史交付准时率
    
    # 关系
    material = db.relationship('Material', backref=db.backref('material_supplier_assoc', lazy='dynamic'))
    supplier = db.relationship('Supplier', backref=db.backref('supplier_material_assoc', lazy='dynamic'))
    
    # 索引
    __table_args__ = (
        db.Index('idx_material_supplier', 'material_id', 'supplier_id'),
        db.Index('idx_supplier_material', 'supplier_id', 'material_id'),
    )
    
    def __repr__(self):
        return f'<MaterialSupplier {self.material.material_code} - {self.supplier.supplier_code}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'material_id': self.material_id,
            'supplier_id': self.supplier_id,
            'material_code': self.material.material_code if self.material else None,
            'material_name': self.material.material_name if self.material else None,
            'supplier_code': self.supplier.supplier_code if self.supplier else None,
            'supplier_name': self.supplier.supplier_name if self.supplier else None,
            'supplier_material_code': self.supplier_material_code,
            'lead_time_days': self.lead_time_days,
            'min_order_quantity': float(self.min_order_quantity) if self.min_order_quantity else None,
            'price': float(self.price) if self.price else None,
            'currency': self.currency,
            'is_preferred': self.is_preferred,
            'priority': self.priority,
            'historical_quality_rate': float(self.historical_quality_rate) if self.historical_quality_rate else None,
            'historical_delivery_rate': float(self.historical_delivery_rate) if self.historical_delivery_rate else None
        })
        return data

# 自引用关系在类定义后设置
Material.alternative_material = db.relationship('Material', remote_side=[Material.id], backref='alternatives')
MaterialCategory.parent = db.relationship('MaterialCategory', remote_side=[MaterialCategory.id], backref='children')