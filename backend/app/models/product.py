"""
产品模型
"""
from app import db
from . import BaseModel
from datetime import datetime

class Product(BaseModel):
    """产品"""
    __tablename__ = 'products'
    
    # 基本信息
    product_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    product_name = db.Column(db.String(200), nullable=False)
    product_type = db.Column(db.String(50))  # 产品类型
    description = db.Column(db.Text)
    
    # 规格参数
    specifications = db.Column(db.JSON)  # 存储规格参数JSON
    weight = db.Column(db.Float)         # 重量（kg）
    dimensions = db.Column(db.String(100))  # 尺寸 L×W×H
    color = db.Column(db.String(50))
    
    # 生产参数
    standard_cycle_time = db.Column(db.Float)  # 标准周期时间（分钟）
    standard_yield = db.Column(db.Float)       # 标准良率
    target_daily_output = db.Column(db.Integer)  # 目标日产量
    
    # 成本信息
    standard_cost = db.Column(db.Numeric(10, 2))  # 标准成本
    selling_price = db.Column(db.Numeric(10, 2))  # 销售价格
    
    # 状态
    status = db.Column(db.String(20), default='ACTIVE', nullable=False)  # ACTIVE, INACTIVE, DISCONTINUED
    version = db.Column(db.String(20), default='1.0')  # 版本号
    
    # 关系
    boms = db.relationship('ProductBOM', backref='product', lazy='dynamic', cascade='all, delete-orphan')
    processes = db.relationship('ProductProcess', backref='product', lazy='dynamic', cascade='all, delete-orphan')
    tests = db.relationship('ProductTest', backref='product', lazy='dynamic', cascade='all, delete-orphan')
    production_orders = db.relationship('ProductionOrder', back_populates='product', lazy='dynamic')
    
    # 索引
    __table_args__ = (
        db.Index('idx_product_status', 'status'),
        db.Index('idx_product_type', 'product_type'),
    )
    
    def __repr__(self):
        return f'<Product {self.product_code}>'
    
    def to_dict(self, include_details=False):
        data = super().to_dict()
        data.update({
            'product_code': self.product_code,
            'product_name': self.product_name,
            'product_type': self.product_type,
            'description': self.description,
            'specifications': self.specifications,
            'weight': float(self.weight) if self.weight else None,
            'dimensions': self.dimensions,
            'color': self.color,
            'standard_cycle_time': float(self.standard_cycle_time) if self.standard_cycle_time else None,
            'standard_yield': float(self.standard_yield) if self.standard_yield else None,
            'target_daily_output': self.target_daily_output,
            'standard_cost': float(self.standard_cost) if self.standard_cost else None,
            'selling_price': float(self.selling_price) if self.selling_price else None,
            'status': self.status,
            'version': self.version
        })
        
        if include_details:
            data['bom_count'] = self.boms.count()
            data['process_count'] = self.processes.count()
            data['test_count'] = self.tests.count()
        
        return data

class ProductBOM(BaseModel):
    """产品BOM（物料清单）"""
    __tablename__ = 'product_boms'
    
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=False, index=True)
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), nullable=False, index=True)
    
    # BOM信息
    quantity = db.Column(db.Numeric(10, 4), nullable=False)  # 用量
    unit = db.Column(db.String(20), nullable=False)          # 单位
    loss_rate = db.Column(db.Numeric(5, 4), default=0)       # 损耗率
    is_critical = db.Column(db.Boolean, default=False)       # 是否关键物料
    is_alternative = db.Column(db.Boolean, default=False)    # 是否替代物料
    
    # 替代关系
    alternative_for = db.Column(db.String(36), db.ForeignKey('product_boms.id'))  # 替代哪个BOM项
    priority = db.Column(db.Integer, default=1)  # 替代优先级（1最高）
    
    # 版本控制
    bom_version = db.Column(db.String(20), default='1.0')
    effective_date = db.Column(db.Date)
    expiry_date = db.Column(db.Date)
    
    # 关系
    material = db.relationship('Material', backref='bom_items')
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('product_id', 'material_id', 'bom_version', name='uq_product_material_version'),
        db.Index('idx_bom_product', 'product_id'),
        db.Index('idx_bom_material', 'material_id'),
        db.Index('idx_bom_version', 'bom_version'),
    )
    
    def __repr__(self):
        return f'<ProductBOM {self.product.product_code} - {self.material.material_code}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'product_id': self.product_id,
            'material_id': self.material_id,
            'product_code': self.product.product_code if self.product else None,
            'material_code': self.material.material_code if self.material else None,
            'material_name': self.material.material_name if self.material else None,
            'quantity': float(self.quantity) if self.quantity else None,
            'unit': self.unit,
            'loss_rate': float(self.loss_rate) if self.loss_rate else None,
            'is_critical': self.is_critical,
            'is_alternative': self.is_alternative,
            'alternative_for': self.alternative_for,
            'priority': self.priority,
            'bom_version': self.bom_version,
            'effective_date': self.effective_date.isoformat() if self.effective_date else None,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None
        })
        return data

