"""
生产模型
"""
from app import db
from . import BaseModel
from datetime import datetime, date, timedelta
from decimal import Decimal

class ProductionLine(BaseModel):
    """生产线"""
    __tablename__ = 'production_lines'
    
    # 基本信息
    line_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    line_name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    
    # 分类
    line_type = db.Column(db.String(50))  # 生产线类型：组装线、测试线、包装线等
    category = db.Column(db.String(50))   # 分类：主生产线、备用线
    
    # 位置信息
    location = db.Column(db.String(200))
    workshop = db.Column(db.String(100))  # 车间
    
    # 产能信息
    standard_capacity = db.Column(db.Integer)      # 标准产能（件/小时）
    max_capacity = db.Column(db.Integer)           # 最大产能
    efficiency_target = db.Column(db.Numeric(5, 4), default=0.85)  # 效率目标
    
    # 设备信息
    equipment_list = db.Column(db.JSON)            # 设备列表
    supported_products = db.Column(db.JSON)        # 支持的产品类型
    
    # 状态
    status = db.Column(db.String(20), default='ACTIVE', nullable=False)  # ACTIVE, INACTIVE, MAINTENANCE
    current_status = db.Column(db.String(20), default='IDLE')  # IDLE, RUNNING, SETUP, BREAKDOWN
    
    # 管理信息
    supervisor_id = db.Column(db.String(36), db.ForeignKey('users.id'))  # 线长
    team_size = db.Column(db.Integer, default=1)  # 团队人数
    
    # 绩效指标
    oee = db.Column(db.Numeric(5, 4))             # 整体设备效率
    availability = db.Column(db.Numeric(5, 4))    # 可用率
    performance = db.Column(db.Numeric(5, 4))     # 性能效率
    quality_rate = db.Column(db.Numeric(5, 4))    # 质量率
    
    # 关系
    supervisor = db.relationship('User', foreign_keys=[supervisor_id], backref='supervised_lines')
    work_orders = db.relationship('WorkOrder', backref='production_line', lazy='dynamic')
    
    # 索引
    __table_args__ = (
        db.Index('idx_line_code', 'line_code'),
        db.Index('idx_line_type', 'line_type'),
        db.Index('idx_line_status', 'status', 'current_status'),
        db.Index('idx_line_workshop', 'workshop'),
    )
    
    def __repr__(self):
        return f'<ProductionLine {self.line_code}>'
    
    def calculate_oee(self, start_date=None, end_date=None):
        """计算OEE"""
        from .quality import QualityInspection
        
        if not start_date:
            start_date = date.today() - timedelta(days=30)
        if not end_date:
            end_date = date.today()
        
        # 获取该产线的工单
        work_orders = self.work_orders.filter(
            WorkOrder.start_time >= start_date,
            WorkOrder.end_time <= end_date,
            WorkOrder.is_deleted == False
        ).all()
        
        if not work_orders:
            return {
                'oee': 0,
                'availability': 0,
                'performance': 0,
                'quality_rate': 0
            }
        
        # 计算总时间
        total_time = (end_date - start_date).days * 24 * 60  # 分钟
        
        # 计算运行时间
        running_time = sum(
            (wo.end_time - wo.start_time).total_seconds() / 60 
            for wo in work_orders if wo.start_time and wo.end_time
        )
        
        # 计算计划生产时间（假设每天8小时）
        planned_time = len(work_orders) * 8 * 60
        
        # 计算可用率
        availability = running_time / planned_time if planned_time > 0 else 0
        
        # 计算性能效率
        total_output = sum(wo.actual_quantity for wo in work_orders if wo.actual_quantity)
        ideal_output = sum(wo.planned_quantity * self.standard_capacity / 60 for wo in work_orders)
        performance = total_output / ideal_output if ideal_output > 0 else 0
        
        # 计算质量率
        quality_checks = QualityInspection.query.filter(
            QualityInspection.work_order_id.in_([wo.id for wo in work_orders]),
            QualityInspection.is_deleted == False
        ).all()
        
        if quality_checks:
            total_checked = sum(qc.checked_quantity for qc in quality_checks if qc.checked_quantity)
            passed_quantity = sum(qc.passed_quantity for qc in quality_checks if qc.passed_quantity)
            quality_rate = passed_quantity / total_checked if total_checked > 0 else 0
        else:
            quality_rate = 1  # 假设全部合格
        
        # 计算OEE
        oee = availability * performance * quality_rate
        
        # 更新数据库
        self.oee = oee
        self.availability = availability
        self.performance = performance
        self.quality_rate = quality_rate
        
        return {
            'oee': round(oee, 4),
            'availability': round(availability, 4),
            'performance': round(performance, 4),
            'quality_rate': round(quality_rate, 4)
        }
    
    def to_dict(self, include_stats=False):
        data = super().to_dict()
        data.update({
            'line_code': self.line_code,
            'line_name': self.line_name,
            'description': self.description,
            'line_type': self.line_type,
            'category': self.category,
            'location': self.location,
            'workshop': self.workshop,
            'standard_capacity': self.standard_capacity,
            'max_capacity': self.max_capacity,
            'efficiency_target': float(self.efficiency_target) if self.efficiency_target else None,
            'equipment_list': self.equipment_list,
            'supported_products': self.supported_products,
            'status': self.status,
            'current_status': self.current_status,
            'supervisor_id': self.supervisor_id,
            'supervisor_name': self.supervisor.full_name if self.supervisor else None,
            'team_size': self.team_size,
            'oee': float(self.oee) if self.oee else None,
            'availability': float(self.availability) if self.availability else None,
            'performance': float(self.performance) if self.performance else None,
            'quality_rate': float(self.quality_rate) if self.quality_rate else None
        })
        
        if include_stats:
            stats = self.calculate_oee()
            data.update(stats)
        
        return data

