"""
质量管理数据模型 - 简化版本
"""
from datetime import datetime
from .. import db
from .base import BaseModel


class QualityInspection(BaseModel):
    """质量检验记录"""
    __tablename__ = 'quality_inspections'
    
    # 基本信息
    inspection_number = db.Column(db.String(50), unique=True, nullable=False, comment='检验单号')
    inspection_type = db.Column(db.String(20), nullable=False, comment='检验类型')
    inspection_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, comment='检验日期')
    
    # 关联信息
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), comment='物料ID')
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), comment='产品ID')
    supplier_id = db.Column(db.String(36), db.ForeignKey('suppliers.id'), comment='供应商ID')
    
    # 检验信息
    inspector_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, comment='检验员ID')
    sample_size = db.Column(db.Integer, default=1, comment='样本数量')
    accept_quantity = db.Column(db.Integer, default=0, comment='接受数量')
    reject_quantity = db.Column(db.Integer, default=0, comment='拒收数量')
    
    # 检验结果
    inspection_result = db.Column(db.String(20), default='PENDING', comment='检验结果')
    defect_rate = db.Column(db.Float, default=0.0, comment='缺陷率')
    remarks = db.Column(db.Text, comment='备注')
    
    # 关系
    material = db.relationship('Material', backref='quality_inspections')
    product = db.relationship('Product', backref='quality_inspections')
    supplier = db.relationship('Supplier', backref='quality_inspections')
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
        total = self.accept_quantity + self.reject_quantity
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
            'inspector_id': self.inspector_id,
            'sample_size': self.sample_size,
            'accept_quantity': self.accept_quantity,
            'reject_quantity': self.reject_quantity,
            'inspection_result': self.inspection_result,
            'defect_rate': self.defect_rate,
            'remarks': self.remarks,
        })
        return data


class QualityDefect(BaseModel):
    """质量缺陷记录"""
    __tablename__ = 'quality_defects'
    
    # 基本信息
    defect_code = db.Column(db.String(50), unique=True, nullable=False, comment='缺陷代码')
    defect_name = db.Column(db.String(100), nullable=False, comment='缺陷名称')
    defect_type = db.Column(db.String(50), nullable=False, comment='缺陷类型')
    
    # 关联信息
    inspection_id = db.Column(db.String(36), db.ForeignKey('quality_inspections.id'), nullable=False, comment='检验ID')
    
    # 缺陷详情
    defect_description = db.Column(db.Text, comment='缺陷描述')
    defect_quantity = db.Column(db.Integer, default=1, comment='缺陷数量')
    
    # 处理信息
    responsible_person_id = db.Column(db.String(36), db.ForeignKey('users.id'), comment='责任人ID')
    status = db.Column(db.String(20), default='OPEN', comment='状态')
    
    # 关系
    inspection = db.relationship('QualityInspection', backref='defects')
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
            'inspection_id': self.inspection_id,
            'defect_description': self.defect_description,
            'defect_quantity': self.defect_quantity,
            'responsible_person_id': self.responsible_person_id,
            'status': self.status,
        })
        return data


class QualityStandard(BaseModel):
    """质量标准"""
    __tablename__ = 'quality_standards'
    
    # 基本信息
    standard_code = db.Column(db.String(50), unique=True, nullable=False, comment='标准代码')
    standard_name = db.Column(db.String(200), nullable=False, comment='标准名称')
    standard_type = db.Column(db.String(50), nullable=False, comment='标准类型')
    
    # 标准详情
    description = db.Column(db.Text, comment='标准描述')
    version = db.Column(db.String(20), default='1.0', comment='版本号')
    effective_date = db.Column(db.DateTime, nullable=False, comment='生效日期')
    
    # 技术要求
    technical_requirements = db.Column(db.Text, comment='技术要求')
    acceptance_criteria = db.Column(db.Text, comment='验收标准')
    
    # 关联信息
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), comment='产品ID')
    
    # 关系
    product = db.relationship('Product', backref='quality_standards')
    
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
            'technical_requirements': self.technical_requirements,
            'acceptance_criteria': self.acceptance_criteria,
            'product_id': self.product_id,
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
    product_id = db.Column(db.String(36), db.ForeignKey('products.id'), comment='产品ID')
    
    # 测试信息
    tester_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, comment='测试员ID')
    
    # 测试结果
    test_results = db.Column(db.Text, comment='测试结果')
    pass_count = db.Column(db.Integer, default=0, comment='通过数量')
    fail_count = db.Column(db.Integer, default=0, comment='失败数量')
    overall_result = db.Column(db.String(20), default='PENDING', comment='总体结果')
    
    # 关系
    product = db.relationship('Product', backref='test_records')
    tester = db.relationship('User', backref='conducted_tests')
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.test_number:
            self.generate_test_number()
    
    def generate_test_number(self):
        """生成测试编号"""
        timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
        self.test_number = f'TEST-{timestamp}'
    
    def calculate_result(self):
        """计算结果"""
        if self.fail_count > 0:
            self.overall_result = 'FAIL'
        elif self.pass_count > 0:
            self.overall_result = 'PASS'
        else:
            self.overall_result = 'PENDING'
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'test_number': self.test_number,
            'product_id': self.product_id,
            'tester_id': self.tester_id,
            'test_date': self.test_date.isoformat() if self.test_date else None,
            'test_type': self.test_type,
            'test_results': self.test_results,
            'pass_count': self.pass_count,
            'fail_count': self.fail_count,
            'overall_result': self.overall_result,
        })
        return data


class QualityIssue(BaseModel):
    """质量问题"""
    __tablename__ = 'quality_issues'
    
    # 基本信息
    issue_number = db.Column(db.String(50), unique=True, nullable=False, comment='问题编号')
    issue_title = db.Column(db.String(200), nullable=False, comment='问题标题')
    issue_type = db.Column(db.String(50), nullable=False, comment='问题类型')
    
    # 问题详情
    description = db.Column(db.Text, comment='问题描述')
    
    # 处理信息
    reporter_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, comment='报告人ID')
    assignee_id = db.Column(db.String(36), db.ForeignKey('users.id'), comment='负责人ID')
    
    # 时间信息
    reported_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, comment='报告日期')
    
    # 状态
    status = db.Column(db.String(20), default='OPEN', comment='状态')
    
    # 关系
    reporter = db.relationship('User', foreign_keys=[reporter_id], backref='reported_issues')
    assignee = db.relationship('User', foreign_keys=[assignee_id], backref='assigned_issues')
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.issue_number:
            self.generate_issue_number()
    
    def generate_issue_number(self):
        """生成问题编号"""
        timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
        self.issue_number = f'ISSUE-{timestamp}'
    
    def to_dict(self):
        """转换为字典"""
        data = super().to_dict()
        data.update({
            'issue_number': self.issue_number,
            'issue_title': self.issue_title,
            'issue_type': self.issue_type,
            'description': self.description,
            'reporter_id': self.reporter_id,
            'assignee_id': self.assignee_id,
            'reported_date': self.reported_date.isoformat() if self.reported_date else None,
            'status': self.status,
        })
        return data