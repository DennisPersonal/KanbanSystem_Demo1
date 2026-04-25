"""
物料管理路由
"""
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import or_, and_, func

from app.utils.auth import require_login, require_permission, audit_log_decorator
from app.utils.errors import ValidationError, NotFoundError, ConflictError
from app.models import Material, MaterialCategory, MaterialSupplier, StockLevel, InventoryTransaction
from app import db

materials_bp = Blueprint('materials', __name__)

@materials_bp.route('', methods=['GET'])
@require_login
@require_permission('material_view')
def get_materials():
    """获取物料列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        category_id = request.args.get('category_id', '')
        status = request.args.get('status', '')
        include_stock = request.args.get('include_stock', 'false').lower() == 'true'
        
        # 构建查询
        query = Material.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    Material.material_code.ilike(f'%{search}%'),
                    Material.material_name.ilike(f'%{search}%'),
                    Material.description.ilike(f'%{search}%')
                )
            )
        
        # 分类过滤
        if category_id:
            query = query.filter(Material.category_id == category_id)
        
        # 状态过滤
        if status:
            query = query.filter(Material.status == status)
        
        # 排序
        query = query.order_by(Material.material_code)
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取物料数据
        materials = []
        for material in pagination.items:
            material_data = material.to_dict()
            
            # 如果需要包含库存信息
            if include_stock:
                stock_query = StockLevel.query.filter_by(
                    material_id=material.id,
                    is_deleted=False
                )
                total_stock = stock_query.with_entities(
                    func.sum(StockLevel.quantity).label('total_quantity'),
                    func.sum(StockLevel.reserved_quantity).label('total_reserved'),
                    func.sum(StockLevel.available_quantity).label('total_available')
                ).first()
                
                material_data['stock'] = {
                    'total_quantity': float(total_stock.total_quantity or 0),
                    'total_reserved': float(total_stock.total_reserved or 0),
                    'total_available': float(total_stock.total_available or 0)
                }
            
            materials.append(material_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': materials,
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
            'message': '获取物料列表失败',
            'status_code': 500
        }), 500

@materials_bp.route('/<material_id>', methods=['GET'])
@require_login
@require_permission('material_view')
def get_material(material_id):
    """获取物料详情"""
    try:
        material = Material.query.filter_by(id=material_id, is_deleted=False).first()
        
        if not material:
            raise NotFoundError('物料不存在')
        
        # 获取库存信息
        stock_levels = StockLevel.query.filter_by(
            material_id=material_id,
            is_deleted=False
        ).all()
        
        # 获取供应商信息
        suppliers = MaterialSupplier.query.filter_by(
            material_id=material_id,
            is_deleted=False
        ).all()
        
        material_data = material.to_dict()
        material_data['stock_levels'] = [stock.to_dict() for stock in stock_levels]
        material_data['suppliers'] = [supplier.to_dict() for supplier in suppliers]
        
        # 计算总库存
        total_quantity = sum(float(stock.quantity or 0) for stock in stock_levels)
        total_reserved = sum(float(stock.reserved_quantity or 0) for stock in stock_levels)
        total_available = total_quantity - total_reserved
        
        material_data['stock_summary'] = {
            'total_quantity': total_quantity,
            'total_reserved': total_reserved,
            'total_available': total_available,
            'warehouse_count': len(set(stock.warehouse_id for stock in stock_levels))
        }
        
        return jsonify({
            'success': True,
            'data': material_data
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取物料详情失败',
            'status_code': 500
        }), 500

@materials_bp.route('', methods=['POST'])
@require_login
@require_permission('material_manage')
@audit_log_decorator('CREATE', 'MATERIAL')
def create_material():
    """创建物料"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['material_code', 'material_name', 'unit', 'safety_stock', 'max_stock']
        for field in required_fields:
            if field not in data or data[field] is None:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查物料代码是否唯一
        existing_material = Material.query.filter_by(
            material_code=data['material_code'],
            is_deleted=False
        ).first()
        
        if existing_material:
            raise ConflictError('物料代码已存在')
        
        # 验证分类是否存在
        if 'category_id' in data and data['category_id']:
            category = MaterialCategory.query.filter_by(
                id=data['category_id'],
                is_deleted=False
            ).first()
            if not category:
                raise ValidationError('物料分类不存在')
        
        # 创建物料
        material = Material(
            material_code=data['material_code'],
            material_name=data['material_name'],
            description=data.get('description'),
            category_id=data.get('category_id'),
            unit=data['unit'],
            weight=data.get('weight'),
            dimensions=data.get('dimensions'),
            safety_stock=data['safety_stock'],
            max_stock=data['max_stock'],
            reorder_point=data.get('reorder_point'),
            standard_cost=data.get('standard_cost', 0),
            current_cost=data.get('current_cost', 0),
            shelf_life_days=data.get('shelf_life_days'),
            storage_conditions=data.get('storage_conditions'),
            status=data.get('status', 'ACTIVE')
        )
        
        db.session.add(material)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': material.to_dict(),
            'message': '物料创建成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except ConflictError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建物料失败',
            'status_code': 500
        }), 500