class ProductionOrder(BaseModel):
    """生产订单"""
    __tablename__ = 'production_orders'
    
    # 订单信息
    order_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    customer_order_number = db.Column(db.String(50), index=True)  # 客户订单号
    
    # 产品信息
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=False, index=True)
    product_version = db.Column(db.String(20))  # 产品版本
    
    # 数量信息
    planned_quantity = db.Column(db.Integer, nullable=False)  # 计划数量
    completed_quantity = db.Column(db.Integer, default=0)     # 完成数量
    scrapped_quantity = db.Column(db.Integer, default=0)      # 报废数量
    
    # 时间计划
    planned_start_date = db.Column(db.Date, nullable=False, index=True)
    planned_end_date = db.Column(db.Date, nullable=False, index=True)
    actual_start_date = db.Column(db.Date, index=True)
    actual_end_date = db.Column(db.Date, index=True)
    
    # 优先级
    priority = db.Column(db.Integer, default=5, nullable=False)  # 1-10，1最高
    is_urgent = db.Column(db.Boolean, default=False)  # 是否紧急订单
    
    # 状态
    status = db.Column(db.String(20), default='PLANNED', nullable=False, index=True)  # PLANNED, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
    progress = db.Column(db.Numeric(5, 4), default=0)  # 进度百分比
    
    # 物料状态
    material_status = db.Column(db.String(20), default='PENDING')  # PENDING, RESERVED, ISSUED, SHORTAGE
    material_ready = db.Column(db.Boolean, default=False)  # 物料是否齐备
    
    # 成本信息
    estimated_cost = db.Column(db.Numeric(15, 2))  # 预估成本
    actual_cost = db.Column(db.Numeric(15, 2))     # 实际成本
    
    # 质量信息
    quality_target = db.Column(db.Numeric(5, 4), default=0.95)  # 质量目标
    actual_quality_rate = db.Column(db.Numeric(5, 4))           # 实际合格率
    
    # 备注
    notes = db.Column(db.Text)
    
    # 关系
    product = db.relationship('Product', back_populates='production_orders')
    work_orders = db.relationship('WorkOrder', backref='production_order', lazy='dynamic', cascade='all, delete-orphan')
    
    # 索引
    __table_args__ = (
        db.Index('idx_order_status', 'status'),
        db.Index('idx_order_dates', 'planned_start_date', 'planned_end_date'),
        db.Index('idx_order_priority', 'priority'),
        db.Index('idx_order_customer', 'customer_order_number'),
    )
    
    def __repr__(self):
        return f'<ProductionOrder {self.order_number}>'
    
    def generate_order_number(self):
        """生成订单编号"""
        if not self.order_number:
            date_str = datetime.utcnow().strftime('%Y%m%d')
            # 在实际应用中，这里应该查询数据库获取序列号
            sequence = 1  # 临时值
            self.order_number = f"PO{date_str}{sequence:06d}"
    
    def calculate_progress(self):
        """计算生产进度"""
        if self.planned_quantity > 0:
            self.progress = self.completed_quantity / self.planned_quantity
        else:
            self.progress = 0
        
        # 更新状态
        if self.progress >= 1:
            self.status = 'COMPLETED'
        elif self.actual_start_date:
            self.status = 'IN_PROGRESS'
        elif self.work_orders.filter_by(is_deleted=False).first():
            self.status = 'SCHEDULED'
        
        return self.progress
    
    def check_material_availability(self):
        """检查物料可用性"""
        from .product import ProductBOM
        from .inventory import StockLevel
        
        bom_items = ProductBOM.query.filter_by(
            product_id=self.product_id,
            is_deleted=False
        ).all()
        
        shortages = []
        for bom in bom_items:
            # 计算需求数量
            required_qty = self.planned_quantity * float(bom.quantity)
            
            # 考虑损耗率
            if bom.loss_rate:
                required_qty = required_qty / (1 - float(bom.loss_rate))
            
            # 检查库存
            stock_levels = StockLevel.query.filter_by(
                material_id=bom.material_id,
                is_deleted=False,
                quality_status='GOOD'
            ).all()
            
            available_qty = sum(float(sl.available_quantity) for sl in stock_levels)
            
            if available_qty < required_qty:
                shortages.append({
                    'material_id': bom.material_id,
                    'material_code': bom.material.material_code,
                    'material_name': bom.material.material_name,
                    'required_quantity': required_qty,
                    'available_quantity': available_qty,
                    'shortage': required_qty - available_qty,
                    'is_critical': bom.is_critical
                })
        
        if shortages:
            self.material_status = 'SHORTAGE'
            self.material_ready = False
        else:
            self.material_status = 'AVAILABLE'
            self.material_ready = True
        
        return {
            'material_ready': self.material_ready,
            'material_status': self.material_status,
            'shortages': shortages
        }
    
    def to_dict(self, include_details=False):
        data = super().to_dict()
        data.update({
            'order_number': self.order_number,
            'customer_order_number': self.customer_order_number,
            'product_id': self.product_id,
            'product_code': self.product.product_code if self.product else None,
            'product_name': self.product.product_name if self.product else None,
            'product_version': self.product_version,
            'planned_quantity': self.planned_quantity,
            'completed_quantity': self.completed_quantity,
            'scrapped_quantity': self.scrapped_quantity,
            'planned_start_date': self.planned_start_date.isoformat() if self.planned_start_date else None,
            'planned_end_date': self.planned_end_date.isoformat() if self.planned_end_date else None,
            'actual_start_date': self.actual_start_date.isoformat() if self.actual_start_date else None,
            'actual_end_date': self.actual_end_date.isoformat() if self.actual_end_date else None,
            'priority': self.priority,
            'is_urgent': self.is_urgent,
            'status': self.status,
            'progress': float(self.progress) if self.progress else None,
            'material_status': self.material_status,
            'material_ready': self.material_ready,
            'estimated_cost': float(self.estimated_cost) if self.estimated_cost else None,
            'actual_cost': float(self.actual_cost) if self.actual_cost else None,
            'quality_target': float(self.quality_target) if self.quality_target else None,
            'actual_quality_rate': float(self.actual_quality_rate) if self.actual_quality_rate else None,
            'notes': self.notes
        })
        
        if include_details:
            # 计算物料可用性
            material_check = self.check_material_availability()
            data.update(material_check)
            
            # 统计工单
            work_orders = self.work_orders.filter_by(is_deleted=False).all()
            data['work_order_count'] = len(work_orders)
            data['completed_work_orders'] = len([wo for wo in work_orders if wo.status == 'COMPLETED'])
        
        return data

