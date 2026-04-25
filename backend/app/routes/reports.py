"""
报表管理路由
"""
from flask import Blueprint, request, jsonify, send_file
from sqlalchemy import func, extract, and_, or_
from datetime import datetime, timedelta
import io
import csv

from app.utils.auth import require_login, require_permission
from app.utils.errors import ValidationError, NotFoundError
from app.models import (
    ProductionOrder, WorkOrder, QualityInspection,
    InventoryTransaction, Material, Product, Supplier,
    StockLevel
)
from app import db

reports_bp = Blueprint('reports', __name__)


@reports_bp.route('', methods=['GET'])
@require_login
@require_permission('report_view')
def get_reports_overview():
    """获取报表概览"""
    try:
        now = datetime.utcnow()

        total_orders = ProductionOrder.query.filter_by(is_deleted=False).count()
        completed_orders = ProductionOrder.query.filter(
            ProductionOrder.status.in_(['completed', 'closed']),
            ProductionOrder.is_deleted == False
        ).count()
        on_time = ProductionOrder.query.filter(
            ProductionOrder.actual_end_date <= ProductionOrder.planned_end_date,
            ProductionOrder.is_deleted == False,
            ProductionOrder.status.in_(['completed', 'closed'])
        ).count()

        total_inspections = QualityInspection.query.filter_by(is_deleted=False).count()
        passed_inspections = QualityInspection.query.filter_by(is_deleted=False, inspection_result='PASS').count()

        total_materials = Material.query.filter_by(is_deleted=False).count()
        # 低库存：需要检查 StockLevel 表
        low_stock = 0
        materials = Material.query.filter_by(is_deleted=False).all()
        from app.models import StockLevel
        for mat in materials:
            current_stock = mat.get_current_stock()['total']
            if current_stock <= float(mat.safety_stock or 0):
                low_stock += 1

        return jsonify({
            'success': True,
            'data': {
                'total_orders': total_orders,
                'completed_orders': completed_orders,
                'on_time_rate': round(on_time / completed_orders * 100, 2) if completed_orders > 0 else 0,
                'total_inspections': total_inspections,
                'pass_rate': round(passed_inspections / total_inspections * 100, 2) if total_inspections > 0 else 0,
                'total_materials': total_materials,
                'low_stock_count': low_stock
            }
        }), 200

    except Exception as e:
        import logging
        logging.error(f'get_reports_overview error: {str(e)}')
        return jsonify({
            'error': True,
            'message': '获取报表概览失败',
            'status_code': 500
        }), 500


@reports_bp.route('/production', methods=['GET'])
@require_login
@require_permission('report_view')
def get_production_report():
    """获取生产报表"""
    try:
        # 获取查询参数
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        product_id = request.args.get('product_id')
        format_type = request.args.get('format', 'json')
        
        # 构建查询
        query = ProductionOrder.query.filter_by(is_deleted=False)
        
        # 日期过滤
        if start_date:
            start = datetime.strptime(start_date, '%Y-%m-%d')
            query = query.filter(ProductionOrder.created_at >= start)
        
        if end_date:
            end = datetime.strptime(end_date, '%Y-%m-%d')
            query = query.filter(ProductionOrder.created_at <= end)
        
        # 产品过滤
        if product_id:
            query = query.filter(ProductionOrder.product_id == product_id)
        
        # 执行查询
        orders = query.order_by(ProductionOrder.created_at.desc()).all()
        
        # 准备报表数据
        report_data = {
            'period': {
                'start_date': start_date,
                'end_date': end_date
            },
            'summary': {
                'total_orders': len(orders),
                'total_quantity': sum(order.planned_quantity for order in orders),
                'completed_orders': len([o for o in orders if o.status == 'COMPLETED']),
                'in_progress_orders': len([o for o in orders if o.status == 'IN_PROGRESS']),
                'planned_orders': len([o for o in orders if o.status == 'PLANNED'])
            },
            'orders': [order.to_dict() for order in orders]
        }
        
        # 根据格式返回
        if format_type == 'csv':
            return generate_production_csv(report_data)
        elif format_type == 'pdf':
            return generate_production_pdf(report_data)
        else:
            return jsonify({
                'success': True,
                'data': report_data
            }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '生成生产报表失败',
            'status_code': 500
        }), 500