@materials_bp.route('/<material_id>', methods=['PUT'])
@require_login
@require_permission('material_manage')
@audit_log_decorator('UPDATE', 'MATERIAL')
def update_material(material_id):
    """更新物料"""
    try:
        material = Material.query.filter_by(id=material_id, is_deleted=False).first()
        
        if not material:
            raise NotFoundError('物料不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新字段
        updatable_fields = [
            'material_name', 'description', 'category_id',
            'unit', 'weight', 'dimensions',
            'safety_stock', 'max_stock', 'reorder_point',
            'standard_cost', 'current_cost', 'shelf_life_days',
            'storage_conditions', 'status'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(material, field, data[field])
        
        # 检查物料代码是否唯一（如果修改了代码）
        if 'material_code' in data and data['material_code'] != material.material_code:
            existing_material = Material.query.filter_by(
                material_code=data['material_code'],
                is_deleted=False
            ).first()
            
            if existing_material:
                raise ConflictError('物料代码已存在')
            
            material.material_code = data['material_code']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': material.to_dict(),
            'message': '物料更新成功'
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
            'message': '更新物料失败',
            'status_code': 500
        }), 500

@materials_bp.route('/<material_id>', methods=['DELETE'])
@require_login
@require_permission('material_manage')
@audit_log_decorator('DELETE', 'MATERIAL')
def delete_material(material_id):
    """删除物料"""
    try:
        material = Material.query.filter_by(id=material_id, is_deleted=False).first()
        
        if not material:
            raise NotFoundError('物料不存在')
        
        # 检查是否有库存
        stock_count = StockLevel.query.filter_by(
            material_id=material_id,
            is_deleted=False
        ).count()
        
        if stock_count > 0:
            raise ValidationError('该物料有库存记录，无法删除')
        
        # 检查是否有相关交易记录
        transaction_count = InventoryTransaction.query.filter_by(
            material_id=material_id,
            is_deleted=False
        ).count()
        
        if transaction_count > 0:
            raise ValidationError('该物料有交易记录，无法删除')
        
        # 软删除
        material.is_deleted = True
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '物料删除成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '删除物料失败',
            'status_code': 500
        }), 500