class WorkOrder(BaseModel):
    """工单"""
    __tablename__ = 'work_orders'
    
    production_order_id = db.Column(db.String(36), db.ForeignKey('production_orders.id'), nullable=False, index=True)
    production_line_id = db.Column(db.String(36), db.ForeignKey('production_lines.id'), nullable=False, index=True)
    
    # 工单信息
    work_order_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    sequence = db.Column(db.Integer, nullable=False)  # 生产顺序
    
    # 数量信息
    planned_quantity = db.Column(db.Integer, nullable=False)  # 计划数量
    actual_quantity = db.Column(db.Integer, default=0)        # 实际数量
    good_quantity = db.Column(db.Integer, default=0)          # 良品数量
    scrap_quantity = db.Column(db.Integer, default=0)         # 报废数量
    
    # 时间信息
    planned_start_time = db.Column(db.DateTime, nullable=False, index=True)
    planned_end_time = db.Column(db.DateTime, nullable=False, index=True)
    actual_start_time = db.Column(db.DateTime, index=True)
    actual_end_time = db.Column(db.DateTime, index=True)
    
    # 工时信息
    planned_hours = db.Column(db.Float)      # 计划工时
    actual_hours = db.Column(db.Float)       # 实际工时
    setup_time = db.Column(db.Float)         # 准备时间
    downtime = db.Column(db.Float)           # 停机时间
    
    # 状态
    status = db.Column(db.String(20), default='PLANNED', nullable=False, index=True)  # PLANNED, READY, IN_PROGRESS, PAUSED, COMPLETED, CANCELLED
    progress = db.Column(db.Numeric(5, 4), default=0)  # 进度百分比
    
    # 操作员
    operator_id = db.Column(db.String(36), db.ForeignKey('users.id'), index=True)
    supervisor_id = db.Column(db.String(36), db.ForeignKey('users.id'), index=True)
    
    # 质量信息
    quality_status = db.Column(db.String(20), default='PENDING')  # PENDING, PASSED, FAILED, HOLD
    first_pass_yield = db.Column(db.Numeric(5, 4))                # 一次合格率
    
    # 备注
    notes = db.Column(db.Text)
    
    # 关系
    operator = db.relationship('User', foreign_keys=[operator_id], backref='assigned_work_orders')
    supervisor = db.relationship('User', foreign_keys=[supervisor_id], backref='supervised_work_orders')
    work_order_steps = db.relationship('WorkOrderStep', backref='work_order', lazy='dynamic', cascade='all, delete-orphan')
    
    # 索引
    __table_args__ = (
        db.Index('idx_workorder_status', 'status'),
        db.Index('idx_workorder_times', 'planned_start_time', 'planned_end_time'),
        db.Index('idx_workorder_line', 'production_line_id'),
        db.Index('idx_workorder_operator', 'operator_id'),
    )
    
    def __repr__(self):
        return f'<WorkOrder {self.work_order_number}>'
    
    def generate_work_order_number(self):
        """生成工单编号"""
        if not self.work_order_number:
            date_str = datetime.utcnow().strftime('%Y%m%d')
            # 在实际应用中，这里应该查询数据库获取序列号
            sequence = 1  # 临时值
            self.work_order_number = f"WO{date_str}{sequence:06d}"
    
    def calculate_progress(self):
        """计算工单进度"""
        if self.planned_quantity > 0:
            self.progress = self.actual_quantity / self.planned_quantity
        else:
            self.progress = 0
        
        # 更新状态
        if self.progress >= 1:
            self.status = 'COMPLETED'
        elif self.actual_start_time:
            self.status = 'IN_PROGRESS'
        
        return self.progress
    
    def calculate_efficiency(self):
        """计算效率"""
        if self.actual_hours and self.planned_hours:
            efficiency = self.planned_hours / self.actual_hours
        else:
            efficiency = 0
        
        # 计算一次合格率
        if self.actual_quantity > 0:
            self.first_pass_yield = self.good_quantity / self.actual_quantity
        
        return {
            'efficiency': efficiency,
            'first_pass_yield': float(self.first_pass_yield) if self.first_pass_yield else None,
            'scrap_rate': self.scrap_quantity / self.actual_quantity if self.actual_quantity > 0 else 0
        }
    
    def to_dict(self, include_steps=False):
        data = super().to_dict()
        data.update({
            'production_order_id': self.production_order_id,
            'production_order_number': self.production_order.order_number if self.production_order else None,
            'production_line_id': self.production_line_id,
            'production_line_code': self.production_line.line_code if self.production_line else None,
            'work_order_number': self.work_order_number,
            'sequence': self.sequence,
            'planned_quantity': self.planned_quantity,
            'actual_quantity': self.actual_quantity,
            'good_quantity': self.good_quantity,
            'scrap_quantity': self.scrap_quantity,
            'planned_start_time': self.planned_start_time.isoformat() if self.planned_start_time else None,
            'planned_end_time': self.planned_end_time.isoformat() if self.planned_end_time else None,
            'actual_start_time': self.actual_start_time.isoformat() if self.actual_start_time else None,
            'actual_end_time': self.actual_end_time.isoformat() if self.actual_end_time else None,
            'planned_hours': float(self.planned_hours) if self.planned_hours else None,
            'actual_hours': float(self.actual_hours) if self.actual_hours else None,
            'setup_time': float(self.setup_time) if self.setup_time else None,
            'downtime': float(self.downtime) if self.downtime else None,
            'status': self.status,
            'progress': float(self.progress) if self.progress else None,
            'operator_id': self.operator_id,
            'operator_name': self.operator.full_name if self.operator else None,
            'supervisor_id': self.supervisor_id,
            'supervisor_name': self.supervisor.full_name if self.supervisor else None,
            'quality_status': self.quality_status,
            'first_pass_yield': float(self.first_pass_yield) if self.first_pass_yield else None,
            'notes': self.notes
        })
        
        if include_steps:
            steps = self.work_order_steps.filter_by(is_deleted=False).all()
            data['steps'] = [step.to_dict() for step in steps]
            data['step_count'] = len(steps)
            data['completed_steps'] = len([step for step in steps if step.status == 'COMPLETED'])
        
        return data

