"""
供应商模型
"""
from app import db
from . import BaseModel
from datetime import datetime, date
from decimal import Decimal

class Supplier(BaseModel):
    """供应商"""
    __tablename__ = 'suppliers'
    
    # 基本信息
    supplier_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    supplier_name = db.Column(db.String(200), nullable=False)
    short_name = db.Column(db.String(50))
    
    # 分类
    supplier_type = db.Column(db.String(50))  # 供应商类型：原材料、零部件、服务等
    category = db.Column(db.String(50))       # 分类：A类、B类、C类
    
    # 联系信息
    contact_person = db.Column(db.String(100))
    contact_phone = db.Column(db.String(50))
    contact_email = db.Column(db.String(120))
    fax = db.Column(db.String(50))
    
    # 地址信息
    address = db.Column(db.Text)
    city = db.Column(db.String(50))
    province = db.Column(db.String(50))
    country = db.Column(db.String(50), default='中国')
    postal_code = db.Column(db.String(20))
    
    # 公司信息
    company_registration_no = db.Column(db.String(100))  # 公司注册号
    tax_id = db.Column(db.String(100))                   # 税号
    business_scope = db.Column(db.Text)                  # 经营范围
    established_date = db.Column(db.Date)                # 成立日期
    registered_capital = db.Column(db.Numeric(15, 2))    # 注册资本
    
    # 资质信息
    qualification_level = db.Column(db.String(50))       # 资质等级
    certification_status = db.Column(db.JSON)            # 认证状态：ISO9001, ISO14001等
    qualification_expiry_date = db.Column(db.Date)       # 资质有效期
    
    # 财务信息
    payment_terms = db.Column(db.String(100))            # 付款条件
    credit_limit = db.Column(db.Numeric(15, 2))          # 信用额度
    credit_days = db.Column(db.Integer)                  # 信用天数
    bank_name = db.Column(db.String(100))                # 开户行
    bank_account = db.Column(db.String(100))             # 银行账号
    account_name = db.Column(db.String(100))             # 账户名
    
    # 绩效评分
    quality_score = db.Column(db.Numeric(5, 2), default=0)      # 质量评分
    delivery_score = db.Column(db.Numeric(5, 2), default=0)     # 交付评分
    price_score = db.Column(db.Numeric(5, 2), default=0)        # 价格评分
    service_score = db.Column(db.Numeric(5, 2), default=0)      # 服务评分
    overall_score = db.Column(db.Numeric(5, 2), default=0)      # 综合评分
    
    # 统计信息
    total_orders = db.Column(db.Integer, default=0)             # 总订单数
    total_amount = db.Column(db.Numeric(15, 2), default=0)      # 总金额
    on_time_delivery_rate = db.Column(db.Numeric(5, 4))         # 准时交付率
    quality_pass_rate = db.Column(db.Numeric(5, 4))             # 质量合格率
    
    # 状态
    status = db.Column(db.String(20), default='ACTIVE', nullable=False)  # ACTIVE, SUSPENDED, BLACKLISTED
    approval_status = db.Column(db.String(20), default='PENDING')        # 审批状态：PENDING, APPROVED, REJECTED
    is_approved = db.Column(db.Boolean, default=False)                   # 是否已批准
    
    # 备注
    notes = db.Column(db.Text)
    
    # 关系
    ratings = db.relationship('SupplierRating', backref='supplier', lazy='dynamic', cascade='all, delete-orphan')
    supplied_materials = db.relationship('Material', secondary='material_suppliers', backref='material_suppliers')
    
    # 索引
    __table_args__ = (
        db.Index('idx_supplier_code', 'supplier_code'),
        db.Index('idx_supplier_type', 'supplier_type'),
        db.Index('idx_supplier_status', 'status'),
        db.Index('idx_supplier_score', 'overall_score'),
    )
    
    def __repr__(self):
        return f'<Supplier {self.supplier_code}>'
    
    def calculate_score(self):
        """计算供应商综合评分"""
        scores = []
        weights = {'quality': 0.4, 'delivery': 0.3, 'price': 0.2, 'service': 0.1}
        
        if self.quality_score:
            scores.append(float(self.quality_score) * weights['quality'])
        if self.delivery_score:
            scores.append(float(self.delivery_score) * weights['delivery'])
        if self.price_score:
            scores.append(float(self.price_score) * weights['price'])
        if self.service_score:
            scores.append(float(self.service_score) * weights['service'])
        
        if scores:
            self.overall_score = sum(scores)
        else:
            self.overall_score = 0
        
        # 更新分类
        if self.overall_score >= 90:
            self.category = 'A类'
        elif self.overall_score >= 80:
            self.category = 'B类'
        elif self.overall_score >= 70:
            self.category = 'C类'
        else:
            self.category = 'D类'
    
    def update_performance(self, quality_rate=None, delivery_rate=None):
        """更新供应商绩效"""
        if quality_rate is not None:
            # 更新质量合格率（加权平均）
            if self.quality_pass_rate:
                new_rate = (float(self.quality_pass_rate) * self.total_orders + quality_rate) / (self.total_orders + 1)
            else:
                new_rate = quality_rate
            self.quality_pass_rate = new_rate
        
        if delivery_rate is not None:
            # 更新准时交付率（加权平均）
            if self.on_time_delivery_rate:
                new_rate = (float(self.on_time_delivery_rate) * self.total_orders + delivery_rate) / (self.total_orders + 1)
            else:
                new_rate = delivery_rate
            self.on_time_delivery_rate = new_rate
        
        # 重新计算评分
        self.calculate_score()
    
    def get_rating_summary(self):
        """获取评分摘要"""
        ratings = self.ratings.filter_by(is_deleted=False).all()
        
        if not ratings:
            return {
                'total_ratings': 0,
                'average_rating': 0,
                'rating_distribution': {},
                'recent_ratings': []
            }
        
        total = len(ratings)
        average = sum(float(r.rating) for r in ratings) / total
        
        # 评分分布
        distribution = {
            '5': len([r for r in ratings if r.rating == 5]),
            '4': len([r for r in ratings if r.rating == 4]),
            '3': len([r for r in ratings if r.rating == 3]),
            '2': len([r for r in ratings if r.rating == 2]),
            '1': len([r for r in ratings if r.rating == 1])
        }
        
        # 最近评分
        recent = sorted(ratings, key=lambda x: x.created_at, reverse=True)[:5]
        
        return {
            'total_ratings': total,
            'average_rating': round(average, 2),
            'rating_distribution': distribution,
            'recent_ratings': [r.to_dict() for r in recent]
        }
    
    def to_dict(self, include_ratings=False, include_materials=False):
        data = super().to_dict()
        data.update({
            'supplier_code': self.supplier_code,
            'supplier_name': self.supplier_name,
            'short_name': self.short_name,
            'supplier_type': self.supplier_type,
            'category': self.category,
            'contact_person': self.contact_person,
            'contact_phone': self.contact_phone,
            'contact_email': self.contact_email,
            'fax': self.fax,
            'address': self.address,
            'city': self.city,
            'province': self.province,
            'country': self.country,
            'postal_code': self.postal_code,
            'company_registration_no': self.company_registration_no,
            'tax_id': self.tax_id,
            'business_scope': self.business_scope,
            'established_date': self.established_date.isoformat() if self.established_date else None,
            'registered_capital': float(self.registered_capital) if self.registered_capital else None,
            'qualification_level': self.qualification_level,
            'certification_status': self.certification_status,
            'qualification_expiry_date': self.qualification_expiry_date.isoformat() if self.qualification_expiry_date else None,
            'payment_terms': self.payment_terms,
            'credit_limit': float(self.credit_limit) if self.credit_limit else None,
            'credit_days': self.credit_days,
            'bank_name': self.bank_name,
            'bank_account': self.bank_account,
            'account_name': self.account_name,
            'quality_score': float(self.quality_score) if self.quality_score else None,
            'delivery_score': float(self.delivery_score) if self.delivery_score else None,
            'price_score': float(self.price_score) if self.price_score else None,
            'service_score': float(self.service_score) if self.service_score else None,
            'overall_score': float(self.overall_score) if self.overall_score else None,
            'total_orders': self.total_orders,
            'total_amount': float(self.total_amount) if self.total_amount else None,
            'on_time_delivery_rate': float(self.on_time_delivery_rate) if self.on_time_delivery_rate else None,
            'quality_pass_rate': float(self.quality_pass_rate) if self.quality_pass_rate else None,
            'status': self.status,
            'approval_status': self.approval_status,
            'is_approved': self.is_approved,
            'notes': self.notes
        })
        
        if include_ratings:
            rating_summary = self.get_rating_summary()
            data.update(rating_summary)
        
        if include_materials:
            materials = self.supplied_materials
            data['materials'] = [m.to_dict() for m in materials]
            data['material_count'] = len(materials)
        
        return data

