"""
产品路由
"""
from flask import Blueprint, request, jsonify
from sqlalchemy import or_, and_

from app.utils.auth import require_login, require_permission, audit_log_decorator
from app.utils.errors import ValidationError, NotFoundError
from app.models import Product, ProductBOM, ProductProcess, ProductTest
from app import db

products_bp = Blueprint('products', __name__)

@products_bp.route('', methods=['GET'])
@require_login
@require_permission('product_manage')
def get_products():
    """获取产品列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        product_type = request.args.get('type', '')
        status = request.args.get('status', '')
        
        # 构建查询
        query = Product.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    Product.product_code.ilike(f'%{search}%'),
                    Product.product_name.ilike(f'%{search}%'),
                    Product.description.ilike(f'%{search}%')
                )
            )
        
        # 类型过滤
        if product_type:
            query = query.filter(Product.product_type == product_type)
        
        # 状态过滤
        if status:
            query = query.filter(Product.status == status)
        
        # 排序
        query = query.order_by(Product.created_at.desc())
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 返回结果
        return jsonify({
            'success': True,
            'data': {
                'products': [product.to_dict() for product in pagination.items],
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
            'message': '获取产品列表失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>', methods=['GET'])
@require_login
@require_permission('product_manage')
def get_product(product_id):
    """获取产品详情"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        return jsonify({
            'success': True,
            'data': product.to_dict(include_details=True)
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取产品详情失败',
            'status_code': 500
        }), 500