class WorkOrderStep(BaseModel):
    """工单工序"""
    __tablename__ = 'work_order_steps'
    
    work_order_id = db.Column(db.String(36), db.ForeignKey('work_orders.id'), nullable=False, index=True)
    process_id = db.Column(db.String(36), db.ForeignKey('product_processes.id'), nullable=False, index=True)
    
    # 工序信息
    step_number = db.Column(db.Integer, nullable=False)  # 工序序号
    step_name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    
    # 标准参数
    standard_time = db.Column(db.Float)      # 标准工时（分钟）
    setup_time = db.Column(db.Float)         # 准备时间
    required_tools = db.Column(db.JSON)      # 所需工具
    
    # 实际执行
    actual_start_time = db.Column(db.DateTime, index=True)
    actual_end_time = db.Column(db.DateTime, index=True)
    actual_time = db.Column(db.Float)        # 实际工时
    
    # 操作员
    operator_id = db.Column(db.String(36), db.ForeignKey('users.id'), index=True)
    
    # 状态
    status = db.Column(db.String(20), default='PENDING', nullable=False)  # PENDING, IN_PROGRESS, COMPLETED, SKIPPED, FAILED
    
    # 质量检查
    quality_check_result = db.Column(db.String(20))  # PASS, FAIL, HOLD
    quality_check_notes = db.Column(db.Text)
    quality_checker_id = db.Column(db.String(36), db.ForeignKey('users.id'))
    quality_check_time = db.Column(db.DateTime)
    
    # 产量
    input_quantity = db.Column(db.Integer)   # 投入数量
    output_quantity = db.Column(db.Integer)  # 产出数量
    scrap_quantity = db.Column(db.Integer, default=0)  # 报废数量
    
    # 备注
    notes = db.Column(db.Text)
    
    # 关系
    process = db.relationship('ProductProcess', backref='work_order_steps')
    operator = db.relationship('User', foreign_keys=[operator_id], backref='work_order_step_operations')
    quality_checker = db.relationship('User', foreign_keys=[quality_checker_id], backref='quality_checked_steps')
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('work_order_id', 'step_number', name='uq_workorder_step'),
        db.Index('idx_step_workorder', 'work_order_id'),
        db.Index('idx_step_status', 'status'),
        db.Index('idx_step_operator', 'operator_id'),
    )
    
    def __repr__(self):
        return f'<WorkOrderStep {self.step_name}>'
    
    def start_step(self, operator_id):
        """开始工序"""
        self.actual_start_time = datetime.utcnow()
        self.operator_id = operator_id
        self.status = 'IN_PROGRESS'
    
    def complete_step(self, output_quantity, scrap_quantity=0, quality_result='PASS'):
        """完成工序"""
        self.actual_end_time = datetime.utcnow()
        
        # 计算实际工时
        if self.actual_start_time and self.actual_end_time:
            self.actual_time = (self.actual_end_time - self.actual_start_time).total_seconds() / 60
        
        self.output_quantity = output_quantity
        self.scrap_quantity = scrap_quantity
        self.quality_check_result = quality_result
        self.status = 'COMPLETED'
    
    def calculate_efficiency(self):
        """计算工序效率"""
        if self.standard_time and self.actual_time:
            efficiency = self.standard_time / self.actual_time
        else:
            efficiency = 0
        
        # 计算合格率
        if self.input_quantity and self.output_quantity:
            yield_rate = self.output_quantity / self.input_quantity
            scrap_rate = self.scrap_quantity / self.input_quantity if self.input_quantity > 0 else 0
        else:
            yield_rate = 0
            scrap_rate = 0
        
        return {
            'efficiency': efficiency,
            'yield_rate': yield_rate,
            'scrap_rate': scrap_rate
        }
    
    def to_dict(self):
        data = super().to_dict()
        efficiency = self.calculate_efficiency()
        
        data.update({
            'work_order_id': self.work_order_id,
            'work_order_number': self.work_order.work_order_number if self.work_order else None,
            'process_id': self.process_id,
            'process_code': self.process.process_code if self.process else None,
            'step_number': self.step_number,
            'step_name': self.step_name,
            'description': self.description,
            'standard_time': float(self.standard_time) if self.standard_time else None,
            'setup_time': float(self.setup_time) if self.setup_time else None,
            'required_tools': self.required_tools,
            'actual_start_time': self.actual_start_time.isoformat() if self.actual_start_time else None,
            'actual_end_time': self.actual_end_time.isoformat() if self.actual_end_time else None,
            'actual_time': float(self.actual_time) if self.actual_time else None,
            'operator_id': self.operator_id,
            'operator_name': self.operator.full_name if self.operator else None,
            'status': self.status,
            'quality_check_result': self.quality_check_result,
            'quality_check_notes': self.quality_check_notes,
            'quality_checker_id': self.quality_checker_id,
            'quality_checker_name': self.quality_checker.full_name if self.quality_checker else None,
            'quality_check_time': self.quality_check_time.isoformat() if self.quality_check_time else None,
            'input_quantity': self.input_quantity,
            'output_quantity': self.output_quantity,
            'scrap_quantity': self.scrap_quantity,
            'notes': self.notes,
            'efficiency': efficiency['efficiency'],
            'yield_rate': efficiency['yield_rate'],
            'scrap_rate': efficiency['scrap_rate']
        })
        return data