class SupplierRating(BaseModel):
    """供应商评分"""
    __tablename__ = 'supplier_ratings'
    
    supplier_id = db.Column(db.String(36), db.ForeignKey('suppliers.id'), nullable=False, index=True)
    rater_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False, index=True)
    
    # 评分项
    rating = db.Column(db.Integer, nullable=False)  # 1-5分
    quality_rating = db.Column(db.Integer)          # 质量评分
    delivery_rating = db.Column(db.Integer)         # 交付评分
    price_rating = db.Column(db.Integer)            # 价格评分
    service_rating = db.Column(db.Integer)          # 服务评分
    
    # 关联信息
    purchase_order_id = db.Column(db.String(36))    # 关联采购单
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'))  # 关联物料
    
    # 评价内容
    title = db.Column(db.String(200))
    comments = db.Column(db.Text)
    strengths = db.Column(db.Text)                  # 优点
    weaknesses = db.Column(db.Text)                 # 缺点
    suggestions = db.Column(db.Text)                # 建议
    
    # 状态
    is_anonymous = db.Column(db.Boolean, default=False)  # 是否匿名
    
    # 关系
    rater = db.relationship('User', backref='supplier_ratings')
    material = db.relationship('Material', backref='ratings')
    
    # 索引
    __table_args__ = (
        db.Index('idx_rating_supplier', 'supplier_id'),
        db.Index('idx_rating_rater', 'rater_id'),
        db.Index('idx_rating_material', 'material_id'),
        db.CheckConstraint('rating >= 1 AND rating <= 5', name='check_rating_range'),
    )
    
    def __repr__(self):
        return f'<SupplierRating {self.supplier.supplier_code} - {self.rating}>'
    
    def calculate_average(self):
        """计算平均分"""
        ratings = [self.quality_rating, self.delivery_rating, self.price_rating, self.service_rating]
        valid_ratings = [r for r in ratings if r is not None]
        
        if valid_ratings:
            return sum(valid_ratings) / len(valid_ratings)
        return self.rating
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'supplier_id': self.supplier_id,
            'supplier_code': self.supplier.supplier_code if self.supplier else None,
            'supplier_name': self.supplier.supplier_name if self.supplier else None,
            'rater_id': self.rater_id,
            'rater_name': self.rater.full_name if self.rater and not self.is_anonymous else '匿名用户',
            'rating': self.rating,
            'quality_rating': self.quality_rating,
            'delivery_rating': self.delivery_rating,
            'price_rating': self.price_rating,
            'service_rating': self.service_rating,
            'average_rating': self.calculate_average(),
            'purchase_order_id': self.purchase_order_id,
            'material_id': self.material_id,
            'material_code': self.material.material_code if self.material else None,
            'title': self.title,
            'comments': self.comments,
            'strengths': self.strengths,
            'weaknesses': self.weaknesses,
            'suggestions': self.suggestions,
            'is_anonymous': self.is_anonymous
        })
        return data

