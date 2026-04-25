"""
供应商管理路由
"""
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import or_, and_, func
from datetime import datetime, timedelta

from app.utils.auth import require_login, require_permission, audit_log_decorator
from app.utils.errors import ValidationError, NotFoundError, ConflictError
from app.models import Supplier, MaterialSupplier, QualityInspection
from app import db

suppliers_bp = Blueprint('suppliers', __name__)

@suppliers_bp.route('', methods=['GET'])
@require_login
@require_permission('supplier_view')
def get_suppliers():
    """获取供应商列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        supplier_type = request.args.get('type', '')
        status = request.args.get('status', '')
        rating = request.args.get('rating', '')
        is_approved = request.args.get('is_approved', '')
        
        # 构建查询
        query = Supplier.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    Supplier.supplier_code.ilike(f'%{search}%'),
                    Supplier.supplier_name.ilike(f'%{search}%'),
                    Supplier.contact_person.ilike(f'%{search}%'),
                    Supplier.contact_phone.ilike(f'%{search}%')
                )
            )
        
        # 类型过滤
        if supplier_type:
            query = query.filter(Supplier.supplier_type == supplier_type)
        
        # 状态过滤
        if status:
            query = query.filter(Supplier.status == status)
        
        # 评级过滤
        if rating:
            query = query.filter(Supplier.rating == rating)
        
        # 批准状态过滤
        if is_approved:
            is_approved_bool = is_approved.lower() == 'true'
            query = query.filter(Supplier.is_approved == is_approved_bool)
        
        # 排序（按评分降序）
        query = query.order_by(Supplier.overall_score.desc(), Supplier.supplier_code)
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取供应商数据
        suppliers = []
        for supplier in pagination.items:
            supplier_data = supplier.to_dict()
            
            # 获取供应的物料数量
            material_count = MaterialSupplier.query.filter_by(
                supplier_id=supplier.id,
                is_deleted=False
            ).count()
            
            supplier_data['material_count'] = material_count
            
            # 获取最近的质量检验记录
            recent_inspections = QualityInspection.query.filter_by(
                supplier_id=supplier.id,
                is_deleted=False
            ).order_by(QualityInspection.inspection_date.desc()).limit(5).all()
            
            supplier_data['recent_inspections'] = [
                {
                    'inspection_number': insp.inspection_number,
                    'inspection_date': insp.inspection_date.isoformat() if insp.inspection_date else None,
                    'pass_rate': insp.pass_rate,
                    'inspection_result': insp.inspection_result
                }
                for insp in recent_inspections
            ]
            
            suppliers.append(supplier_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': suppliers,
                'pagination': {
                    'page': pagination.page,
                    'per_page': pagination.per_page,
                    'total': pagination.total,
                    'pages': pagination.pages
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取供应商列表失败',
            'status_code': 500
        }), 500

@suppliers_bp.route('/<supplier_id>', methods=['GET'])
@require_login
@require_permission('supplier_view')
def get_supplier(supplier_id):
    """获取供应商详情"""
    try:
        supplier = Supplier.query.filter_by(id=supplier_id, is_deleted=False).first()
        
        if not supplier:
            raise NotFoundError('供应商不存在')
        
        # 获取供应的物料
        material_suppliers = MaterialSupplier.query.filter_by(
            supplier_id=supplier_id,
            is_deleted=False
        ).all()
        
        # 获取评级历史
        rating_history = SupplierRating.query.filter_by(
            supplier_id=supplier_id,
            is_deleted=False
        ).order_by(SupplierRating.rating_period.desc()).all()
        
        # 获取质量检验统计
        inspection_stats = db.session.query(
            func.avg(QualityInspection.pass_rate).label('avg_pass_rate'),
            func.count(QualityInspection.id).label('total_inspections'),
            func.sum(QualityInspection.total_quantity).label('total_quantity'),
            func.sum(QualityInspection.qualified_quantity).label('total_qualified')
        ).filter(
            QualityInspection.supplier_id == supplier_id,
            QualityInspection.is_deleted == False,
            QualityInspection.status == 'COMPLETED'
        ).first()
        
        supplier_data = supplier.to_dict()
        supplier_data['materials'] = [ms.to_dict(include_material=True) for ms in material_suppliers]
        supplier_data['rating_history'] = [rating.to_dict() for rating in rating_history]
        supplier_data['inspection_stats'] = {
            'avg_pass_rate': float(inspection_stats.avg_pass_rate or 0),
            'total_inspections': inspection_stats.total_inspections or 0,
            'total_quantity': inspection_stats.total_quantity or 0,
            'total_qualified': inspection_stats.total_qualified or 0
        }
        
        return jsonify({
            'success': True,
            'data': supplier_data
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取供应商详情失败',
            'status_code': 500
        }), 500

@suppliers_bp.route('', methods=['POST'])
@require_login
@require_permission('supplier_manage')
@audit_log_decorator('CREATE', 'SUPPLIER')
def create_supplier():
    """创建供应商"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['supplier_code', 'supplier_name', 'contact_person', 'contact_phone', 'address']
        for field in required_fields:
            if field not in data or not data[field]:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查供应商代码是否唯一
        existing_supplier = Supplier.query.filter_by(
            supplier_code=data['supplier_code'],
            is_deleted=False
        ).first()
        
        if existing_supplier:
            raise ConflictError('供应商代码已存在')
        
        # 创建供应商
        supplier = Supplier(
            supplier_code=data['supplier_code'],
            supplier_name=data['supplier_name'],
            supplier_type=data.get('supplier_type'),
            contact_person=data['contact_person'],
            contact_phone=data['contact_phone'],
            contact_email=data.get('contact_email'),
            address=data['address'],
            city=data.get('city'),
            province=data.get('province'),
            country=data.get('country', '中国'),
            postal_code=data.get('postal_code'),
            business_license=data.get('business_license'),
            tax_number=data.get('tax_number'),
            bank_account=data.get('bank_account'),
            is_approved=data.get('is_approved', False),
            approval_status=data.get('approval_status', 'PENDING'),
            status=data.get('status', 'ACTIVE')
        )
        
        # 计算初始评分
        supplier.calculate_score()
        
        db.session.add(supplier)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': supplier.to_dict(),
            'message': '供应商创建成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except ConflictError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建供应商失败',
            'status_code': 500
        }), 500

