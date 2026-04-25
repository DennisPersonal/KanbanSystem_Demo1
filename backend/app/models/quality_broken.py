"""
质量管理模型
"""
from app import db
from . import BaseModel
from datetime import datetime
from sqlalchemy import Enum

class QualityInspection(BaseModel):
    """质量检验记录"""
    __tablename__ = 'quality_inspections'
    
    # 基本信息
    inspection_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    inspection_type = db.Column(db.String(20), nullable=False)  # INCOMING, PROCESS, FINAL, RETURN
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), nullable=True)
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=True)
    batch_number = db.Column(db.String(50), nullable=False)
    supplier_id = db.Column(db.String(36), db.ForeignKey('suppliers.id'), nullable=True)
    
    # 检验信息
    inspector_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    inspection_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    inspection_method = db.Column(db.String(20), nullable=False)  # SAMPLING, FULL, SPECIAL
    sample_size = db.Column(db.Integer, nullable=True)
    total_quantity = db.Column(db.Integer, nullable=False)
    
    # 检验结果
    qualified_quantity = db.Column(db.Integer, default=0)
    defective_quantity = db.Column(db.Integer, default=0)
    rework_quantity = db.Column(db.Integer, default=0)
    scrap_quantity = db.Column(db.Integer, default=0)
    pass_rate = db.Column(db.Float, default=0.0)
    
    # 判定结果
    inspection_result = db.Column(
        Enum('PENDING', 'PASS', 'FAIL', 'REWORK', name='inspection_result'),
        default='PENDING',
        nullable=False
    )
    decision_by = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=True)
    decision_date = db.Column(db.DateTime, nullable=True)
    decision_notes = db.Column(db.Text, nullable=True)
    
    # 状态
    status = db.Column(
        Enum('DRAFT', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', name='inspection_status'),
        default='DRAFT',
        nullable=False
    )
    
    # 关联关系
    material = db.relationship('Material', backref='inspections', lazy=True)
    product = db.relationship('Product', backref='inspections', lazy=True)
    supplier = db.relationship('Supplier', backref='inspections', lazy=True)
    inspector = db.relationship('User', foreign_keys=[inspector_id], backref='conducted_inspections', lazy=True)
    decider = db.relationship('User', foreign_keys=[decision_by], backref='decided_inspections', lazy=True)
    defects = db.relationship('QualityDefect', backref='inspection', lazy=True, cascade='all, delete-orphan')
    
    def calculate_pass_rate(self):
        """计算合格率"""
        if self.total_quantity > 0:
            self.pass_rate = (self.qualified_quantity / self.total_quantity) * 100
        return self.pass_rate
    
    def to_dict(self, include_details=False):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'inspection_number': self.inspection_number,
            'inspection_type': self.inspection_type,
            'material_id': self.material_id,
            'product_id': self.product_id,
            'batch_number': self.batch_number,
            'supplier_id': self.supplier_id,
            'inspector_id': self.inspector_id,
            'inspection_date': self.inspection_date.isoformat() if self.inspection_date else None,
            'inspection_method': self.inspection_method,
            'sample_size': self.sample_size,
            'total_quantity': self.total_quantity,
            'qualified_quantity': self.qualified_quantity,
            'defective_quantity': self.defective_quantity,
            'rework_quantity': self.rework_quantity,
            'scrap_quantity': self.scrap_quantity,
            'pass_rate': self.pass_rate,
            'inspection_result': self.inspection_result,
            'decision_by': self.decision_by,
            'decision_date': self.decision_date.isoformat() if self.decision_date else None,
            'decision_notes': self.decision_notes,
            'status': self.status
        })
        
        if include_details:
            data['inspector'] = self.inspector.to_dict() if self.inspector else None
            data['material'] = self.material.to_dict() if self.material else None
            data['product'] = self.product.to_dict() if self.product else None
            data['supplier'] = self.supplier.to_dict() if self.supplier else None
            data['defects'] = [defect.to_dict() for defect in self.defects]
        
        return data

