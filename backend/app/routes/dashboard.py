"""
仪表板路由
"""
from flask import Blueprint, jsonify, current_app
from sqlalchemy import func, and_, or_, desc
from datetime import datetime, timedelta

from app.utils.auth import require_login
from app.models import (
    ProductionOrder, WorkOrder, QualityInspection,
    InventoryTransaction, Shipment, Material, StockLevel
)
from app import db

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@require_login
def get_dashboard_stats():
    """获取仪表板统计数据"""
    try:
        today = datetime.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        # 生产统计
        production_stats = get_production_stats(today, week_ago, month_ago)
        
        # 质量统计
        quality_stats = get_quality_stats(today, week_ago, month_ago)
        
        # 库存统计
        inventory_stats = get_inventory_stats()
        
        # 出货统计
        shipment_stats = get_shipment_stats(today, week_ago, month_ago)
        
        # 预警统计
        alert_stats = get_alert_stats()
        
        return jsonify({
            'success': True,
            'data': {
                'production': production_stats,
                'quality': quality_stats,
                'inventory': inventory_stats,
                'shipment': shipment_stats,
                'alerts': alert_stats,
                'timestamp': datetime.now().isoformat()
            }
        }), 200
        
    except Exception as e:
        import traceback
        current_app.logger.error(f'获取仪表板数据失败: {e}\n{traceback.format_exc()}')
        return jsonify({
            'error': True,
            'message': f'获取仪表板数据失败: {str(e)}',
            'status_code': 500
        }), 500

def get_production_stats(today, week_ago, month_ago):
    """获取生产统计数据"""
    stats = {}
    
    # 今日产量
    today_production = db.session.query(
        func.sum(ProductionOrder.completed_quantity).label('total')
    ).filter(
        ProductionOrder.actual_end_date == today,
        ProductionOrder.is_deleted == False,
        ProductionOrder.status == 'COMPLETED'
    ).first()
    
    stats['today_production'] = float(today_production.total or 0)
    
    # 昨日产量（用于比较）
    yesterday = today - timedelta(days=1)
    yesterday_production = db.session.query(
        func.sum(ProductionOrder.completed_quantity).label('total')
    ).filter(
        ProductionOrder.actual_end_date == yesterday,
        ProductionOrder.is_deleted == False,
        ProductionOrder.status == 'COMPLETED'
    ).first()
    
    yesterday_total = float(yesterday_production.total or 0)
    if yesterday_total > 0:
        stats['production_change'] = ((stats['today_production'] - yesterday_total) / yesterday_total) * 100
    else:
        stats['production_change'] = 0
    
    # 在制订单数量
    active_orders = ProductionOrder.query.filter(
        ProductionOrder.status.in_(['IN_PROGRESS', 'SCHEDULED']),
        ProductionOrder.is_deleted == False
    ).count()
    
    stats['active_orders'] = active_orders
    
    # 设备效率（模拟数据）
    stats['equipment_efficiency'] = 87.2  # 实际应用中应该从设备监控系统获取
    
    # 生产进度
    in_progress_orders = ProductionOrder.query.filter(
        ProductionOrder.status == 'IN_PROGRESS',
        ProductionOrder.is_deleted == False
    ).order_by(ProductionOrder.planned_end_date).limit(5).all()
    
    stats['production_progress'] = [
        {
            'order_number': order.order_number,
            'product_name': order.product.product_name if order.product else 'N/A',
            'planned_quantity': order.planned_quantity,
            'completed_quantity': order.completed_quantity or 0,
            'progress_percentage': round((order.completed_quantity or 0) / order.planned_quantity * 100, 1) if order.planned_quantity > 0 else 0,
            'planned_end_date': order.planned_end_date.isoformat() if order.planned_end_date else None,
            'status': order.status
        }
        for order in in_progress_orders
    ]
    
    return stats