@suppliers_bp.route('/<supplier_id>', methods=['PUT'])
@require_login
@require_permission('supplier_manage')
@audit_log_decorator('UPDATE', 'SUPPLIER')
def update_supplier(supplier_id):
    """更新供应商"""
    try:
        supplier = Supplier.query.filter_by(id=supplier_id, is_deleted=False).first()
        
        if not supplier:
            raise NotFoundError('供应商不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新字段
        updatable_fields = [
            'supplier_name', 'supplier_type',
            'contact_person', 'contact_phone', 'contact_email',
            'address', 'city', 'province', 'country', 'postal_code',
            'business_license', 'tax_number', 'bank_account',
            'is_approved', 'approval_status', 'status'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(supplier, field, data[field])
        
        # 检查供应商代码是否唯一（如果修改了代码）
        if 'supplier_code' in data and data['supplier_code'] != supplier.supplier_code:
            existing_supplier = Supplier.query.filter_by(
                supplier_code=data['supplier_code'],
                is_deleted=False
            ).first()
            
            if existing_supplier:
                raise ConflictError('供应商代码已存在')
            
            supplier.supplier_code = data['supplier_code']
        
        # 重新计算评分
        supplier.calculate_score()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': supplier.to_dict(),
            'message': '供应商更新成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except ConflictError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '更新供应商失败',
            'status_code': 500
        }), 500

