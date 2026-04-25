"""
质量管理数据模型
"""
from datetime import datetime
from .. import db
from .base import BaseModel


class QualityInspection(BaseModel):
    """质量检验记录"""
    __tablename__ = 'quality_inspections'
    
    # 基本信息
    inspection_number = db.Column(db.String(50), unique=True, nullable=False, comment='检验单号')
    inspection_type = db.Column(db.String(20), nullable=False, comment='检验类型: incoming/production/final')
    inspection_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, comment='检验日期')
    
    # 关联信息
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), comment='物料ID')
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), comment='产品ID')
    supplier_id = db.Column(db.String(36), db.ForeignKey('suppliers.id'), comment='供应商ID')
    work_order_id = db.Column(db.String(36), db.ForeignKey('work_orders.id'), comment='工单ID')
    batch_number = db.Column(db.String(50), comment='批次号')
    
    # 检验信息
    inspector_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, comment='检验员ID')
    inspection_standard = db.Column(db.String(100), comment='检验标准')
    sample_size = db.Column(db.Integer, default=1, comment='样本数量')
    accept_quantity = db.Column(db.Integer, default=0, comment='接受数量')
    reject_quantity = db.Column(db.Integer, default=0, comment='拒收数量')
    rework_quantity = db.Column(db.Integer, default=0, comment='返工数量')
    
    # 检验结果
    inspection_result = db.Column(db.String(20), default='PENDING', comment='检验结果: PASS/FAIL/PENDING')
    defect_rate = db.Column(db.Float, default=0.0, comment='缺陷率')
    remarks = db.Column(db.Text, comment='备注')
    
    # 文件附件
    attachment_path = db.Column(db.String(500), comment='附件路径')
    
    # 关系
    material = db.relationship('Material', backref='quality_inspections')
    product = db.relationship('Product', backref='quality_inspections')
    supplier = db.relationship('Supplier', backref='quality_inspections')
    work_order = db.relationship('WorkOrder', backref='quality_inspections')
    inspector = db.relationship('User', backref='conducted_inspections')
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.inspection_number:
            self.generate_inspection_number()
    
    def generate_inspection_number(self):
        """生成检验单号"""
        timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
        self.inspection_number = f'QI-{timestamp}'
    
    def calculate_defect_rate(self):
        """计算缺陷率"""
        total = self.accept_quantity + self.reject_quantity + self.rework_quantity
        if total > 0:
            self.defect_rate = (self.reject_quantity / total) * 100
        else:
            self.defect_rate = 0.0
    
    def update_result(self):
        """更新检验结果"""
        self.calculate_defect_rate()
        
        if self.reject_quantity > 0:
            self.inspection_result = 'FAIL'
        elif self.accept_quantity > 0 and self.reject_quantity == 0:
            self.inspection_result = 'PASS'
        else:
            self.inspection_result = 'PENDING'
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'inspection_number': self.inspection_number,
            'inspection_type': self.inspection_type,
            'inspection_date': self.inspection_date.isoformat() if self.inspection_date else None,
            'material_id': self.material_id,
            'product_id': self.product_id,
            'supplier_id': self.supplier_id,
            'work_order_id': self.work_order_id,
            'batch_number': self.batch_number,
            'inspector_id': self.inspector_id,
            'inspection_standard': self.inspection_standard,
            'sample_size': self.sample_size,
            'accept_quantity': self.accept_quantity,
            'reject_quantity': self.reject_quantity,
            'rework_quantity': self.rework_quantity,
            'inspection_result': self.inspection_result,
            'defect_rate': self.defect_rate,
            'remarks': self.remarks,
            'attachment_path': self.attachment_path,
            'material': self.material.to_dict() if self.material else None,
            'product': self.product.to_dict() if self.product else None,
            'supplier': self.supplier.to_dict() if self.supplier else None,
            'inspector': self.inspector.to_dict() if self.inspector else None,
        })
        return data


