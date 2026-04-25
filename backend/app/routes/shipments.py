"""
出货管理路由 - 修复版
"""
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import or_, desc
from datetime import datetime

from app.utils.auth import require_login, require_permission, audit_log_decorator
from app.utils.errors import ValidationError, NotFoundError, ConflictError
from app.models import (
    Shipment, ShipmentItem, Customer, Product
)
from app import db

shipments_bp = Blueprint('shipments', __name__)


# ========== 出货单 CRUD ==========

@shipments_bp.route('', methods=['GET'])
@require_login
@require_permission('shipment_view')
def get_shipments():
    """获取出货单列表"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)

        search = request.args.get('search', '')
        status = request.args.get('status', '')
        customer_id = request.args.get('customer_id', '')
        start_date = request.args.get('start_date', '')
        end_date = request.args.get('end_date', '')
        shipment_type = request.args.get('shipment_type', '')

        query = Shipment.query.filter_by(is_deleted=False)

        if search:
            query = query.filter(
                or_(
                    Shipment.shipment_number.ilike(f'%{search}%'),
                    Shipment.customer_order_number.ilike(f'%{search}%'),
                    Shipment.tracking_number.ilike(f'%{search}%')
                )
            )

        if status:
            query = query.filter(Shipment.status == status)
        if customer_id:
            query = query.filter(Shipment.customer_id == customer_id)
        if start_date:
            query = query.filter(Shipment.planned_ship_date >= start_date)
        if end_date:
            query = query.filter(Shipment.planned_ship_date <= end_date)
        if shipment_type:
            query = query.filter(Shipment.shipment_type == shipment_type)

        query = query.order_by(desc(Shipment.planned_ship_date))
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)

        shipments = []
        for shipment in pagination.items:
            s = shipment.to_dict()
            s['item_count'] = len(shipment.items) if shipment.items else 0
            if shipment.items:
                s['total_quantity'] = sum(it.planned_quantity for it in shipment.items)
                s['total_value'] = sum((it.unit_price or 0) * it.planned_quantity for it in shipment.items)
            else:
                s['total_quantity'] = 0
                s['total_value'] = 0
            shipments.append(s)

        return jsonify({
            'success': True,
            'data': {
                'items': shipments,
                'pagination': {
                    'page': pagination.page,
                    'per_page': pagination.per_page,
                    'total': pagination.total,
                    'pages': pagination.pages
                }
            }
        }), 200

    except Exception as e:
        current_app.logger.error(f'get_shipments error: {str(e)}')
        return jsonify({'error': True, 'message': '获取出货单列表失败', 'status_code': 500}), 500


@shipments_bp.route('/<shipment_id>', methods=['GET'])
@require_login
@require_permission('shipment_view')
def get_shipment(shipment_id):
    """获取出货单详情"""
    try:
        shipment = Shipment.query.filter_by(id=shipment_id, is_deleted=False).first()
        if not shipment:
            raise NotFoundError('出货单不存在')

        data = shipment.to_dict(include_details=True)
        return jsonify({'success': True, 'data': data}), 200

    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        current_app.logger.error(f'get_shipment error: {str(e)}')
        return jsonify({'error': True, 'message': '获取出货单详情失败', 'status_code': 500}), 500


@shipments_bp.route('', methods=['POST'])
@require_login
@require_permission('shipment_manage')
@audit_log_decorator('CREATE', 'SHIPMENT')
def create_shipment():
    """创建出货单"""
    try:
        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        customer_id = data.get('customer_id')
        customer = None
        if customer_id:
            customer = Customer.query.filter_by(id=customer_id, is_deleted=False).first()

        customer_name = data.get('customer_name', customer.customer_name if customer else '')
        customer_address = data.get('customer_address', customer.billing_address if customer else '')
        customer_contact = data.get('customer_contact', customer.contact_person if customer else '')
        customer_phone = data.get('customer_phone', customer.contact_phone if customer else '')

        if not customer_name:
            raise ValidationError('客户名称不能为空')

        # 生成出货单号
        today = datetime.now().strftime('%Y%m%d')
        last = Shipment.query.filter(
            Shipment.shipment_number.like(f'SH{today}%')
        ).order_by(Shipment.shipment_number.desc()).first()
        seq = (int(last.shipment_number[-4:]) + 1) if last else 1
        shipment_number = f'SH{today}{seq:04d}'

        planned_ship_date = data.get('planned_ship_date')
        if not planned_ship_date:
            planned_ship_date = datetime.now().isoformat()

        planned_delivery_date = data.get('planned_delivery_date')
        if not planned_delivery_date:
            from datetime import timedelta
            planned_delivery_date = (datetime.now() + timedelta(days=7)).isoformat()

        shipment = Shipment(
            shipment_number=shipment_number,
            customer_order_number=data.get('customer_order_number'),
            customer_id=customer.id if customer else None,
            customer_name=customer_name,
            customer_address=customer_address,
            customer_contact=customer_contact,
            customer_phone=customer_phone,
            shipment_type=data.get('shipment_type', 'STANDARD'),
            planned_ship_date=planned_ship_date,
            planned_delivery_date=planned_delivery_date,
            logistics_provider=data.get('logistics_provider'),
            tracking_number=data.get('tracking_number'),
            package_count=data.get('package_count', 1),
            notes=data.get('notes', ''),
            status=data.get('status', 'PLANNED'),
        )

        db.session.add(shipment)
        db.session.flush()

        # 创建出货项
        items = data.get('items', [])
        for item_data in items:
            product = None
            if item_data.get('product_id'):
                product = Product.query.filter_by(id=item_data['product_id'], is_deleted=False).first()

            unit_price = item_data.get('unit_price', 0)
            planned_qty = item_data.get('planned_quantity', item_data.get('quantity', 0))
            actual_qty = item_data.get('actual_quantity', planned_qty)

            item = ShipmentItem(
                shipment_id=shipment.id,
                product_id=item_data.get('product_id'),
                planned_quantity=planned_qty,
                actual_quantity=actual_qty,
                unit_price=unit_price,
                total_price=unit_price * actual_qty,
                batch_number=item_data.get('batch_number'),
                notes=item_data.get('notes'),
            )
            db.session.add(item)

        db.session.commit()
        return jsonify({'success': True, 'data': shipment.to_dict(), 'message': '出货单创建成功'}), 201

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'create_shipment error: {str(e)}')
        return jsonify({'error': True, 'message': '创建出货单失败', 'status_code': 500}), 500


@shipments_bp.route('/<shipment_id>', methods=['PUT'])
@require_login
@require_permission('shipment_manage')
@audit_log_decorator('UPDATE', 'SHIPMENT')
def update_shipment(shipment_id):
    """更新出货单"""
    try:
        shipment = Shipment.query.filter_by(id=shipment_id, is_deleted=False).first()
        if not shipment:
            raise NotFoundError('出货单不存在')

        if shipment.status in ['IN_TRANSIT', 'DELIVERED', 'CANCELLED']:
            raise ValidationError('已运输、已送达或已取消的出货单不能修改')

        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        updatable = [
            'customer_order_number', 'shipment_type',
            'planned_ship_date', 'planned_delivery_date',
            'tracking_number', 'logistics_provider',
            'customer_name', 'customer_address', 'customer_contact', 'customer_phone',
            'package_count', 'notes', 'status'
        ]
        for field in updatable:
            if field in data:
                setattr(shipment, field, data[field])

        db.session.commit()
        return jsonify({'success': True, 'data': shipment.to_dict(), 'message': '出货单更新成功'}), 200

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'update_shipment error: {str(e)}')
        return jsonify({'error': True, 'message': '更新出货单失败', 'status_code': 500}), 500


@shipments_bp.route('/<shipment_id>/status', methods=['PATCH'])
@require_login
@require_permission('shipment_manage')
def update_shipment_status(shipment_id):
    """更新出货单状态"""
    try:
        shipment = Shipment.query.filter_by(id=shipment_id, is_deleted=False).first()
        if not shipment:
            raise NotFoundError('出货单不存在')

        data = request.get_json()
        new_status = data.get('status') if data else None
        if not new_status:
            raise ValidationError('状态值不能为空')

        # 状态流转逻辑
        valid_transitions = {
            'PLANNED': ['PICKING', 'CANCELLED'],
            'PICKING': ['PACKING', 'CANCELLED'],
            'PACKING': ['LOADING', 'CANCELLED'],
            'LOADING': ['IN_TRANSIT', 'CANCELLED'],
            'IN_TRANSIT': ['DELIVERED', 'CANCELLED'],
            'DELIVERED': [],
            'CANCELLED': [],
        }

        allowed = valid_transitions.get(shipment.status, [])
        if new_status not in allowed:
            raise ValidationError(f'状态不允许从 {shipment.status} 变更为 {new_status}')

        if new_status == 'DELIVERED':
            shipment.actual_delivery_date = datetime.now()
        elif new_status == 'IN_TRANSIT':
            shipment.actual_ship_date = datetime.now()

        shipment.status = new_status
        db.session.commit()
        return jsonify({'success': True, 'data': shipment.to_dict(), 'message': '状态更新成功'}), 200

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'update_shipment_status error: {str(e)}')
        return jsonify({'error': True, 'message': '更新出货单状态失败', 'status_code': 500}), 500


# ========== 客户管理 ==========

@shipments_bp.route('/customers', methods=['GET'])
@require_login
@require_permission('customer_view')
def get_customers():
    """获取客户列表"""
    try:
        customers = Customer.query.filter_by(is_deleted=False).order_by(Customer.customer_code).all()
        return jsonify({
            'success': True,
            'data': {'items': [c.to_dict() for c in customers], 'total': len(customers)}
        }), 200
    except Exception as e:
        current_app.logger.error(f'get_customers error: {str(e)}')
        return jsonify({'error': True, 'message': '获取客户列表失败', 'status_code': 500}), 500

@shipments_bp.route('/customers', methods=['POST'])
@require_login
@require_permission('customer_manage')
@audit_log_decorator('CREATE', 'CUSTOMER')
def create_customer():
    """创建客户"""
    try:
        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        required = ['customer_code', 'customer_name', 'contact_person', 'contact_phone']
        for field in required:
            if field not in data or not data[field]:
                raise ValidationError(f'字段 {field} 不能为空')

        existing = Customer.query.filter_by(customer_code=data['customer_code'], is_deleted=False).first()
        if existing:
            raise ConflictError('客户代码已存在')

        customer = Customer(
            customer_code=data['customer_code'],
            customer_name=data['customer_name'],
            customer_type=data.get('customer_type', 'DOMESTIC'),
            contact_person=data['contact_person'],
            contact_phone=data['contact_phone'],
            contact_email=data.get('contact_email'),
            billing_address=data.get('billing_address', data.get('address', '')),
            shipping_address=data.get('shipping_address'),
            city=data.get('city'),
            province=data.get('province'),
            country=data.get('country', '中国'),
            postal_code=data.get('postal_code'),
            tax_number=data.get('tax_number'),
            payment_terms=data.get('payment_terms', '月结30天'),
            credit_limit=data.get('credit_limit', 0),
            notes=data.get('notes', '')
        )

        db.session.add(customer)
        db.session.commit()
        return jsonify({'success': True, 'data': customer.to_dict(), 'message': '客户创建成功'}), 201

    except ValidationError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except ConflictError as e:
        db.session.rollback()
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'create_customer error: {str(e)}')
        return jsonify({'error': True, 'message': '创建客户失败', 'status_code': 500}), 500