@suppliers_bp.route('/<supplier_id>', methods=['DELETE'])
@require_login
@require_permission('supplier_manage')
@audit_log_decorator('DELETE', 'SUPPLIER')
def delete_supplier(supplier_id):
    """删除供应商"""
    try:
        supplier = Supplier.query.filter_by(id=supplier_id, is_deleted=False).first()
        
        if not supplier:
            raise NotFoundError('供应商不存在')
        
        # 检查是否有供应的物料
        material_count = MaterialSupplier.query.filter_by(
            supplier_id=supplier_id,
            is_deleted=False
        ).count()
        
        if material_count > 0:
            raise ValidationError('该供应商有供应的物料，无法删除')
        
        # 检查是否有质量检验记录
        inspection_count = QualityInspection.query.filter_by(
            supplier_id=supplier_id,
            is_deleted=False
        ).count()
        
        if inspection_count > 0:
            raise ValidationError('该供应商有质量检验记录，无法删除')
        
        # 软删除
        supplier.is_deleted = True
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '供应商删除成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '删除供应商失败',
            'status_code': 500
        }), 500

@suppliers_bp.route('/<supplier_id>/rate', methods=['POST'])
@require_login
@require_permission('supplier_rating')
@audit_log_decorator('RATE', 'SUPPLIER')
def rate_supplier(supplier_id):
    """为供应商评级"""
    try:
        from app.utils.auth import get_current_user
        
        supplier = Supplier.query.filter_by(id=supplier_id, is_deleted=False).first()
        
        if not supplier:
            raise NotFoundError('供应商不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['rating_period', 'quality_score', 'delivery_score', 'price_score', 'service_score']
        for field in required_fields:
            if field not in data or data[field] is None:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 验证评分范围
        scores = ['quality_score', 'delivery_score', 'price_score', 'service_score']
        for score_field in scores:
            score = data[score_field]
            if score < 0 or score > 100:
                raise ValidationError(f'{score_field} 必须在0-100之间')
        
        # 计算总评分
        overall_score = (
            data['quality_score'] * 0.4 +  # 质量权重40%
            data['delivery_score'] * 0.3 +  # 交货权重30%
            data['price_score'] * 0.2 +     # 价格权重20%
            data['service_score'] * 0.1     # 服务权重10%
        )
        
        # 确定评级
        if overall_score >= 90:
            rating = 'A'
        elif overall_score >= 80:
            rating = 'B'
        elif overall_score >= 70:
            rating = 'C'
        else:
            rating = 'D'
        
        # 检查是否已存在该期间的评级
        existing_rating = SupplierRating.query.filter_by(
            supplier_id=supplier_id,
            rating_period=data['rating_period'],
            is_deleted=False
        ).first()
        
        if existing_rating:
            # 更新现有评级
            existing_rating.quality_score = data['quality_score']
            existing_rating.delivery_score = data['delivery_score']
            existing_rating.price_score = data['price_score']
            existing_rating.service_score = data['service_score']
            existing_rating.overall_score = overall_score
            existing_rating.rating = rating
            existing_rating.comments = data.get('comments')
            existing_rating.rated_by = get_current_user().id
        else:
            # 创建新评级
            rating_record = SupplierRating(
                supplier_id=supplier_id,
                rating_period=data['rating_period'],
                quality_score=data['quality_score'],
                delivery_score=data['delivery_score'],
                price_score=data['price_score'],
                service_score=data['service_score'],
                overall_score=overall_score,
                rating=rating,
                comments=data.get('comments'),
                rated_by=get_current_user().id
            )
            db.session.add(rating_record)
        
        # 更新供应商的总评分（使用最近12个月的平均值）
        one_year_ago = datetime.now() - timedelta(days=365)
        recent_ratings = SupplierRating.query.filter(
            SupplierRating.supplier_id == supplier_id,
            SupplierRating.rating_period >= one_year_ago.date(),
            SupplierRating.is_deleted == False
        ).all()
        
        if recent_ratings:
            avg_quality = sum(r.quality_score for r in recent_ratings) / len(recent_ratings)
            avg_delivery = sum(r.delivery_score for r in recent_ratings) / len(recent_ratings)
            avg_price = sum(r.price_score for r in recent_ratings) / len(recent_ratings)
            avg_service = sum(r.service_score for r in recent_ratings) / len(recent_ratings)
            avg_overall = sum(r.overall_score for r in recent_ratings) / len(recent_ratings)
            
            supplier.quality_score = avg_quality
            supplier.delivery_score = avg_delivery
            supplier.price_score = avg_price
            supplier.service_score = avg_service
            supplier.overall_score = avg_overall
            supplier.rating = rating  # 使用最新评级
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': {
                'supplier': supplier.to_dict(),
                'rating': {
                    'rating_period': data['rating_period'],
                    'overall_score': overall_score,
                    'rating': rating
                }
            },
            'message': '供应商评级成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '供应商评级失败',
            'status_code': 500
        }), 500