class QualityDefect(BaseModel):
    """质量缺陷记录"""
    __tablename__ = 'quality_defects'
    
    # 基本信息
    defect_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    inspection_id = db.Column(db.String(36), db.ForeignKey('quality_inspections.id'), nullable=False)
    defect_type = db.Column(db.String(20), nullable=False)  # MATERIAL, PROCESS, DESIGN, PACKAGING
    defect_category = db.Column(db.String(50), nullable=False)
    defect_code = db.Column(db.String(20), nullable=False)
    defect_description = db.Column(db.Text, nullable=False)
    
    # 缺陷位置
    defect_location = db.Column(db.String(100), nullable=True)
    defect_position_x = db.Column(db.Float, nullable=True)
    defect_position_y = db.Column(db.Float, nullable=True)
    defect_position_z = db.Column(db.Float, nullable=True)
    
    # 缺陷信息
    defect_quantity = db.Column(db.Integer, default=1, nullable=False)
    severity_level = db.Column(
        Enum('MINOR', 'MAJOR', 'CRITICAL', name='defect_severity'),
        default='MINOR',
        nullable=False
    )
    defect_source = db.Column(
        Enum('SUPPLIER', 'PROCESS', 'EQUIPMENT', 'OPERATOR', 'ENVIRONMENT', 'OTHER', name='defect_source'),
        nullable=True
    )
    
    # 分析信息
    root_cause = db.Column(db.Text, nullable=True)
    temporary_action = db.Column(db.Text, nullable=True)
    permanent_action = db.Column(db.Text, nullable=True)
    responsible_person = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=True)
    due_date = db.Column(db.DateTime, nullable=True)
    
    # 图片附件
    defect_image_url = db.Column(db.String(500), nullable=True)
    analysis_image_url = db.Column(db.String(500), nullable=True)
    
    # 状态
    status = db.Column(
        Enum('OPEN', 'IN_ANALYSIS', 'ACTION_PLANNED', 'ACTION_COMPLETED', 'CLOSED', name='defect_status'),
        default='OPEN',
        nullable=False
    )
    
    # 关联关系
    responsible = db.relationship('User', backref='responsible_defects', lazy=True)
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'defect_number': self.defect_number,
            'inspection_id': self.inspection_id,
            'defect_type': self.defect_type,
            'defect_category': self.defect_category,
            'defect_code': self.defect_code,
            'defect_description': self.defect_description,
            'defect_location': self.defect_location,
            'defect_position_x': self.defect_position_x,
            'defect_position_y': self.defect_position_y,
            'defect_position_z': self.defect_position_z,
            'defect_quantity': self.defect_quantity,
            'severity_level': self.severity_level,
            'defect_source': self.defect_source,
            'root_cause': self.root_cause,
            'temporary_action': self.temporary_action,
            'permanent_action': self.permanent_action,
            'responsible_person': self.responsible_person,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'defect_image_url': self.defect_image_url,
            'analysis_image_url': self.analysis_image_url,
            'status': self.status
        })
        return data

class QualityStandard(BaseModel):
    """质量标准"""
    __tablename__ = 'quality_standards'
    
    # 基本信息
    standard_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    standard_name = db.Column(db.String(100), nullable=False)
    standard_type = db.Column(db.String(20), nullable=False)  # MATERIAL, PROCESS, PRODUCT
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), nullable=True)
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=True)
    process_id = db.Column(db.String(36), db.ForeignKey('product_processes.id'), nullable=True)
    
    # 标准内容
    inspection_items = db.Column(db.JSON, nullable=False)  # 检验项目列表
    acceptance_criteria = db.Column(db.JSON, nullable=False)  # 验收标准
    sampling_plan = db.Column(db.JSON, nullable=True)  # 抽样方案
    test_methods = db.Column(db.JSON, nullable=True)  # 测试方法
    reference_documents = db.Column(db.JSON, nullable=True)  # 参考文件
    
    # 版本管理
    version = db.Column(db.String(20), nullable=False, default='1.0')
    effective_date = db.Column(db.DateTime, nullable=False)
    expiration_date = db.Column(db.DateTime, nullable=True)
    is_latest = db.Column(db.Boolean, default=True, nullable=False)
    
    # 状态
    status = db.Column(
        Enum('DRAFT', 'APPROVED', 'OBSOLETE', name='standard_status'),
        default='DRAFT',
        nullable=False
    )
    
    # 关联关系
    material = db.relationship('Material', backref='quality_standards', lazy=True)
    product = db.relationship('Product', backref='quality_standards', lazy=True)
    process = db.relationship('ProductProcess', backref='quality_standards', lazy=True)
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'standard_code': self.standard_code,
            'standard_name': self.standard_name,
            'standard_type': self.standard_type,
            'material_id': self.material_id,
            'product_id': self.product_id,
            'process_id': self.process_id,
            'inspection_items': self.inspection_items,
            'acceptance_criteria': self.acceptance_criteria,
            'sampling_plan': self.sampling_plan,
            'test_methods': self.test_methods,
            'reference_documents': self.reference_documents,
            'version': self.version,
            'effective_date': self.effective_date.isoformat() if self.effective_date else None,
            'expiration_date': self.expiration_date.isoformat() if self.expiration_date else None,
            'is_latest': self.is_latest,
            'status': self.status
        })
        return data