class QualityDefect(BaseModel):
    """质量缺陷记录"""
    __tablename__ = 'quality_defects'
    
    # 基本信息
    defect_code = db.Column(db.String(50), unique=True, nullable=False, comment='缺陷代码')
    defect_name = db.Column(db.String(100), nullable=False, comment='缺陷名称')
    defect_type = db.Column(db.String(50), nullable=False, comment='缺陷类型')
    severity = db.Column(db.String(20), default='MEDIUM', comment='严重程度: CRITICAL/MAJOR/MINOR')
    
    # 关联信息
    inspection_id = db.Column(db.String(36), db.ForeignKey('quality_inspections.id'), nullable=False, comment='检验ID')
    defect_category_id = db.Column(db.String(36), db.ForeignKey('quality_defect_categories.id'), comment='缺陷分类ID')
    
    # 缺陷详情
    defect_description = db.Column(db.Text, comment='缺陷描述')
    defect_location = db.Column(db.String(200), comment='缺陷位置')
    defect_quantity = db.Column(db.Integer, default=1, comment='缺陷数量')
    root_cause = db.Column(db.Text, comment='根本原因')
    corrective_action = db.Column(db.Text, comment='纠正措施')
    preventive_action = db.Column(db.Text, comment='预防措施')
    
    # 处理信息
    responsible_person_id = db.Column(db.String(36), db.ForeignKey('users.id'), comment='责任人ID')
    due_date = db.Column(db.DateTime, comment='截止日期')
    completion_date = db.Column(db.DateTime, comment='完成日期')
    status = db.Column(db.String(20), default='OPEN', comment='状态: OPEN/IN_PROGRESS/RESOLVED/CLOSED')
    
    # 关系
    inspection = db.relationship('QualityInspection', backref='defects')
    defect_category = db.relationship('QualityDefectCategory', backref='defects')
    responsible_person = db.relationship('User', backref='responsible_defects')
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.defect_code:
            self.generate_defect_code()
    
    def generate_defect_code(self):
        """生成缺陷代码"""
        timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
        self.defect_code = f'DEF-{timestamp}'
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'defect_code': self.defect_code,
            'defect_name': self.defect_name,
            'defect_type': self.defect_type,
            'severity': self.severity,
            'inspection_id': self.inspection_id,
            'defect_category_id': self.defect_category_id,
            'defect_description': self.defect_description,
            'defect_location': self.defect_location,
            'defect_quantity': self.defect_quantity,
            'root_cause': self.root_cause,
            'corrective_action': self.corrective_action,
            'preventive_action': self.preventive_action,
            'responsible_person_id': self.responsible_person_id,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'completion_date': self.completion_date.isoformat() if self.completion_date else None,
            'status': self.status,
            'inspection': self.inspection.to_dict() if self.inspection else None,
            'defect_category': self.defect_category.to_dict() if self.defect_category else None,
            'responsible_person': self.responsible_person.to_dict() if self.responsible_person else None,
        })
        return data


class QualityStandard(BaseModel):
    """质量标准"""
    __tablename__ = 'quality_standards'
    
    # 基本信息
    standard_code = db.Column(db.String(50), unique=True, nullable=False, comment='标准代码')
    standard_name = db.Column(db.String(200), nullable=False, comment='标准名称')
    standard_type = db.Column(db.String(50), nullable=False, comment='标准类型: PRODUCT/MATERIAL/PROCESS')
    
    # 标准详情
    description = db.Column(db.Text, comment='标准描述')
    version = db.Column(db.String(20), default='1.0', comment='版本号')
    effective_date = db.Column(db.DateTime, nullable=False, comment='生效日期')
    expiry_date = db.Column(db.DateTime, comment='失效日期')
    
    # 技术要求
    technical_requirements = db.Column(db.Text, comment='技术要求')
    test_methods = db.Column(db.Text, comment='测试方法')
    acceptance_criteria = db.Column(db.Text, comment='验收标准')
    
    # 文件信息
    document_path = db.Column(db.String(500), comment='文档路径')
    reference_number = db.Column(db.String(100), comment='参考编号')
    
    # 关联信息
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), comment='产品ID')
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), comment='物料ID')
    process_id = db.Column(db.String(36), db.ForeignKey('product_processes.id'), comment='工艺ID')
    
    # 关系
    product = db.relationship('Product', backref='quality_standards')
    material = db.relationship('Material', backref='quality_standards')
    process = db.relationship('ProductProcess', backref='quality_standards')
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'standard_code': self.standard_code,
            'standard_name': self.standard_name,
            'standard_type': self.standard_type,
            'description': self.description,
            'version': self.version,
            'effective_date': self.effective_date.isoformat() if self.effective_date else None,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None,
            'technical_requirements': self.technical_requirements,
            'test_methods': self.test_methods,
            'acceptance_criteria': self.acceptance_criteria,
            'document_path': self.document_path,
            'reference_number': self.reference_number,
            'product_id': self.product_id,
            'material_id': self.material_id,
            'process_id': self.process_id,
            'product': self.product.to_dict() if self.product else None,
            'material': self.material.to_dict() if self.material else None,
            'process': self.process.to_dict() if self.process else None,
        })
        return data