def get_quality_stats(today, week_ago, month_ago):
    """获取质量统计数据"""
    stats = {}
    
    # 今日检验统计
    today_inspections = db.session.query(
        func.sum(QualityInspection.accept_quantity).label('accepted'),
        func.sum(QualityInspection.reject_quantity).label('rejected'),
        func.count(QualityInspection.id).label('count')
    ).filter(
        func.date(QualityInspection.inspection_date) == today,
        QualityInspection.is_deleted == False
    ).first()
    
    total_today = float(today_inspections.accepted or 0) + float(today_inspections.rejected or 0)
    
    if total_today > 0:
        stats['today_yield_rate'] = (float(today_inspections.accepted or 0) / total_today) * 100
    else:
        stats['today_yield_rate'] = 0
    
    # 本周平均良品率
    week_inspections = db.session.query(
        func.sum(QualityInspection.accept_quantity).label('accepted'),
        func.sum(QualityInspection.reject_quantity).label('rejected')
    ).filter(
        func.date(QualityInspection.inspection_date) >= week_ago,
        func.date(QualityInspection.inspection_date) <= today,
        QualityInspection.is_deleted == False
    ).first()
    
    total_week = float(week_inspections.accepted or 0) + float(week_inspections.rejected or 0)
    
    if total_week > 0:
        stats['week_yield_rate'] = (float(week_inspections.accepted or 0) / total_week) * 100
    else:
        stats['week_yield_rate'] = 0
    
    # 质量问题统计
    open_issues = db.session.query(
        QualityInspection.inspection_result,
        func.count(QualityInspection.id).label('count')
    ).filter(
        func.date(QualityInspection.inspection_date) >= month_ago,
        QualityInspection.is_deleted == False,
        QualityInspection.inspection_result.in_(['FAIL', 'PASS'])
    ).group_by(QualityInspection.inspection_result).all()
    
    stats['quality_issues'] = {
        'fail': 0,
        'pass': 0
    }
    
    for result, count in open_issues:
        if result == 'FAIL':
            stats['quality_issues']['fail'] = count
        elif result == 'PASS':
            stats['quality_issues']['pass'] = count
    
    return stats

def get_inventory_stats():
    """获取库存统计数据"""
    stats = {}
    
    # 总物料种类
    total_materials = Material.query.filter_by(
        is_deleted=False,
        status='ACTIVE'
    ).count()
    
    stats['total_materials'] = total_materials
    
    # 低库存物料
    try:
        low_count = 0
        all_materials = Material.query.filter_by(is_deleted=False, status='ACTIVE').all()
        for mat in all_materials:
            total_qty = db.session.query(func.sum(StockLevel.quantity)).filter(
                StockLevel.material_id == mat.id,
                StockLevel.is_deleted == False
            ).scalar() or 0
            if total_qty < float(mat.safety_stock or 0):
                low_count += 1
        stats['low_stock_materials'] = low_count
    except Exception as e:
        stats['low_stock_materials'] = 0
    
    # 库存价值
    inventory_value = 0
    all_stock_levels = StockLevel.query.filter_by(is_deleted=False).all()
    for sl in all_stock_levels:
        try:
            qty = float(sl.quantity or 0)
            cost = float(sl.unit_cost or 0)
            inventory_value += qty * cost
        except:
            pass
    stats['inventory_value'] = inventory_value
    
    # 近期库存交易
    recent_transactions = []
    try:
        transactions = InventoryTransaction.query.filter_by(
            is_deleted=False
        ).order_by(InventoryTransaction.transaction_date.desc()).limit(10).all()
        for trans in transactions:
            material_code = 'N/A'
            try:
                if trans.material:
                    material_code = trans.material.material_code
            except:
                pass
            recent_transactions.append({
                'transaction_number': trans.transaction_number,
                'transaction_type': trans.transaction_type,
                'material_code': material_code,
                'quantity': float(trans.quantity) if trans.quantity else 0,
                'transaction_date': trans.transaction_date.isoformat() if trans.transaction_date else None
            })
    except:
        pass
    stats['recent_transactions'] = recent_transactions
    
    return stats