class TestRecord(BaseModel):
    """测试记录"""
    __tablename__ = 'test_records'
    
    # 基本信息
    test_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    work_order_id = db.Column(db.String(36), db.ForeignKey('work_orders.id'), nullable=True)
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), nullable=False)
    batch_number = db.Column(db.String(50), nullable=False)
    
    # 测试信息
    tester_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    test_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    test_type = db.Column(db.String(20), nullable=False)  # FUNCTIONAL, PERFORMANCE, RELIABILITY, SAFETY
    test_standard_id = db.Column(db.String(36), db.ForeignKey('quality_standards.id'), nullable=True)
    
    # 测试设备
    equipment_id = db.Column(db.String(36), db.ForeignKey('equipment.id'), nullable=True)
    equipment_serial = db.Column(db.String(50), nullable=True)
    calibration_date = db.Column(db.DateTime, nullable=True)
    
    # 测试结果
    test_items = db.Column(db.JSON, nullable=False)  # 测试项目数据
    overall_result = db.Column(
        Enum('PASS', 'FAIL', 'PENDING', name='test_result'),
        default='PENDING',
        nullable=False
    )
    pass_count = db.Column(db.Integer, default=0)
    fail_count = db.Column(db.Integer, default=0)
    total_items = db.Column(db.Integer, default=0)
    pass_rate = db.Column(db.Float, default=0.0)
    
    # 备注
    notes = db.Column(db.Text, nullable=True)
    attachments = db.Column(db.JSON, nullable=True)  # 附件列表
    
    # 状态
    status = db.Column(
        Enum('IN_PROGRESS', 'COMPLETED', 'REVIEWED', 'ARCHIVED', name='test_status'),
        default='IN_PROGRESS',
        nullable=False
    )
    
    # 关联关系
    work_order = db.relationship('WorkOrder', backref='test_records', lazy=True)
    product = db.relationship('Product', backref='test_records', lazy=True)
    tester = db.relationship('User', backref='conducted_tests', lazy=True)
    test_standard = db.relationship('QualityStandard', backref='test_records', lazy=True)
    
    def calculate_results(self):
        """计算测试结果"""
        if not self.test_items:
            return
        
        self.total_items = len(self.test_items)
        self.pass_count = sum(1 for item in self.test_items if item.get('result') == 'PASS')
        self.fail_count = self.total_items - self.pass_count
        
        if self.total_items > 0:
            self.pass_rate = (self.pass_count / self.total_items) * 100
        
        # 确定总体结果
        if self.fail_count > 0:
            self.overall_result = 'FAIL'
        elif self.pass_count == self.total_items:
            self.overall_result = 'PASS'
        else:
            self.overall_result = 'PENDING'
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'test_number': self.test_number,
            'work_order_id': self.work_order_id,
            'product_id': self.product_id,
            'batch_number': self.batch_number,
            'tester_id': self.tester_id,
            'test_date': self.test_date.isoformat() if self.test_date else None,
            'test_type': self.test_type,
            'test_standard_id': self.test_standard_id,
            'equipment_id': self.equipment_id,
            'equipment_serial': self.equipment_serial,
            'calibration