class SupplierMaterial(BaseModel):
    """供应商物料信息（历史采购记录）"""
    __tablename__ = 'supplier_materials'
    
    supplier_id = db.Column(db.String(36), db.ForeignKey('suppliers.id'), nullable=False, index=True)
    material_id = db.Column(db.String(36), db.ForeignKey('materials.id'), nullable=False, index=True)
    
    # 采购历史
    last_purchase_date = db.Column(db.Date)
    last_purchase_price = db.Column(db.Numeric(10, 2))
    last_purchase_quantity = db.Column(db.Numeric(15, 4))
    
    # 统计信息
    total_purchases = db.Column(db.Integer, default=0)             # 总采购次数
    total_quantity = db.Column(db.Numeric(15, 4), default=0)       # 总采购数量
    total_amount = db.Column(db.Numeric(15, 2), default=0)         # 总采购金额
    average_price = db.Column(db.Numeric(10, 2))                   # 平均价格
    
    # 绩效信息
    delivery_performance = db.Column(db.JSON)                      # 交付绩效
    quality_performance = db.Column(db.JSON)                       # 质量绩效
    
    # 关系
    supplier = db.relationship('Supplier', backref=db.backref('supplier_material_history', lazy='dynamic'))
    material = db.relationship('Material', backref=db.backref('material_supplier_history', lazy='dynamic'))
    
    # 索引
    __table_args__ = (
        db.UniqueConstraint('supplier_id', 'material_id', name='uq_supplier_material'),
        db.Index('idx_rating_supplier_material', 'supplier_id', 'material_id'),
    )
    
    def __repr__(self):
        return f'<SupplierMaterial {self.supplier.supplier_code} - {self.material.material_code}>'
    
    def update_purchase_history(self, purchase_date, price, quantity, amount):
        """更新采购历史"""
        self.last_purchase_date = purchase_date
        self.last_purchase_price = price
        self.last_purchase_quantity = quantity
        
        self.total_purchases += 1
        self.total_quantity += quantity
        self.total_amount += amount
        
        # 计算平均价格
        if self.total_quantity > 0:
            self.average_price = self.total_amount / self.total_quantity
    
    def to_dict(self):
        data = super().to_dict()
        data.update({
            'supplier_id': self.supplier_id,
            'material_id': self.material_id,
            'supplier_code': self.supplier.supplier_code if self.supplier else None,
            'material_code': self.material.material_code if self.material else None,
            'material_name': self.material.material_name if self.material else None,
            'last_purchase_date': self.last_purchase_date.isoformat() if self.last_purchase_date else None,
            'last_purchase_price': float(self.last_purchase_price) if self.last_purchase_price else None,
            'last_purchase_quantity': float(self.last_purchase_quantity) if self.last_purchase_quantity else None,
            'total_purchases': self.total_purchases,
            'total_quantity': float(self.total_quantity) if self.total_quantity else None,
            'total_amount': float(self.total_amount) if self.total_amount else None,
            'average_price': float(self.average_price) if self.average_price else None,
            'delivery_performance': self.delivery_performance,
            'quality_performance': self.quality_performance
        })
        return data