def get_shipment_stats(today, week_ago, month_ago):
    """获取出货统计数据"""
    stats = {}
    
    try:
        # 今日出货
        today_shipments = Shipment.query.filter(
            func.date(Shipment.actual_delivery_date) == today,
            Shipment.is_deleted == False,
            Shipment.status.in_(['SHIPPED', 'DELIVERED'])
        ).count()
        stats['today_shipments'] = today_shipments
    except:
        stats['today_shipments'] = 0
    
    try:
        # 本周出货
        week_shipments = Shipment.query.filter(
            func.date(Shipment.actual_delivery_date) >= week_ago,
            func.date(Shipment.actual_delivery_date) <= today,
            Shipment.is_deleted == False,
            Shipment.status.in_(['SHIPPED', 'DELIVERED'])
        ).count()
        stats['week_shipments'] = week_shipments
    except:
        stats['week_shipments'] = 0
    
    try:
        # 待发货订单
        pending_shipments = Shipment.query.filter(
            Shipment.status.in_(['PENDING', 'PACKED', 'READY']),
            Shipment.is_deleted == False
        ).count()
    except:
        pending_shipments = 0
    stats['pending_shipments'] = pending_shipments
    
    try:
        # 延迟出货
        delayed_shipments = Shipment.query.filter(
            Shipment.planned_delivery_date < today,
            Shipment.status.in_(['PENDING', 'PACKED', 'READY', 'SHIPPED']),
            Shipment.is_deleted == False
        ).count()
    except:
        delayed_shipments = 0
    stats['delayed_shipments'] = delayed_shipments
    
    # 近期出货
    recent_shipments = []
    try:
        shipments = Shipment.query.filter_by(
            is_deleted=False
        ).order_by(Shipment.created_at.desc()).limit(5).all()
        for ship in shipments:
            customer_name = 'N/A'
            try:
                if ship.customer:
                    customer_name = ship.customer.customer_name
            except:
                pass
            recent_shipments.append({
                'shipment_number': ship.shipment_number,
                'customer_name': customer_name,
                'status': ship.status,
                'actual_delivery_date': ship.actual_delivery_date.isoformat() if ship.actual_delivery_date else None,
                'planned_delivery_date': ship.planned_delivery_date.isoformat() if ship.planned_delivery_date else None
            })
    except:
        pass
    stats['recent_shipments'] = recent_shipments
    
    return stats

def get_alert_stats():
    """获取预警统计数据"""
    stats = {}
    
    # 物料短缺预警
    shortage_count = 0
    try:
        materials = Material.query.filter_by(is_deleted=False, status='ACTIVE').all()
        for mat in materials:
            total_qty = db.session.query(func.sum(StockLevel.quantity)).filter(
                StockLevel.material_id == mat.id,
                StockLevel.is_deleted == False
            ).scalar() or 0
            if total_qty < float(mat.safety_stock or 0):
                shortage_count += 1
    except:
        pass
    stats['material_shortage'] = shortage_count
    
    # 交期风险预警
    today = datetime.now().date()
    three_days_later = today + timedelta(days=3)
    try:
        delivery_risk = ProductionOrder.query.filter(
            ProductionOrder.planned_end_date <= three_days_later,
            ProductionOrder.planned_end_date >= today,
            ProductionOrder.status.in_(['PLANNED', 'SCHEDULED', 'IN_PROGRESS']),
            ProductionOrder.is_deleted == False
        ).count()
    except:
        delivery_risk = 0
    stats['delivery_risk'] = delivery_risk
    
    # 设备维护预警（模拟数据）
    stats['maintenance_due'] = 5
    
    # 质量预警
    try:
        quality_alerts = QualityInspection.query.filter(
            func.date(QualityInspection.inspection_date) >= today - timedelta(days=7),
            QualityInspection.is_deleted == False,
            QualityInspection.inspection_result.in_(['FAIL', 'PASS'])
        ).count()
    except:
        quality_alerts = 0
    
    stats['quality_alerts'] = quality_alerts
    
    return stats