@products_bp.route('', methods=['POST'])
@require_login
@require_permission('product_manage')
@audit_log_decorator('CREATE', 'PRODUCT')
def create_product():
    """创建产品"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['product_code', 'product_name', 'unit']
        for field in required_fields:
            if field not in data or not data[field]:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查产品代码是否唯一
        existing_product = Product.query.filter_by(
            product_code=data['product_code'],
            is_deleted=False
        ).first()
        
        if existing_product:
            raise ValidationError('产品代码已存在')
        
        # 创建产品
        product = Product(
            product_code=data['product_code'],
            product_name=data['product_name'],
            product_type=data.get('product_type'),
            description=data.get('description'),
            unit=data['unit'],
            weight=data.get('weight'),
            dimensions=data.get('dimensions'),
            standard_cost=data.get('standard_cost'),
            selling_price=data.get('selling_price'),
            status=data.get('status', 'ACTIVE')
        )
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': product.to_dict(),
            'message': '产品创建成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建产品失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>', methods=['PUT'])
@require_login
@require_permission('product_manage')
@audit_log_decorator('UPDATE', 'PRODUCT')
def update_product(product_id):
    """更新产品"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新字段
        updatable_fields = [
            'product_name', 'product_type', 'description',
            'unit', 'weight', 'dimensions',
            'standard_cost', 'selling_price', 'status'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(product, field, data[field])
        
        # 检查产品代码是否唯一（如果修改了代码）
        if 'product_code' in data and data['product_code'] != product.product_code:
            existing_product = Product.query.filter_by(
                product_code=data['product_code'],
                is_deleted=False
            ).first()
            
            if existing_product:
                raise ValidationError('产品代码已存在')
            
            product.product_code = data['product_code']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': product.to_dict(),
            'message': '产品更新成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '更新产品失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>', methods=['DELETE'])
@require_login
@require_permission('product_manage')
@audit_log_decorator('DELETE', 'PRODUCT')
def delete_product(product_id):
    """删除产品"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        # 检查是否有相关的生产订单
        from app.models import ProductionOrder
        related_orders = ProductionOrder.query.filter_by(
            product_id=product_id,
            is_deleted=False
        ).count()
        
        if related_orders > 0:
            raise ValidationError('该产品有关联的生产订单，无法删除')
        
        # 软删除
        product.is_deleted = True
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '产品删除成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '删除产品失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>/bom', methods=['GET'])
@require_login
@require_permission('product_manage')
def get_product_bom(product_id):
    """获取产品BOM"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        bom_items = ProductBOM.query.filter_by(
            product_id=product_id,
            is_deleted=False
        ).all()
        
        return jsonify({
            'success': True,
            'data': {
                'product': product.to_dict(),
                'bom_items': [item.to_dict() for item in bom_items],
                'total_items': len(bom_items)
            }
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取产品BOM失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>/bom', methods=['POST'])
@require_login
@require_permission('product_manage')
@audit_log_decorator('CREATE', 'PRODUCT_BOM')
def add_bom_item(product_id):
    """添加BOM项"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['material_id', 'quantity', 'unit']
        for field in required_fields:
            if field not in data or not data[field]:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查物料是否存在
        from app.models import Material
        material = Material.query.filter_by(id=data['material_id'], is_deleted=False).first()
        if not material:
            raise ValidationError('物料不存在')
        
        # 检查是否已存在相同的BOM项
        existing_bom = ProductBOM.query.filter_by(
            product_id=product_id,
            material_id=data['material_id'],
            is_deleted=False
        ).first()
        
        if existing_bom:
            raise ValidationError('该物料已在BOM中存在')
        
        # 创建BOM项
        bom_item = ProductBOM(
            product_id=product_id,
            material_id=data['material_id'],
            quantity=data['quantity'],
            unit=data['unit'],
            loss_rate=data.get('loss_rate', 0),
            is_critical=data.get('is_critical', False),
            is_alternative=data.get('is_alternative', False),
            bom_version=data.get('bom_version', '1.0')
        )
        
        db.session.add(bom_item)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': bom_item.to_dict(),
            'message': 'BOM项添加成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '添加BOM项失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>/processes', methods=['GET'])
@require_login
@require_permission('product_manage')
def get_product_processes(product_id):
    """获取产品工艺路线"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        processes = ProductProcess.query.filter_by(
            product_id=product_id,
            is_deleted=False
        ).order_by(ProductProcess.sequence).all()
        
        return jsonify({
            'success': True,
            'data': {
                'product': product.to_dict(),
                'processes': [process.to_dict() for process in processes],
                'total_processes': len(processes)
            }
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取产品工艺路线失败',
            'status_code': 500
        }), 500

@products_bp.route('/<product_id>/tests', methods=['GET'])
@require_login
@require_permission('product_manage')
def get_product_tests(product_id):
    """获取产品测试标准"""
    try:
        product = Product.query.filter_by(id=product_id, is_deleted=False).first()
        
        if not product:
            raise NotFoundError('产品不存在')
        
        tests = ProductTest.query.filter_by(
            product_id=product_id,
            is_deleted=False
        ).order_by(ProductTest.sequence).all()
        
        return jsonify({
            'success': True,
            'data': {
                'product': product.to_dict(),
                'tests': [test.to_dict() for test in tests],
                'total_tests': len(tests)
            }
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取产品测试标准失败',
            'status_code': 500
        }), 500

@products_bp.route('/export', methods=['GET'])
@require_login
@require_permission('product_manage')
def export_products():
    """导出产品数据"""
    try:
        # 获取所有产品
        products = Product.query.filter_by(is_deleted=False).all()
        
        # 构建导出数据
        export_data = []
        for product in products:
            product_data = product.to_dict()
            
            # 获取BOM信息
            bom_items = ProductBOM.query.filter_by(
                product_id=product.id,
                is_deleted=False
            ).all()
            
            product_data['bom_items'] = [item.to_dict() for item in bom_items]
            
            export_data.append(product_data)
        
        return jsonify({
            'success': True,
            'data': {
                'products': export_data,
                'total': len(export_data),
                'exported_at': datetime.utcnow().isoformat()
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '导出产品数据失败',
            'status_code': 500
        }), 500

@products_bp.route('/import', methods=['POST'])
@require_login
@require_permission('product_manage')
@audit_log_decorator('IMPORT', 'PRODUCT')
def import_products():
    """导入产品数据"""
    try:
        data = request.get_json()
        
        if not data or 'products' not in data:
            raise ValidationError('导入数据格式错误')
        
        imported_count = 0
        updated_count = 0
        errors = []
        
        for product_data in data['products']:
            try:
                # 检查产品代码
                product_code = product_data.get('product_code')
                if not product_code:
                    errors.append({'error': '产品代码不能为空', 'data': product_data})
                    continue
                
                # 检查是否已存在
                existing_product = Product.query.filter_by(
                    product_code=product_code,
                    is_deleted=False
                ).first()
                
                if existing_product:
                    # 更新现有产品
                    updatable_fields = [
                        'product_name', 'product_type', 'description',
                        'unit', 'weight', 'dimensions',
                        'standard_cost', 'selling_price', 'status'
                    ]
                    
                    for field in updatable_fields:
                        if field in product_data:
                            setattr(existing_product, field, product_data[field])
                    
                    updated_count += 1
                else:
                    # 创建新产品
                    product = Product(
                        product_code=product_code,
                        product_name=product_data.get('product_name', ''),
                        product_type=product_data.get('product_type'),
                        description=product_data.get('description'),
                        unit=product_data.get('unit', '个'),
                        weight=product_data.get('weight'),
                        dimensions=product_data.get('dimensions'),
                        standard_cost=product_data.get('standard_cost'),
                        selling_price=product_data.get('selling_price'),
                        status=product_data.get('status', 'ACTIVE')
                    )
                    
                    db.session.add(product)
                    imported_count += 1
                
            except Exception as e:
                errors.append({
                    'error': str(e),
                    'data': product_data
                })
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': {
                'imported': imported_count,
                'updated': updated_count,
                'errors': errors,
                'total_processed': len(data['products'])
            },
            'message': f'产品数据导入完成，新增{imported_count}个，更新{updated_count}个'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '导入产品数据失败',
            'status_code': 500
        }), 500