@reports_bp.route('/quality', methods=['GET'])
@require_login
@require_permission('report_view')
def get_quality_report():
    """获取质量报表"""
    try:
        # 获取查询参数
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        product_id = request.args.get('product_id')
        format_type = request.args.get('format', 'json')
        
        # 构建查询
        query = QualityInspection.query.filter_by(is_deleted=False)
        
        # 日期过滤
        if start_date:
            start = datetime.strptime(start_date, '%Y-%m-%d')
            query = query.filter(QualityInspection.inspection_date >= start)
        
        if end_date:
            end = datetime.strptime(end_date, '%Y-%m-%d')
            query = query.filter(QualityInspection.inspection_date <= end)
        
        # 产品过滤
        if product_id:
            query = query.filter(QualityInspection.product_id == product_id)
        
        # 执行查询
        inspections = query.order_by(QualityInspection.inspection_date.desc()).all()
        
        # 准备报表数据
        report_data = {
            'period': {
                'start_date': start_date,
                'end_date': end_date
            },
            'summary': {
                'total_inspections': len(inspections),
                'total_quantity': sum(insp.sample_size for insp in inspections),
                'qualified_quantity': sum(insp.accept_quantity for insp in inspections),
                'defective_quantity': sum(insp.reject_quantity for insp in inspections),
                'pass_rate': (sum(insp.accept_quantity for insp in inspections) / 
                            sum(insp.sample_size for insp in inspections) * 100) if inspections else 0
            },
            'inspections': [{
                'inspection_number': insp.inspection_number,
                'product_name': insp.product.product_name if insp.product else 'N/A',
                'inspection_date': insp.inspection_date.strftime('%Y-%m-%d'),
                'total_quantity': insp.sample_size,
                'qualified_quantity': insp.accept_quantity,
                'defective_quantity': insp.reject_quantity,
                'pass_rate': (insp.accept_quantity / insp.sample_size * 100) if insp.sample_size > 0 else 0,
                'result': insp.inspection_result
            } for insp in inspections]
        }
        
        # 根据格式返回
        if format_type == 'csv':
            return generate_quality_csv(report_data)
        elif format_type == 'pdf':
            return generate_quality_pdf(report_data)
        else:
            return jsonify({
                'success': True,
                'data': report_data
            }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '生成质量报表失败',
            'status_code': 500
        }), 500

@reports_bp.route('/inventory', methods=['GET'])
@require_login
@require_permission('report_view')
def get_inventory_report():
    """获取库存报表"""
    try:
        # 获取查询参数
        material_id = request.args.get('material_id')
        warehouse_id = request.args.get('warehouse_id')
        format_type = request.args.get('format', 'json')
        
        # 构建查询
        query = db.session.query(
            Material.material_code,
            Material.material_name,
            Material.unit,
            func.sum(StockLevel.quantity).label('total_quantity'),
            func.sum(StockLevel.available_quantity).label('available_quantity'),
            func.sum(StockLevel.reserved_quantity).label('reserved_quantity')
        ).join(
            StockLevel, Material.id == StockLevel.material_id
        ).filter(
            Material.is_deleted == False,
            StockLevel.is_deleted == False
        )
        
        # 物料过滤
        if material_id:
            query = query.filter(Material.id == material_id)
        
        # 仓库过滤
        if warehouse_id:
            query = query.filter(StockLevel.warehouse_id == warehouse_id)
        
        # 分组和排序
        query = query.group_by(
            Material.id, Material.material_code, Material.material_name, Material.unit
        ).order_by(Material.material_code)
        
        # 执行查询
        results = query.all()
        
        # 准备报表数据
        report_data = {
            'summary': {
                'total_materials': len(results),
                'total_quantity': sum(r.total_quantity or 0 for r in results),
                'available_quantity': sum(r.available_quantity or 0 for r in results),
                'reserved_quantity': sum(r.reserved_quantity or 0 for r in results)
            },
            'materials': [{
                'material_code': r.material_code,
                'material_name': r.material_name,
                'unit': r.unit,
                'total_quantity': r.total_quantity or 0,
                'available_quantity': r.available_quantity or 0,
                'reserved_quantity': r.reserved_quantity or 0,
                'utilization_rate': ((r.total_quantity - r.available_quantity) / r.total_quantity * 100) if r.total_quantity > 0 else 0
            } for r in results]
        }
        
        # 根据格式返回
        if format_type == 'csv':
            return generate_inventory_csv(report_data)
        elif format_type == 'pdf':
            return generate_inventory_pdf(report_data)
        else:
            return jsonify({
                'success': True,
                'data': report_data
            }), 200
        
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '生成库存报表失败',
            'status_code': 500
        }), 500

