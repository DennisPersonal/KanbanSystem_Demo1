"""
库存管理路由
"""
from flask import Blueprint, request, jsonify
from sqlalchemy import or_, and_, func

from app.utils.auth import require_login, require_permission, audit_log_decorator, get_current_user
from app.utils.errors import ValidationError, NotFoundError, ConflictError
from app.models import StockLevel, InventoryTransaction, Material, Warehouse
from app import db

inventory_bp = Blueprint('inventory', __name__)

@inventory_bp.route('/stock-levels', methods=['GET'])
@require_login
@require_permission('inventory_view')
def get_stock_levels():
    """获取库存水平列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        material_id = request.args.get('material_id', '')
        warehouse_id = request.args.get('warehouse_id', '')
        
        # 构建查询
        query = StockLevel.query.filter_by(is_deleted=False)
        
        # 物料过滤
        if material_id:
            query = query.filter(StockLevel.material_id == material_id)
        
        # 仓库过滤
        if warehouse_id:
            query = query.filter(StockLevel.warehouse_id == warehouse_id)
        
        # 排序
        query = query.order_by(StockLevel.material_id, StockLevel.warehouse_id)
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取库存数据
        stock_levels = []
        for stock in pagination.items:
            stock_data = stock.to_dict()
            
            # 添加关联信息
            if stock.material:
                stock_data['material'] = stock.material.to_dict()
            
            if stock.warehouse:
                stock_data['warehouse'] = stock.warehouse.to_dict()
            
            stock_levels.append(stock_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': stock_levels,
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
            'message': '获取库存水平列表失败',
            'status_code': 500
        }), 500

@inventory_bp.route('/stock-levels/<stock_id>', methods=['GET'])
@require_login
@require_permission('inventory_view')
def get_stock_level(stock_id):
    """获取库存水平详情"""
    try:
        stock = StockLevel.query.filter_by(id=stock_id, is_deleted=False).first()
        
        if not stock:
            raise NotFoundError('库存记录不存在')
        
        stock_data = stock.to_dict()
        
        # 添加关联信息
        if stock.material:
            stock_data['material'] = stock.material.to_dict()
        
        if stock.warehouse:
            stock_data['warehouse'] = stock.warehouse.to_dict()
        
        return jsonify({
            'success': True,
            'data': stock_data
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取库存水平详情失败',
            'status_code': 500
        }), 500

@inventory_bp.route('/stock-levels', methods=['POST'])
@require_login
@require_permission('inventory_manage')
@audit_log_decorator('CREATE', 'STOCK_LEVEL')
def create_stock_level():
    """创建库存水平"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['material_id', 'warehouse_id', 'quantity']
        for field in required_fields:
            if field not in data or data[field] is None:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查物料是否存在
        material = Material.query.filter_by(id=data['material_id'], is_deleted=False).first()
        if not material:
            raise NotFoundError('物料不存在')
        
        # 检查仓库是否存在
        warehouse = Warehouse.query.filter_by(id=data['warehouse_id'], is_deleted=False).first()
        if not warehouse:
            raise NotFoundError('仓库不存在')
        
        # 检查是否已存在相同的库存记录
        existing = StockLevel.query.filter_by(
            material_id=data['material_id'],
            warehouse_id=data['warehouse_id'],
            is_deleted=False
        ).first()
        
        if existing:
            raise ConflictError('该物料在此仓库中已存在库存记录')
        
        # 创建库存记录
        stock = StockLevel(
            material_id=data['material_id'],
            warehouse_id=data['warehouse_id'],
            quantity=data['quantity'],
            reserved_quantity=data.get('reserved_quantity', 0),
            min_stock_level=data.get('min_stock_level', 0),
            max_stock_level=data.get('max_stock_level', 0),
            safety_stock=data.get('safety_stock', 0),
            notes=data.get('notes', '')
        )
        
        # 计算可用库存
        stock.calculate_available_quantity()
        
        db.session.add(stock)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': stock.to_dict(),
            'message': '库存记录创建成功'
        }), 201
        
    except ValidationError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except ConflictError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建库存记录失败',
            'status_code': 500
        }), 500