@suppliers_bp.route('/<supplier_id>/materials', methods=['POST'])
@require_login
@require_permission('supplier_manage')
@audit_log_decorator('ADD_MATERIAL', 'SUPPLIER')
def add_supplier_material(supplier_id):
    """为供应商添加供应物料"""
    try:
        supplier = Supplier.query.filter_by(id=supplier_id, is_deleted=False).first()
        
        if not supplier:
            raise NotFoundError('供应商不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['material_id', 'unit_price', 'lead_time_days']
        for field in required_fields:
            if field not in data or data[field] is None:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查物料是否存在
        material = Material.query.filter_by(id=data['material_id'], is_deleted=False).first()
        if not material:
            raise NotFoundError('物料不存在')
        
        # 检查是否已存在相同的供应关系
        existing = MaterialSupplier.query.filter_by(
            supplier_id=supplier_id,
            material_id=data['material_id'],
            is_deleted=False
        ).first()
        
        if existing:
            raise ValidationError('该物料已为此供应商的供应物料')
        
        # 创建供应关系
        material_supplier = MaterialSupplier(
            supplier_id=supplier_id,
            material_id=data['material_id'],
            unit_price=data['unit_price'],
            lead_time_days=data['lead_time_days'],
            is_preferred=data.get('is_preferred', False),
            notes=data.get('notes', '')
        )
        
        db.session.add(material_supplier)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': material_supplier.to_dict(),
            'message': '添加供应物料成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '添加供应物料失败',
            'status_code': 500
        }), 500


@suppliers_bp.route('/ratings', methods=['GET'])
@require_login
@require_permission('supplier_view')
def get_supplier_ratings():
    """获取供应商评级统计"""
    try:
        rating_rows = db.session.query(
            Supplier.rating, func.count(Supplier.id)
        ).filter_by(is_deleted=False).group_by(Supplier.rating).all()

        return jsonify({
            'success': True,
            'data': {
                'rating_distribution': {str(r): c for r, c in rating_rows},
                'total': sum(c for _, c in rating_rows)
            }
        }), 200

    except Exception as e:
        current_app.logger.error(f'get_supplier_ratings error: {str(e)}')
        return jsonify({'error': True, 'message': '获取供应商评级统计失败', 'status_code': 500}), 500


@suppliers_bp.route('/<supplier_id>/rating', methods=['PATCH'])
@require_login
@require_permission('supplier_manage')
@audit_log_decorator('UPDATE_RATING', 'SUPPLIER')
def update_supplier_rating(supplier_id):
    """更新供应商评级"""
    try:
        supplier = Supplier.query.filter_by(id=supplier_id, is_deleted=False).first()
        if not supplier:
            raise NotFoundError('供应商不存在')

        data = request.get_json()
        if not data or 'rating' not in data:
            raise ValidationError('rating 字段不能为空')

        rating = float(data['rating'])
        if rating < 0 or rating > 5:
            raise ValidationError('评级必须在 0-5 之间')

        supplier.rating = rating
        db.session.commit()
        return jsonify({'success': True, 'data': supplier.to_dict(), 'message': '评级更新成功'}), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'update_supplier_rating error: {str(e)}')
        return jsonify({'error': True, 'message': '更新供应商评级失败', 'status_code': 500}), 500