@materials_bp.route('/categories', methods=['GET'])
@require_login
@require_permission('material_view')
def get_categories():
    """获取物料分类列表"""
    try:
        categories = MaterialCategory.query.filter_by(is_deleted=False).order_by(MaterialCategory.category_code).all()
        
        return jsonify({
            'success': True,
            'data': {
                'categories': [category.to_dict() for category in categories],
                'total': len(categories)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取物料分类失败',
            'status_code': 500
        }), 500

@materials_bp.route('/categories', methods=['POST'])
@require_login
@require_permission('category_manage')
@audit_log_decorator('CREATE', 'MATERIAL_CATEGORY')
def create_category():
    """创建物料分类"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['category_code', 'category_name']
        for field in required_fields:
            if field not in data or not data[field]:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查分类代码是否唯一
        existing_category = MaterialCategory.query.filter_by(
            category_code=data['category_code'],
            is_deleted=False
        ).first()
        
        if existing_category:
            raise ConflictError('分类代码已存在')
        
        # 创建分类
        category = MaterialCategory(
            category_code=data['category_code'],
            category_name=data['category_name'],
            parent_category_id=data.get('parent_category_id'),
            is_raw_material=data.get('is_raw_material', False),
            is_consumable=data.get('is_consumable', False),
            is_finished_goods=data.get('is_finished_goods', False),
            description=data.get('description')
        )
        
        db.session.add(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': category.to_dict(),
            'message': '物料分类创建成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except ConflictError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建物料分类失败',
            'status_code': 500
        }), 500

@materials_bp.route('/stock/<material_id>', methods=['GET'])
@require_login
@require_permission('inventory_view')
def get_material_stock(material_id):
    """获取物料库存详情"""
    try:
        material = Material.query.filter_by(id=material_id, is_deleted=False).first()
        
        if not material:
            raise NotFoundError('物料不存在')
        
        # 获取所有仓库的库存
        stock_levels = StockLevel.query.filter_by(
            material_id=material_id,
            is_deleted=False
        ).all()
        
        # 计算汇总
        total_quantity = sum(float(stock.quantity or 0) for stock in stock_levels)
        total_reserved = sum(float(stock.reserved_quantity or 0) for stock in stock_levels)
        total_available = total_quantity - total_reserved
        
        # 按仓库分组
        warehouse_stock = {}
        for stock in stock_levels:
            warehouse_id = str(stock.warehouse_id)
            if warehouse_id not in warehouse_stock:
                warehouse_stock[warehouse_id] = {
                    'warehouse': stock.warehouse.to_dict() if stock.warehouse else None,
                    'total_quantity': 0,
                    'total_reserved': 0,
                    'total_available': 0,
                    'locations': []
                }
            
            warehouse_stock[warehouse_id]['total_quantity'] += float(stock.quantity or 0)
            warehouse_stock[warehouse_id]['total_reserved'] += float(stock.reserved_quantity or 0)
            warehouse_stock[warehouse_id]['total_available'] += float(stock.available_quantity or 0)
            warehouse_stock[warehouse_id]['locations'].append(stock.to_dict())
        
        return jsonify({
            'success': True,
            'data': {
                'material': material.to_dict(),
                'stock_summary': {
                    'total_quantity': total_quantity,
                    'total_reserved': total_reserved,
                    'total_available': total_available,
                    'warehouse_count': len(warehouse_stock)
                },
                'warehouse_stock': list(warehouse_stock.values())
            }
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取物料库存失败',
            'status_code': 500
        }), 500

@materials_bp.route('/suppliers/<material_id>', methods=['GET'])
@require_login
@require_permission('material_view')
def get_material_suppliers(material_id):
    """获取物料的供应商"""
    try:
        material = Material.query.filter_by(id=material_id, is_deleted=False).first()
        
        if not material:
            raise NotFoundError('物料不存在')
        
        material_suppliers = MaterialSupplier.query.filter_by(
            material_id=material_id,
            is_deleted=False
        ).all()
        
        suppliers_data = []
        for ms in material_suppliers:
            supplier_data = ms.to_dict()
            if ms.supplier:
                supplier_data['supplier'] = ms.supplier.to_dict()
            suppliers_data.append(supplier_data)
        
        return jsonify({
            'success': True,
            'data': {
                'material': material.to_dict(),
                'suppliers': suppliers_data,
                'total': len(suppliers_data)
            }
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取物料供应商失败',
            'status_code': 500
        }), 500

@materials_bp.route('/low-stock', methods=['GET'])
@require_login
@require_permission('inventory_view')
def get_low_stock_materials():
    """获取低库存物料"""
    try:
        # 获取所有物料及其库存
        materials = Material.query.filter_by(is_deleted=False, status='ACTIVE').all()
        
        low_stock_materials = []
        for material in materials:
            # 计算总库存
            stock_levels = StockLevel.query.filter_by(material_id=material.id, is_deleted=False).all()
            total_stock = sum([sl.quantity for sl in stock_levels])
            
            # 检查是否低于安全库存
            if material.safety_stock and total_stock <= material.safety_stock:
                material_data = material.to_dict()
                material_data['current_stock'] = total_stock
                material_data['stock_level_percentage'] = (total_stock / material.safety_stock * 100) if material.safety_stock > 0 else 100
                low_stock_materials.append(material_data)
        
        # 按库存百分比排序（最低的排前面）
        low_stock_materials.sort(key=lambda x: x['stock_level_percentage'])
        
        return jsonify({
            'success': True,
            'data': {
                'materials': low_stock_materials,
                'total': len(low_stock_materials)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取低库存物料失败',
            'status_code': 500
        }), 500


@materials_bp.route('/batch-delete', methods=['POST'])
@require_login
@require_permission('material_manage')
@audit_log_decorator('DELETE_BATCH', 'MATERIAL')
def batch_delete_materials():
    """批量删除物料"""
    try:
        data = request.get_json()
        if not data or 'ids' not in data:
            raise ValidationError('请求体缺少 ids 字段')
        
        ids = data['ids']
        if not isinstance(ids, list) or not ids:
            raise ValidationError('ids 必须是非空数组')

        count = 0
        for mid in ids:
            material = Material.query.filter_by(id=mid, is_deleted=False).first()
            if material:
                material.is_deleted = True
                count += 1
        
        db.session.commit()
        return jsonify({'success': True, 'message': f'成功删除 {count} 个物料', 'data': {'deleted_count': count}}), 200

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'batch_delete_materials error: {str(e)}')
        return jsonify({'error': True, 'message': '批量删除物料失败', 'status_code': 500}), 500