"""
生产管理路由
"""
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import or_, and_, func, desc
from datetime import datetime, timedelta
import json

from app.utils.auth import require_login, require_permission, audit_log_decorator
from app.utils.errors import ValidationError, NotFoundError, ConflictError
from app.models import (
    ProductionOrder, WorkOrder, WorkOrderStep, ProductionLine,
    Product, Material, ProductBOM, StockLevel, InventoryTransaction
)
from app import db

production_bp = Blueprint('production', __name__)

@production_bp.route('/orders', methods=['GET'])
@require_login
@require_permission('production_view')
def get_production_orders():
    """获取生产订单列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        status = request.args.get('status', '')
        product_id = request.args.get('product_id', '')
        start_date = request.args.get('start_date', '')
        end_date = request.args.get('end_date', '')
        priority = request.args.get('priority', '')
        
        # 构建查询
        query = ProductionOrder.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    ProductionOrder.order_number.ilike(f'%{search}%'),
                    ProductionOrder.customer_order_number.ilike(f'%{search}%')
                )
            )
        
        # 状态过滤
        if status:
            query = query.filter(ProductionOrder.status == status)
        
        # 产品过滤
        if product_id:
            query = query.filter(ProductionOrder.product_id == product_id)
        
        # 日期范围过滤
        if start_date:
            query = query.filter(ProductionOrder.planned_start_date >= start_date)
        if end_date:
            query = query.filter(ProductionOrder.planned_end_date <= end_date)
        
        # 优先级过滤
        if priority:
            query = query.filter(ProductionOrder.priority == int(priority))
        
        # 排序（按计划开始日期升序）
        query = query.order_by(ProductionOrder.planned_start_date, ProductionOrder.created_at.desc())
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取订单数据
        orders = []
        for order in pagination.items:
            order_data = order.to_dict()
            
            # 获取产品信息
            if order.product:
                order_data['product'] = order.product.to_dict()
            
            # 获取工单数量
            work_order_count = WorkOrder.query.filter_by(
                production_order_id=order.id,
                is_deleted=False
            ).count()
            
            order_data['work_order_count'] = work_order_count
            
            orders.append(order_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': orders,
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
            'message': '获取生产订单列表失败',
            'status_code': 500
        }), 500

@production_bp.route('/orders/<order_id>', methods=['GET'])
@require_login
@require_permission('production_view')
def get_production_order(order_id):
    """获取生产订单详情"""
    try:
        order = ProductionOrder.query.filter_by(id=order_id, is_deleted=False).first()
        
        if not order:
            raise NotFoundError('生产订单不存在')
        
        # 获取工单列表
        work_orders = WorkOrder.query.filter_by(
            production_order_id=order_id,
            is_deleted=False
        ).order_by(WorkOrder.sequence).all()
        
        # 获取BOM物料需求
        bom_items = []
        if order.product:
            bom_query = ProductBOM.query.filter_by(
                product_id=order.product_id,
                is_deleted=False
            )
            for bom in bom_query:
                bom_data = bom.to_dict()
                if bom.material:
                    bom_data['material'] = bom.material.to_dict()
                    
                    # 计算需求数量
                    required_quantity = bom.quantity * order.planned_quantity
                    bom_data['required_quantity'] = float(required_quantity)
                    
                    # 检查库存
                    stock_levels = StockLevel.query.filter_by(
                        material_id=bom.material_id,
                        is_deleted=False
                    ).all()
                    
                    total_stock = sum(float(stock.quantity or 0) for stock in stock_levels)
                    total_reserved = sum(float(stock.reserved_quantity or 0) for stock in stock_levels)
                    total_available = total_stock - total_reserved
                    
                    bom_data['stock_info'] = {
                        'total_stock': total_stock,
                        'total_reserved': total_reserved,
                        'total_available': total_available,
                        'shortage': max(0, required_quantity - total_available)
                    }
                
                bom_items.append(bom_data)
        
        order_data = order.to_dict()
        order_data['product'] = order.product.to_dict() if order.product else None
        order_data['work_orders'] = [wo.to_dict() for wo in work_orders]
        order_data['bom_items'] = bom_items
        
        return jsonify({
            'success': True,
            'data': order_data
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取生产订单详情失败',
            'status_code': 500
        }), 500

@production_bp.route('/orders', methods=['POST'])
@require_login
@require_permission('production_manage')
@audit_log_decorator('CREATE', 'PRODUCTION_ORDER')
def create_production_order():
    """创建生产订单"""
    try:
        from app.utils.auth import get_current_user
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['product_id', 'planned_quantity', 'planned_start_date', 'planned_end_date']
        for field in required_fields:
            if field not in data or not data[field]:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 检查产品是否存在
        product = Product.query.filter_by(id=data['product_id'], is_deleted=False).first()
        if not product:
            raise ValidationError('产品不存在')
        
        # 生成订单号
        today = datetime.now().strftime('%Y%m%d')
        last_order = ProductionOrder.query.filter(
            ProductionOrder.order_number.like(f'PO{today}%')
        ).order_by(ProductionOrder.order_number.desc()).first()
        
        if last_order:
            last_num = int(last_order.order_number[-4:])
            new_num = last_num + 1
        else:
            new_num = 1
        
        order_number = f'PO{today}{new_num:04d}'
        
        # 创建生产订单
        order = ProductionOrder(
            order_number=order_number,
            customer_order_number=data.get('customer_order_number'),
            product_id=data['product_id'],
            planned_quantity=data['planned_quantity'],
            planned_start_date=data['planned_start_date'],
            planned_end_date=data['planned_end_date'],
            priority=data.get('priority', 5),
            status=data.get('status', 'PLANNED'),
            quality_target=data.get('quality_target', 0.95),
            created_by=get_current_user().id
        )
        
        # 计算进度
        order.calculate_progress()
        
        db.session.add(order)
        db.session.commit()
        
        # 自动创建工单（根据产品工艺路线）
        if product and data.get('auto_create_work_orders', True):
            processes = product.processes.filter_by(is_deleted=False).order_by('sequence').all()
            for i, process in enumerate(processes, 1):
                # 计算工单计划时间
                planned_start = datetime.fromisoformat(data['planned_start_date'].replace('Z', '+00:00'))
                planned_end = datetime.fromisoformat(data['planned_end_date'].replace('Z', '+00:00'))
                
                # 平均分配时间
                total_days = (planned_end - planned_start).days
                days_per_process = total_days / len(processes) if processes else total_days
                
                wo_start = planned_start + timedelta(days=(i-1) * days_per_process)
                wo_end = planned_start + timedelta(days=i * days_per_process)
                
                # 生成工单号
                wo_number = f'WO{today}{new_num:04d}{i:02d}'
                
                work_order = WorkOrder(
                    production_order_id=order.id,
                    work_order_number=wo_number,
                    sequence=i,
                    planned_quantity=data['planned_quantity'] // len(processes) if processes else data['planned_quantity'],
                    planned_start_time=wo_start,
                    planned_end_time=wo_end,
                    status='PLANNED'
                )
                
                work_order.calculate_progress()
                db.session.add(work_order)
            
            db.session.commit()
        
        return jsonify({
            'success': True,
            'data': order.to_dict(),
            'message': '生产订单创建成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建生产订单失败',
            'status_code': 500
        }), 500

@production_bp.route('/orders/<order_id>', methods=['PUT'])
@require_login
@require_permission('production_manage')
@audit_log_decorator('UPDATE', 'PRODUCTION_ORDER')
def update_production_order(order_id):
    """更新生产订单"""
    try:
        order = ProductionOrder.query.filter_by(id=order_id, is_deleted=False).first()
        
        if not order:
            raise NotFoundError('生产订单不存在')
        
        # 检查订单状态是否允许修改
        if order.status in ['COMPLETED', 'CANCELLED']:
            raise ValidationError('已完成或已取消的订单不能修改')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新字段
        updatable_fields = [
            'customer_order_number', 'planned_quantity',
            'planned_start_date', 'planned_end_date',
            'priority', 'status', 'quality_target'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(order, field, data[field])
        
        # 重新计算进度
        order.calculate_progress()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': order.to_dict(),
            'message': '生产订单更新成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '更新生产订单失败',
            'status_code': 500
        }), 500

@production_bp.route('/orders/<order_id>/start', methods=['POST'])
@require_login
@require_permission('workorder_manage')
@audit_log_decorator('START', 'PRODUCTION_ORDER')
def start_production_order(order_id):
    """开始生产订单"""
    try:
        from app.utils.auth import get_current_user
        
        order = ProductionOrder.query.filter_by(id=order_id, is_deleted=False).first()
        
        if not order:
            raise NotFoundError('生产订单不存在')
        
        # 检查订单状态
        if order.status != 'PLANNED' and order.status != 'SCHEDULED':
            raise ValidationError('只有已计划或已排程的订单可以开始')
        
        # 检查物料是否充足
        if order.product:
            bom_items = ProductBOM.query.filter_by(
                product_id=order.product_id,
                is_deleted=False
            ).all()
            
            for bom in bom_items:
                if bom.material:
                    required_quantity = bom.quantity * order.planned_quantity
                    
                    # 检查库存
                    stock_levels = StockLevel.query.filter_by(
                        material_id=bom.material_id,
                        is_deleted=False
                    ).all()
                    
                    total_available = sum(float(stock.available_quantity or 0) for stock in stock_levels)
                    
                    if total_available < required_quantity:
                        raise ValidationError(f'物料 {bom.material.material_code} 库存不足，需要 {required_quantity}，可用 {total_available}')
        
        # 更新订单状态
        order.status = 'IN_PROGRESS'
        order.actual_start_date = datetime.now().date()
        
        # 开始第一个工单
        first_work_order = WorkOrder.query.filter_by(
            production_order_id=order_id,
            is_deleted=False
        ).order_by(WorkOrder.sequence).first()
        
        if first_work_order:
            first_work_order.status = 'IN_PROGRESS'
            first_work_order.actual_start_time = datetime.now()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': order.to_dict(),
            'message': '生产订单已开始'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '开始生产订单失败',
            'status_code': 500
        }), 500

@production_bp.route('/orders/<order_id>/complete', methods=['POST'])
@require_login
@require_permission('workorder_manage')
@audit_log_decorator('COMPLETE', 'PRODUCTION_ORDER')
def complete_production_order(order_id):
    """完成生产订单"""
    try:
        order = ProductionOrder.query.filter_by(id=order_id, is_deleted=False).first()
        
        if not order:
            raise NotFoundError('生产订单不存在')
        
        # 检查订单状态
        if order.status != 'IN_PROGRESS':
            raise ValidationError('只有进行中的订单可以完成')
        
        # 检查所有工单是否已完成
        incomplete_work_orders = WorkOrder.query.filter(
            WorkOrder.production_order_id == order_id,
            WorkOrder.is_deleted == False,
            WorkOrder.status != 'COMPLETED'
        ).count()
        
        if incomplete_work_orders > 0:
            raise ValidationError('还有未完成的工单')
        
        # 更新订单状态
        order.status = 'COMPLETED'
        order.actual_end_date = datetime.now().date()
        order.completed_quantity = order.planned_quantity  # 假设全部完成
        order.calculate_progress()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': order.to_dict(),
            'message': '生产订单已完成'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '完成生产订单失败',
            'status_code': 500
        }), 500

@production_bp.route('/work-orders', methods=['GET'])
@require_login
@require_permission('production_view')
def get_work_orders():
    """获取工单列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        status = request.args.get('status', '')
        production_order_id = request.args.get('production_order_id', '')
        production_line_id = request.args.get('production_line_id', '')
        start_date = request.args.get('start_date', '')
        end_date = request.args.get('end_date', '')
        
        # 构建查询
        query = WorkOrder.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    WorkOrder.work_order_number.ilike(f'%{search}%')
                )
            )
        
        # 状态过滤
        if status:
            query = query.filter(WorkOrder.status == status)
        
        # 生产订单过滤
        if production_order_id:
            query = query.filter(WorkOrder.production_order_id == production_order_id)
        
        # 生产线过滤
        if production_line_id:
            query = query.filter(WorkOrder.production_line_id == production_line_id)
        
        # 日期范围过滤
        if start_date:
            query = query.filter(WorkOrder.planned_start_time >= start_date)
        if end_date:
            query = query.filter(WorkOrder.planned_end_time <= end_date)
        
        # 排序（按计划开始时间升序）
        query = query.order_by(WorkOrder.planned_start_time, WorkOrder.sequence)
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取工单数据
        work_orders = []
        for work_order in pagination.items:
            work_order_data = work_order.to_dict()
            
            # 获取关联的生产订单信息
            if work_order.production_order:
                work_order_data['production_order'] = work_order.production_order.to_dict()
            
            # 获取关联的生产线信息
            if work_order.production_line:
                work_order_data['production_line'] = work_order.production_line.to_dict()
            
            work_orders.append(work_order_data)
        
        return jsonify({
            'success': True,
            'data': {
                'work_orders': work_orders,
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
            'message': '获取工单列表失败',
            'status_code': 500
        }), 500


@production_bp.route('/statistics', methods=['GET'])
@require_login
@require_permission('production_view')
def get_production_statistics():
    """获取生产统计"""
    try:
        now = datetime.utcnow()
        start_date = request.args.get('startDate') or (now - timedelta(days=30)).strftime('%Y-%m-%d')
        end_date = request.args.get('endDate') or now.strftime('%Y-%m-%d')

        total = ProductionOrder.query.filter(
            ProductionOrder.created_at >= start_date + ' 00:00:00',
            ProductionOrder.created_at <= end_date + ' 23:59:59'
        ).count()

        status_q = db.session.query(
            ProductionOrder.status, func.count(ProductionOrder.id)
        ).filter(
            ProductionOrder.created_at >= start_date + ' 00:00:00',
            ProductionOrder.created_at <= end_date + ' 23:59:59'
        ).group_by(ProductionOrder.status).all()

        completed = sum(c for s, c in status_q if s in ('completed', 'closed', 'done'))
        completion_rate = round(completed / total * 100, 2) if total > 0 else 0

        return jsonify({
            'success': True,
            'data': {
                'total_orders': total,
                'completed_orders': completed,
                'completion_rate': completion_rate,
                'status_distribution': {s: c for s, c in status_q}
            }
        }), 200

    except Exception as e:
        current_app.logger.error(f'get_production_statistics error: {str(e)}')
        return jsonify({'error': True, 'message': '获取生产统计失败', 'status_code': 500}), 500