class ProductProcess(BaseModel):
    """产品工艺路线"""
    __tablename__ = 'product_processes'
    
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=False, index=True)
    
    # 工序信息
    process_code = db.Column(db.String(50), nullable=False)      # 工序代码
    process_name = db.Column(db.String(100), nullable=False)     # 工序名称
    sequence = db.Column(db.Integer, nullable=False)             # 工序顺序
    description = db.Column(db.Text)
    
    # 工艺参数
    standard_time = db.Column(db.Float)          # 标准工时（分钟）
    setup_time = db.Column(db.Float)             # 准备时间（分钟）
    required_skill = db.Column(db.String(50))    # 所需技能
    required_tools = db.Column(db.JSON)          # 所需工具
    
    # 质量控制
    quality_checkpoints = db.Column(db.JSON)     # 质量检查点
    acceptance_criteria = db.Column(db.Text)     # 验收标准
    
    # 设备要求
    equipment_type = db.Column(db.String(50))    # 设备类型
    equipment_id = db.Column(db.String(36), db.ForeignKey('production_lines.id'))  # 指定设备
    
    # 状态
    is_required = db.Column(db.Boolean, default=True)  # 是否必需工序
    is_parallel = db.Column(db.Boolean, default=False) # 是否并行工序
    
    # 关系
    equipment = db.relationship('ProductionLine', backref='processes')
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('product_id', 'process_code', name='uq_product_process'),
        db.UniqueConstraint('product_id', 'sequence', name='uq_product_sequence'),
        db.Index('idx_process_product', 'product_id'),
        db.Index('idx_process_sequence', 'sequence'),
    )
    
    def __repr__(self):
        return f'<ProductProcess {self.process_code}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'product_id': self.product_id,
            'product_code': self.product.product_code if self.product else None,
            'process_code': self.process_code,
            'process_name': self.process_name,
            'sequence': self.sequence,
            'description': self.description,
            'standard_time': float(self.standard_time) if self.standard_time else None,
            'setup_time': float(self.setup_time) if self.setup_time else None,
            'required_skill': self.required_skill,
            'required_tools': self.required_tools,
            'quality_checkpoints': self.quality_checkpoints,
            'acceptance_criteria': self.acceptance_criteria,
            'equipment_type': self.equipment_type,
            'equipment_id': self.equipment_id,
            'equipment_name': self.equipment.name if self.equipment else None,
            'is_required': self.is_required,
            'is_parallel': self.is_parallel
        })
        return data

class ProductTest(BaseModel):
    """产品测试标准"""
    __tablename__ = 'product_tests'
    
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=False, index=True)
    
    # 测试信息
    test_code = db.Column(db.String(50), nullable=False)      # 测试代码
    test_name = db.Column(db.String(100), nullable=False)     # 测试名称
    sequence = db.Column(db.Integer, nullable=False)          # 测试顺序
    description = db.Column(db.Text)
    
    # 测试参数
    test_method = db.Column(db.String(50))        # 测试方法
    test_standard = db.Column(db.String(100))     # 测试标准
    acceptance_criteria = db.Column(db.Text)      # 接受标准
    sampling_rate = db.Column(db.String(50))      # 抽样率（全检、AQL等）
    
    # 设备要求
    test_equipment = db.Column(db.String(100))    # 测试设备
    equipment_id = db.Column(db.String(36), db.ForeignKey('production_lines.id'))  # 指定设备
    
    # 参数范围
    parameter_name = db.Column(db.String(100))    # 参数名称
    min_value = db.Column(db.Float)               # 最小值
    max_value = db.Column(db.Float)               # 最大值
    target_value = db.Column(db.Float)            # 目标值
    unit = db.Column(db.String(20))               # 单位
    
    # 状态
    is_required = db.Column(db.Boolean, default=True)  # 是否必需测试
    is_destructive = db.Column(db.Boolean, default=False)  # 是否破坏性测试
    
    # 关系
    equipment = db.relationship('ProductionLine', backref='tests')
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('product_id', 'test_code', name='uq_product_test'),
        db.UniqueConstraint('product_id', 'sequence', name='uq_test_sequence'),
        db.Index('idx_test_product', 'product_id'),
        db.Index('idx_test_sequence', 'sequence'),
    )
    
    def __repr__(self):
        return f'<ProductTest {self.test_code}>'
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'product_id': self.product_id,
            'product_code': self.product.product_code if self.product else None,
            'test_code': self.test_code,
            'test_name': self.test_name,
            'sequence': self.sequence,
            'description': self.description,
            'test_method': self.test_method,
            'test_standard': self.test_standard,
            'acceptance_criteria': self.acceptance_criteria,
            'sampling_rate': self.sampling_rate,
            'test_equipment': self.test_equipment,
            'equipment_id': self.equipment_id,
            'equipment_name': self.equipment.name if self.equipment else None,
            'parameter_name': self.parameter_name,
            'min_value': float(self.min_value) if self.min_value else None,
            'max_value': float(self.max_value) if self.max_value else None,
            'target_value': float(self.target_value) if self.target_value else None,
            'unit': self.unit,
            'is_required': self.is_required,
            'is_destructive': self.is_destructive
        })
        return data

# 自引用关系在类定义后设置
ProductBOM.alternatives = db.relationship('ProductBOM', backref=db.backref('main_item', remote_side=[ProductBOM.id]))