def generate_production_csv(report_data):
    """生成生产报表CSV"""
    output = io.StringIO()
    writer = csv.writer(output)
    
    # 写入标题
    writer.writerow(['生产报表', f"期间: {report_data['period']['start_date']} 至 {report_data['period']['end_date']}"])
    writer.writerow([])
    
    # 写入摘要
    writer.writerow(['摘要'])
    writer.writerow(['总订单数', report_data['summary']['total_orders']])
    writer.writerow(['总产量', report_data['summary']['total_quantity']])
    writer.writerow(['已完成订单', report_data['summary']['completed_orders']])
    writer.writerow(['进行中订单', report_data['summary']['in_progress_orders']])
    writer.writerow(['计划中订单', report_data['summary']['planned_orders']])
    writer.writerow([])
    
    # 写入订单详情
    writer.writerow(['订单详情'])
    writer.writerow(['订单号', '产品', '数量', '状态', '计划开始', '计划完成', '实际完成'])
    
    for order in report_data['orders']:
        writer.writerow([
            order.get('order_number', ''),
            order.get('product_name', ''),
            order.get('quantity', 0),
            order.get('status', ''),
            order.get('planned_start_time', ''),
            order.get('planned_end_time', ''),
            order.get('actual_end_time', '')
        ])
    
    output.seek(0)
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8-sig')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'production_report_{datetime.now().strftime("%Y%m%d")}.csv'
    )

def generate_quality_csv(report_data):
    """生成质量报表CSV"""
    output = io.StringIO()
    writer = csv.writer(output)
    
    # 写入标题
    writer.writerow(['质量报表', f"期间: {report_data['period']['start_date']} 至 {report_data['period']['end_date']}"])
    writer.writerow([])
    
    # 写入摘要
    writer.writerow(['摘要'])
    writer.writerow(['总检验批数', report_data['summary']['total_inspections']])
    writer.writerow(['总检验数量', report_data['summary']['total_quantity']])
    writer.writerow(['合格数量', report_data['summary']['qualified_quantity']])
    writer.writerow(['不良数量', report_data['summary']['defective_quantity']])
    writer.writerow(['合格率', f"{report_data['summary']['pass_rate']:.2f}%"])
    writer.writerow([])
    
    # 写入检验详情
    writer.writerow(['检验详情'])
    writer.writerow(['检验单号', '产品', '检验日期', '检验数量', '合格数量', '不良数量', '合格率', '结果'])
    
    for insp in report_data['inspections']:
        writer.writerow([
            insp['inspection_number'],
            insp['product_name'],
            insp['inspection_date'],
            insp['total_quantity'],
            insp['qualified_quantity'],
            insp['defective_quantity'],
            f"{insp['pass_rate']:.2f}%",
            insp['result']
        ])
    
    output.seek(0)
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8-sig')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'quality_report_{datetime.now().strftime("%Y%m%d")}.csv'
    )

def generate_inventory_csv(report_data):
    """生成库存报表CSV"""
    output = io.StringIO()
    writer = csv.writer(output)
    
    # 写入标题
    writer.writerow(['库存报表', f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"])
    writer.writerow([])
    
    # 写入摘要
    writer.writerow(['摘要'])
    writer.writerow(['物料种类', report_data['summary']['total_materials']])
    writer.writerow(['总库存数量', report_data['summary']['total_quantity']])
    writer.writerow(['可用数量', report_data['summary']['available_quantity']])
    writer.writerow(['预留数量', report_data['summary']['reserved_quantity']])
    writer.writerow([])
    
    # 写入物料详情
    writer.writerow(['物料详情'])
    writer.writerow(['物料代码', '物料名称', '单位', '总库存', '可用库存', '预留库存', '利用率'])
    
    for material in report_data['materials']:
        writer.writerow([
            material['material_code'],
            material['material_name'],
            material['unit'],
            material['total_quantity'],
            material['available_quantity'],
            material['reserved_quantity'],
            f"{material['utilization_rate']:.2f}%"
        ])
    
    output.seek(0)
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8-sig')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'inventory_report_{datetime.now().strftime("%Y%m%d")}.csv'
    )

def generate_production_pdf(report_data):
    """生成生产报表PDF（占位函数）"""
    # 实际实现需要安装reportlab等PDF生成库
    return jsonify({
        'error': True,
        'message': 'PDF导出功能需要安装额外依赖',
        'status_code': 501
    }), 501

def generate_quality_pdf(report_data):
    """生成质量报表PDF（占位函数）"""
    return jsonify({
        'error': True,
        'message': 'PDF导出功能需要安装额外依赖',
        'status_code': 501
    }), 501

def generate_inventory_pdf(report_data):
    """生成库存报表PDF（占位函数）"""
    return jsonify({
        'error': True,
        'message': 'PDF导出功能需要安装额外依赖',
        'status_code': 501
    }), 501