@dashboard_bp.route('/production-trend', methods=['GET'])
@require_login
def get_production_trend():
    """获取生产趋势数据"""
    try:
        end_date = datetime.now().date()
        start_date = end_date - timedelta(days=30)
        
        # 按日期分组的生产数据
        daily_production = db.session.query(
            ProductionOrder.actual_end_date,
            func.sum(ProductionOrder.completed_quantity).label('quantity')
        ).filter(
            ProductionOrder.actual_end_date >= start_date,
            ProductionOrder.actual_end_date <= end_date,
            ProductionOrder.is_deleted == False,
            ProductionOrder.status == 'COMPLETED'
        ).group_by(ProductionOrder.actual_end_date).order_by(ProductionOrder.actual_end_date).all()
        
        # 格式化数据
        trend_data = []
        current_date = start_date
        while current_date <= end_date:
            quantity = 0
            for date, qty in daily_production:
                if date == current_date:
                    quantity = float(qty or 0)
                    break
            
            trend_data.append({
                'date': current_date.isoformat(),
                'quantity': quantity
            })
            
            current_date += timedelta(days=1)
        
        return jsonify({
            'success': True,
            'data': {
                'trend': trend_data,
                'period': {
                    'start': start_date.isoformat(),
                    'end': end_date.isoformat()
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取生产趋势数据失败',
            'status_code': 500
        }), 500

@dashboard_bp.route('/quality-trend', methods=['GET'])
@require_login
def get_quality_trend():
    """获取质量趋势数据"""
    try:
        end_date = datetime.now().date()
        start_date = end_date - timedelta(days=30)
        
        # 按日期分组的质量数据
        daily_quality = db.session.query(
            QualityInspection.inspection_date,
            func.sum(QualityInspection.total_quantity).label('total'),
            func.sum(QualityInspection.qualified_quantity).label('qualified')
        ).filter(
            QualityInspection.inspection_date >= start_date,
            QualityInspection.inspection_date <= end_date,
            QualityInspection.is_deleted == False,
            QualityInspection.status == 'COMPLETED'
        ).group_by(QualityInspection.inspection_date).order_by(QualityInspection.inspection_date).all()
        
        # 格式化数据
        trend_data = []
        current_date = start_date
        while current_date <= end_date:
            total = 0
            qualified = 0
            yield_rate = 0
            
            for date, t, q in daily_quality:
                if date == current_date:
                    total = float(t or 0)
                    qualified = float(q or 0)
                    if total > 0:
                        yield_rate = (qualified / total) * 100
                    break
            
            trend_data.append({
                'date': current_date.isoformat(),
                'yield_rate': yield_rate,
                'total_quantity': total,
                'qualified_quantity': qualified
            })
            
            current_date += timedelta(days=1)
        
        return jsonify({
            'success': True,
            'data': {
                'trend': trend_data,
                'period': {
                    'start': start_date.isoformat(),
                    'end': end_date.isoformat()
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取质量趋势数据失败',
            'status_code': 500
        }), 500

@dashboard_bp.route('/inventory-status', methods=['GET'])
@require_login
def get_inventory_status():
    """获取库存状态概览"""
    try:
        # 按物料分类统计
        category_stats = db.session.query(
            Material.category_id,
            func.count(Material.id).label('material_count'),
            func.sum(StockLevel.quantity).label('total_quantity'),
            func.sum(StockLevel.quantity * StockLevel.unit_cost).label('total_value')
        ).join(StockLevel).filter(
            Material.is_deleted == False,
            Material.status == 'ACTIVE',
            StockLevel.is_deleted == False
        ).group_by(Material.category_id).all()
        
        categories = []
        for category_id, count, quantity, value in category_stats:
            categories.append({
                'category_id': category_id,
                'material_count': count,
                'total_quantity': float(quantity or 0),
                'total_value': float(value or 0)
            })
        
        # 库存周转率（模拟数据）
        inventory_turnover = {
            'current': 4.2,
            'target': 6.0,
            'status': 'BELOW_TARGET'
        }
        
        # 库存龄分析（模拟数据）
        inventory_age = {
            'less_than_30_days': 65,
            '30_to_90_days': 25,
            'more_than_90_days': 10
        }
        
        return jsonify({
            'success': True,
            'data': {
                'categories': categories,
                'inventory_turnover': inventory_turnover,
                'inventory_age': inventory_age
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取库存状态失败',
            'status_code': 500
        }), 500