@inventory_bp.route('/stock-levels/<stock_id>', methods=['PUT'])
@require_login
@require_permission('inventory_manage')
@audit_log_decorator('UPDATE', 'STOCK_LEVEL')
def update_stock_level(stock_id):
    """更新库存水平"""
    try:
        stock = StockLevel.query.filter_by(id=stock_id, is_deleted=False).first()
        
        if not stock:
            raise NotFoundError('库存记录不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新字段
        updatable_fields = ['quantity', 'reserved_quantity', 'min_stock_level', 
                           'max_stock_level', 'safety_stock', 'notes']
        
        for field in updatable_fields:
            if field in data and data[field] is not None:
                setattr(stock, field, data[field])
        
        # 重新计算可用库存
        stock.calculate_available_quantity()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': stock.to_dict(),
            'message': '库存记录更新成功'
        }), 200
        
    except ValidationError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '更新库存记录失败',
            'status_code': 500
        }), 500

@inventory_bp.route('/transactions', methods=['GET'])
@require_login
@require_permission('inventory_view')
def get_inventory_transactions():
    """获取库存交易列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        material_id = request.args.get('material_id', '')
        transaction_type = request.args.get('transaction_type', '')
        start_date = request.args.get('start_date', '')
        end_date = request.args.get('end_date', '')
        
        # 构建查询
        query = InventoryTransaction.query.filter_by(is_deleted=False)
        
        # 物料过滤
        if material_id:
            query = query.filter(InventoryTransaction.material_id == material_id)
        
        # 交易类型过滤
        if transaction_type:
            query = query.filter(InventoryTransaction.transaction_type == transaction_type)
        
        # 日期范围过滤
        if start_date:
            query = query.filter(InventoryTransaction.transaction_date >= start_date)
        if end_date:
            query = query.filter(InventoryTransaction.transaction_date <= end_date)
        
        # 排序（按交易时间降序）
        query = query.order_by(InventoryTransaction.transaction_date.desc())
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取交易数据
        transactions = []
        for transaction in pagination.items:
            transaction_data = transaction.to_dict()
            
            # 添加关联信息
            if transaction.material:
                transaction_data['material'] = transaction.material.to_dict()
            
            if transaction.warehouse:
                transaction_data['warehouse'] = transaction.warehouse.to_dict()
            
            if transaction.created_by_user:
                transaction_data['created_by_user'] = transaction.created_by_user.to_dict()
            
            transactions.append(transaction_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': transactions,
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
            'message': '获取库存交易列表失败',
            'status_code': 500
        }), 500

@inventory_bp.route('', methods=['GET'])
@require_login
@require_permission('inventory_view')
def get_inventory():
    """库存列表（/stock-levels 的别名）"""
    return get_stock_levels()


@inventory_bp.route('/transfer', methods=['POST'])
@require_login
@require_permission('inventory_manage')
@audit_log_decorator('CREATE', 'INVENTORY_TRANSFER')
def transfer_stock():
    """库存调拨"""
    try:
        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        source_id = data.get('source_stock_id')
        target_id = data.get('target_stock_id')
        quantity = data.get('quantity', 0)

        if not source_id or not target_id:
            raise ValidationError('源库存和目标库存不能为空')
        if quantity <= 0:
            raise ValidationError('调拨数量必须大于0')

        source = StockLevel.query.filter_by(id=source_id, is_deleted=False).first()
        target = StockLevel.query.filter_by(id=target_id, is_deleted=False).first()

        if not source:
            raise NotFoundError('源库存记录不存在')
        if not target:
            raise NotFoundError('目标库存记录不存在')
        if source.quantity < quantity:
            raise ValidationError('源库存不足')

        source.quantity -= quantity
        target.quantity += quantity
        source.calculate_available_quantity()
        target.calculate_available_quantity()

        db.session.commit()
        return jsonify({'success': True, 'message': f'成功调拨 {quantity} 件', 'data': {
            'source': source.to_dict(),
            'target': target.to_dict()
        }}), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        from flask import current_app
        current_app.logger.error(f'transfer_stock error: {str(e)}')
        return jsonify({'error': True, 'message': '库存调拨失败', 'status_code': 500}), 500


@inventory_bp.route('/take', methods=['POST'])
@require_login
@require_permission('inventory_manage')
@audit_log_decorator('CREATE', 'INVENTORY_TAKE')
def take_inventory():
    """盘点库存"""
    try:
        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        stock_id = data.get('stock_id')
        actual_quantity = data.get('actual_quantity')
        notes = data.get('notes', '')

        if not stock_id or actual_quantity is None:
            raise ValidationError('stock_id 和 actual_quantity 不能为空')

        stock = StockLevel.query.filter_by(id=stock_id, is_deleted=False).first()
        if not stock:
            raise NotFoundError('库存记录不存在')

        difference = actual_quantity - stock.quantity
        stock.quantity = actual_quantity
        stock.calculate_available_quantity()

        # 记录盘点交易
        from datetime import datetime
        txn = InventoryTransaction(
            material_id=stock.material_id,
            warehouse_id=stock.warehouse_id,
            transaction_type='INVENTORY_TAKE',
            quantity=difference,
            unit_price=None,
            reference_number=f'TAKE-{datetime.now().strftime("%Y%m%d%H%M%S")}',
            reference_type='INVENTORY_TAKE',
            notes=notes or f'盘点调整: 原 {stock.quantity - difference} → 现 {actual_quantity}'
        )
        db.session.add(txn)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': f'盘点完成，差异: {difference:+d}',
            'data': stock.to_dict()
        }), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        from flask import current_app
        current_app.logger.error(f'take_inventory error: {str(e)}')
        return jsonify({'error': True, 'message': '库存盘点失败', 'status_code': 500}), 500


@inventory_bp.route('/transactions', methods=['POST'])
@require_login
@require_permission('inventory_manage')
@audit_log_decorator('CREATE', 'INVENTORY_TRANSACTION')
def create_inventory_transaction():
    """创建库存交易"""
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['material_id', 'transaction_type', 'quantity']
        for field in required_fields:
            if field not in data or data[field] is None:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查物料是否存在
        material = Material.query.filter_by(id=data['material_id'], is_deleted=False).first()
        if not material:
            raise NotFoundError('物料不存在')
        
        # 检查仓库是否存在（如果提供了仓库ID）
        warehouse = None
        if 'warehouse_id' in data and data['warehouse_id']:
            warehouse = Warehouse.query.filter_by(id=data['warehouse_id'], is_deleted=False).first()
            if not warehouse:
                raise NotFoundError('仓库不存在')
        
        # 创建交易记录
        transaction = InventoryTransaction(
            material_id=data['material_id'],
            warehouse_id=data.get('warehouse_id'),
            transaction_type=data['transaction_type'],
            quantity=data['quantity'],
            unit_price=data.get('unit_price'),
            reference_number=data.get('reference_number'),
            reference_type=data.get('reference_type'),
            notes=data.get('notes', ''),
            created_by=get_current_user().id
        )
        
        db.session.add(transaction)
        
        # 获取或创建库存记录
        if warehouse:
            stock = StockLevel.query.filter_by(
                material_id=data['material_id'],
                warehouse_id=data['warehouse_id'],
                is_deleted=False
            ).first()
            
            if not stock:
                # 创建新的库存记录
                stock = StockLevel(
                    material_id=data['material_id'],
                    warehouse_id=data['warehouse_id'],
                    quantity=0,
                    reserved_quantity=0
                )
                db.session.add(stock)
        
        # 根据交易类型更新库存
        if data['transaction_type'] in ['INBOUND', 'PRODUCTION_IN', 'ADJUSTMENT_IN']:
            stock.quantity += data['quantity']
        elif data['transaction_type'] in ['OUTBOUND', 'CONSUMPTION', 'ADJUSTMENT_OUT']:
            stock.quantity -= data['quantity']
        elif data['transaction_type'] == 'RESERVATION':
            stock.reserved_quantity += data['quantity']
        elif data['transaction_type'] == 'RESERVATION_RELEASE':
            stock.reserved_quantity -= data['quantity']
        
        # 重新计算可用库存
        stock.calculate_available_quantity()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': transaction.to_dict(),
            'message': '库存交易创建成功'
        }), 201
        
    except ValidationError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建库存交易失败',
            'status_code': 500
        }), 500