class TestRecord(BaseModel):
    """测试记录"""
    __tablename__ = 'test_records'
    
    # 基本信息
    test_number = db.Column(db.String(50), unique=True, nullable=False, comment='测试编号')
    test_type = db.Column(db.String(50), nullable=False, comment='测试类型')
    test_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, comment='测试日期')
    
    # 关联信息
    work_order_id = db.Column(db.String(36), db.ForeignKey('work_orders.id'), comment='工单ID')
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), comment='产品ID')
    batch_number = db.Column(db.String(50), comment='批次号')
    
    # 测试信息
    tester_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, comment='测试员ID')
    test_standard_id = db.Column(db.String(36), db.ForeignKey('quality_standards.id'), comment='测试标准ID')
    equipment_id = db.Column(db.String(36), db.ForeignKey('equipment.id'), comment='设备ID')
    equipment_serial = db.Column(db.String(100), comment='设备序列号')
    
    # 测试结果
    test_parameters = db.Column(db.Text, comment='测试参数')
    test_results = db.Column(db.Text, comment='测试结果')
    pass_count = db.Column(db.Integer, default=0, comment='通过数量')
    fail_count = db.Column(db.Integer, default=0, comment='失败数量')
    total_items = db.Column(db.Integer, default=0, comment='总数量')
    pass_rate = db.Column(db.Float, default=0.0, comment='通过率')
    overall_result = db.Column(db.String(20), default='PENDING', comment='总体结果: PASS/FAIL/PENDING')
    
    # 备注
    remarks = db.Column(db.Text, comment='备注')
    attachment_path = db.Column(db.String(500), comment='附件路径')
    
    # 关系
    work_order = db.relationship('WorkOrder', backref='test_records')
    product = db.relationship('Product', backref='test_records')
    tester = db.relationship('User', backref='conducted_tests')
    test_standard = db.relationship('QualityStandard', backref='test_records')
    equipment = db.relationship('Equipment', backref='test_records')
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.test_number:
            self.generate_test_number()
    
    def generate_test_number(self):
        """生成测试编号"""
        timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
        self.test_number = f'TEST-{timestamp}'
    
    def calculate_pass_rate(self):
        """计算通过率"""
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
            'test_parameters': self.test_parameters,
            'test_results': self.test_results,
            'pass_count': self.pass_count,
            'fail_count': self.fail_count,
            'total_items': self.total_items,
            'pass_rate': self.pass_rate,
            'overall_result': self.overall_result,
            'remarks': self.remarks,
            'attachment_path': self.attachment_path,
            'work_order': self.work_order.to_dict() if self.work_order else None,
            'product': self.product.to_dict() if self.product else None,
            'tester': self.tester.to_dict() if self.tester else None,
            'test_standard': self.test_standard.to_dict() if self.test_standard else None,
            'equipment': self.equipment.to_dict() if self.equipment else None,
        })
        return data


class QualityIssue(BaseModel):
    """质量问题"""
    __tablename__ = 'quality_issues'
    
    # 基本信息
    issue_number = db.Column(db.String(50), unique=True, nullable=False, comment='问题编号')
    issue_title = db.Column(db.String(200), nullable=False, comment='问题标题')
    issue_type = db.Column(db.String(50), nullable=False, comment='问题类型')
    priority = db.Column(db.String(20), default='MEDIUM', comment='优先级: HIGH/MEDIUM/LOW')
    
    # 问题详情
    description = db.Column(db.Text, comment='问题描述')
    root_cause_analysis = db.Column(db.Text, comment='根本原因分析')
    impact_assessment = db.Column(db.Text, comment='影响评估')
    
    # 处理信息
    reporter_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, comment='报告人ID')
    assignee_id = db.Column(db.String(36), db.ForeignKey('users.id'), comment='负责人ID')
    department = db.Column(db.String(100), comment='责任部门')
    
    # 时间信息
    reported_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, comment='报告日期')
    due_date = db.Column(db.DateTime, comment='截止日期')
    resolved_date = db.Column(db.DateTime, comment='解决日期')
    closed_date = db.Column(db.DateTime, comment='关闭日期')
    
    # 状态
    status = db.Column(db.String(20), default='OPEN', comment='状态: OPEN/IN_PROGRESS/RESOLVED/CLOSED')
    resolution = db.Column(db.Text, comment='解决方案')
    
    # 关联信息
    related_inspection_id = db.Column(db