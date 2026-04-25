"""
质量管理路由
"""
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import or_, and_, func, desc
from datetime import datetime, timedelta

from app.utils.auth import require_login, require_permission, audit_log_decorator
from app.utils.errors import ValidationError, NotFoundError, ConflictError
from app.models import (
    QualityInspection, QualityStandard, QualityIssue, QualityDefect,
    Product, Material, Supplier, ProductionOrder, WorkOrder
)
from app import db

quality_bp = Blueprint('quality', __name__)

@quality_bp.route('/inspections', methods=['GET'])
@require_login
@require_permission('quality_view')
def get_quality_inspections():
    """获取质量检验记录"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        inspection_type = request.args.get('inspection_type', '')
        status = request.args.get('status', '')
        product_id = request.args.get('product_id', '')
        material_id = request.args.get('material_id', '')
        supplier_id = request.args.get('supplier_id', '')
        start_date = request.args.get('start_date', '')
        end_date = request.args.get('end_date', '')
        
        # 构建查询
        query = QualityInspection.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    QualityInspection.inspection_number.ilike(f'%{search}%'),
                )
            )
        
        # 检验类型过滤
        if inspection_type:
            query = query.filter(QualityInspection.inspection_type == inspection_type)
        
        # 状态过滤（使用 inspection_result）
        if status:
            query = query.filter(QualityInspection.inspection_result == status)
        
        # 产品过滤
        if product_id:
            query = query.filter(QualityInspection.product_id == product_id)
        
        # 物料过滤
        if material_id:
            query = query.filter(QualityInspection.material_id == material_id)
        
        # 供应商过滤
        if supplier_id:
            query = query.filter(QualityInspection.supplier_id == supplier_id)
        
        # 日期范围过滤
        if start_date:
            query = query.filter(QualityInspection.inspection_date >= start_date)
        if end_date:
            query = query.filter(QualityInspection.inspection_date <= end_date)
        
        # 排序（按检验日期降序）
        query = query.order_by(desc(QualityInspection.inspection_date))
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取检验数据
        inspections = []
        for inspection in pagination.items:
            inspection_data = inspection.to_dict()
            
            # 添加产品信息
            if inspection.product:
                inspection_data['product'] = inspection.product.to_dict()
            
            # 添加物料信息
            if inspection.material:
                inspection_data['material'] = inspection.material.to_dict()
            
            # 添加供应商信息
            if inspection.supplier:
                inspection_data['supplier'] = inspection.supplier.to_dict()
            
            # 计算合格率（使用 sample_size 和 accept_quantity）
            if inspection.sample_size and inspection.sample_size > 0:
                inspection_data['pass_rate'] = (inspection.accept_quantity / inspection.sample_size) * 100
            else:
                inspection_data['pass_rate'] = 100.0
            
            inspections.append(inspection_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': inspections,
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
            'message': '获取质量检验记录失败',
            'status_code': 500
        }), 500

@quality_bp.route('/inspections/<inspection_id>', methods=['GET'])
@require_login
@require_permission('quality_view')
def get_quality_inspection(inspection_id):
    """获取质量检验详情"""
    try:
        inspection = QualityInspection.query.filter_by(id=inspection_id, is_deleted=False).first()
        
        if not inspection:
            raise NotFoundError('质量检验记录不存在')
        
        inspection_data = inspection.to_dict()
        
        # 添加关联信息
        if inspection.product:
            inspection_data['product'] = inspection.product.to_dict()
        
        if inspection.material:
            inspection_data['material'] = inspection.material.to_dict()
        
        if inspection.supplier:
            inspection_data['supplier'] = inspection.supplier.to_dict()
        
        if inspection.production_order:
            inspection_data['production_order'] = inspection.production_order.to_dict()
        
        if inspection.work_order:
            inspection_data['work_order'] = inspection.work_order.to_dict()
        
        # 计算详细统计
        if inspection.total_quantity and inspection.total_quantity > 0:
            inspection_data['pass_rate'] = (inspection.qualified_quantity / inspection.total_quantity) * 100
            inspection_data['reject_rate'] = (inspection.rejected_quantity / inspection.total_quantity) * 100
            inspection_data['rework_rate'] = (inspection.rework_quantity / inspection.total_quantity) * 100
        else:
            inspection_data['pass_rate'] = 0
            inspection_data['reject_rate'] = 0
            inspection_data['rework_rate'] = 0
        
        return jsonify({
            'success': True,
            'data': inspection_data
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取质量检验详情失败',
            'status_code': 500
        }), 500

@quality_bp.route('/inspections', methods=['POST'])
@require_login
@require_permission('quality_manage')
@audit_log_decorator('CREATE', 'QUALITY_INSPECTION')
def create_quality_inspection():
    """创建质量检验记录"""
    try:
        from app.utils.auth import get_current_user
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 验证必需字段
        required_fields = ['inspection_type', 'total_quantity', 'qualified_quantity']
        for field in required_fields:
            if field not in data or data[field] is None:
                raise ValidationError(f'字段 {field} 不能为空')
        
        # 至少需要产品、物料或供应商之一
        if not data.get('product_id') and not data.get('material_id') and not data.get('supplier_id'):
            raise ValidationError('必须指定产品、物料或供应商')
        
        # 检查产品是否存在（如果提供了）
        if data.get('product_id'):
            product = Product.query.filter_by(id=data['product_id'], is_deleted=False).first()
            if not product:
                raise ValidationError('产品不存在')
        
        # 检查物料是否存在（如果提供了）
        if data.get('material_id'):
            material = Material.query.filter_by(id=data['material_id'], is_deleted=False).first()
            if not material:
                raise ValidationError('物料不存在')
        
        # 检查供应商是否存在（如果提供了）
        if data.get('supplier_id'):
            supplier = Supplier.query.filter_by(id=data['supplier_id'], is_deleted=False).first()
            if not supplier:
                raise ValidationError('供应商不存在')
        
        # 检查生产订单是否存在（如果提供了）
        if data.get('production_order_id'):
            production_order = ProductionOrder.query.filter_by(
                id=data['production_order_id'],
                is_deleted=False
            ).first()
            if not production_order:
                raise ValidationError('生产订单不存在')
        
        # 检查工单是否存在（如果提供了）
        if data.get('work_order_id'):
            work_order = WorkOrder.query.filter_by(
                id=data['work_order_id'],
                is_deleted=False
            ).first()
            if not work_order:
                raise ValidationError('工单不存在')
        
        # 生成检验编号
        today = datetime.now().strftime('%Y%m%d')
        last_inspection = QualityInspection.query.filter(
            QualityInspection.inspection_number.like(f'QI{today}%')
        ).order_by(QualityInspection.inspection_number.desc()).first()
        
        if last_inspection:
            last_num = int(last_inspection.inspection_number[-4:])
            new_num = last_num + 1
        else:
            new_num = 1
        
        inspection_number = f'QI{today}{new_num:04d}'
        
        # 计算不合格数量
        total_quantity = data['total_quantity']
        qualified_quantity = data['qualified_quantity']
        rework_quantity = data.get('rework_quantity', 0)
        rejected_quantity = total_quantity - qualified_quantity - rework_quantity
        
        if rejected_quantity < 0:
            raise ValidationError('合格数量+返工数量不能超过总数量')
        
        # 确定检验结果
        pass_rate = (qualified_quantity / total_quantity) * 100
        if pass_rate >= 95:
            inspection_result = 'PASS'
        elif pass_rate >= 80:
            inspection_result = 'ACCEPT_WITH_ISSUES'
        else:
            inspection_result = 'FAIL'
        
        # 创建检验记录
        inspection = QualityInspection(
            inspection_number=inspection_number,
            inspection_type=data['inspection_type'],
            product_id=data.get('product_id'),
            material_id=data.get('material_id'),
            supplier_id=data.get('supplier_id'),
            production_order_id=data.get('production_order_id'),
            work_order_id=data.get('work_order_id'),
            batch_number=data.get('batch_number'),
            total_quantity=total_quantity,
            qualified_quantity=qualified_quantity,
            rework_quantity=rework_quantity,
            rejected_quantity=rejected_quantity,
            inspection_date=data.get('inspection_date', datetime.now().date()),
            inspector=data.get('inspector', get_current_user().full_name or get_current_user().username),
            inspection_result=inspection_result,
            remarks=data.get('remarks'),
            status=data.get('status', 'COMPLETED'),
            created_by=get_current_user().id
        )
        
        db.session.add(inspection)
        db.session.commit()
        
        # 如果检验失败，创建质量问题记录
        if inspection_result in ['FAIL', 'ACCEPT_WITH_ISSUES']:
            issue = QualityIssue(
                issue_number=f'QI{inspection_number}',
                issue_type='INSPECTION_FAILURE',
                product_id=data.get('product_id'),
                material_id=data.get('material_id'),
                supplier_id=data.get('supplier_id'),
                production_order_id=data.get('production_order_id'),
                work_order_id=data.get('work_order_id'),
                description=f'检验失败: {data.get("remarks", "未提供详情")}',
                severity='MEDIUM' if inspection_result == 'ACCEPT_WITH_ISSUES' else 'HIGH',
                status='OPEN',
                created_by=get_current_user().id
            )
            db.session.add(issue)
            db.session.commit()
        
        return jsonify({
            'success': True,
            'data': inspection.to_dict(),
            'message': '质量检验记录创建成功'
        }), 201
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '创建质量检验记录失败',
            'status_code': 500
        }), 500

@quality_bp.route('/inspections/<inspection_id>', methods=['PUT'])
@require_login
@require_permission('quality_manage')
@audit_log_decorator('UPDATE', 'QUALITY_INSPECTION')
def update_quality_inspection(inspection_id):
    """更新质量检验记录"""
    try:
        inspection = QualityInspection.query.filter_by(id=inspection_id, is_deleted=False).first()
        
        if not inspection:
            raise NotFoundError('质量检验记录不存在')
        
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 更新字段
        updatable_fields = [
            'total_quantity', 'qualified_quantity', 'rework_quantity',
            'inspection_date', 'inspector', 'remarks', 'status'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(inspection, field, data[field])
        
        # 重新计算不合格数量
        if 'total_quantity' in data or 'qualified_quantity' in data or 'rework_quantity' in data:
            total_quantity = data.get('total_quantity', inspection.total_quantity)
            qualified_quantity = data.get('qualified_quantity', inspection.qualified_quantity)
            rework_quantity = data.get('rework_quantity', inspection.rework_quantity)
            
            rejected_quantity = total_quantity - qualified_quantity - rework_quantity
            
            if rejected_quantity < 0:
                raise ValidationError('合格数量+返工数量不能超过总数量')
            
            inspection.rejected_quantity = rejected_quantity
            
            # 重新确定检验结果
            pass_rate = (qualified_quantity / total_quantity) * 100
            if pass_rate >= 95:
                inspection.inspection_result = 'PASS'
            elif pass_rate >= 80:
                inspection.inspection_result = 'ACCEPT_WITH_ISSUES'
            else:
                inspection.inspection_result = 'FAIL'
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': inspection.to_dict(),
            'message': '质量检验记录更新成功'
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': True,
            'message': '更新质量检验记录失败',
            'status_code': 500
        }), 500

@quality_bp.route('/issues', methods=['GET'])
@require_login
@require_permission('quality_view')
def get_quality_issues():
    """获取质量问题列表"""
    try:
        # 分页参数
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        per_page = min(per_page, 100)
        
        # 查询参数
        search = request.args.get('search', '')
        issue_type = request.args.get('issue_type', '')
        severity = request.args.get('severity', '')
        status = request.args.get('status', '')
        start_date = request.args.get('start_date', '')
        end_date = request.args.get('end_date', '')
        
        # 构建查询
        query = QualityIssue.query.filter_by(is_deleted=False)
        
        # 搜索条件
        if search:
            query = query.filter(
                or_(
                    QualityIssue.issue_number.ilike(f'%{search}%'),
                    QualityIssue.description.ilike(f'%{search}%')
                )
            )
        
        # 问题类型过滤
        if issue_type:
            query = query.filter(QualityIssue.issue_type == issue_type)
        
        # 严重程度过滤
        if severity:
            query = query.filter(QualityIssue.severity == severity)
        
        # 状态过滤
        if status:
            query = query.filter(QualityIssue.status == status)
        
        # 日期范围过滤
        if start_date:
            query = query.filter(QualityIssue.created_at >= start_date)
        if end_date:
            query = query.filter(QualityIssue.created_at <= end_date)
        
        # 排序（按创建时间降序）
        query = query.order_by(desc(QualityIssue.created_at))
        
        # 分页
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        # 获取问题数据
        issues = []
        for issue in pagination.items:
            issue_data = issue.to_dict()
            
            # 添加关联信息
            if issue.product:
                issue_data['product'] = issue.product.to_dict()
            
            if issue.material:
                issue_data['material'] = issue.material.to_dict()
            
            if issue.supplier:
                issue_data['supplier'] = issue.supplier.to_dict()
            
            if issue.production_order:
                issue_data['production_order'] = issue.production_order.to_dict()
            
            issues.append(issue_data)
        
        return jsonify({
            'success': True,
            'data': {
                'items': issues,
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
            'message': '获取质量问题列表失败',
            'status_code': 500
        }), 500

@quality_bp.route('/issues/<issue_id>', methods=['GET'])
@require_login
@require_permission('quality_view')
def get_quality_issue(issue_id):
    """获取质量问题详情"""
    try:
        issue = QualityIssue.query.filter_by(id=issue_id, is_deleted=False).first()
        
        if not issue:
            raise NotFoundError('质量问题不存在')
        
        issue_data = issue.to_dict()
        
        # 添加关联信息
        if issue.product:
            issue_data['product'] = issue.product.to_dict()
        
        if issue.material:
            issue_data['material'] = issue.material.to_dict()
        
        if issue.supplier:
            issue_data['supplier'] = issue.supplier.to_dict()
        
        if issue.work_order:
            issue_data['work_order'] = issue.work_order.to_dict()
        
        if issue.production_order:
            issue_data['production_order'] = issue.production_order.to_dict()
        
        # 获取关联的纠正措施
        corrective_actions = CorrectiveAction.query.filter_by(
            quality_issue_id=issue_id,
            is_deleted=False
        ).all()
        
        issue_data['corrective_actions'] = [ca.to_dict() for ca in corrective_actions]
        
        return jsonify({
            'success': True,
            'data': issue_data
        }), 200
        
    except NotFoundError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        return jsonify({
            'error': True,
            'message': '获取质量问题详情失败',
            'status_code': 500
        }), 500


@quality_bp.route('/statistics', methods=['GET'])
@require_login
@require_permission('quality_view')
def get_quality_statistics():
    """获取质量统计"""
    try:
        total = QualityInspection.query.filter_by(is_deleted=False).count()
        passed = QualityInspection.query.filter_by(is_deleted=False, inspection_result='PASS').count()
        failed = QualityInspection.query.filter_by(is_deleted=False, inspection_result='FAIL').count()
        pass_rate = round(passed / total * 100, 2) if total > 0 else 0

        type_stats = db.session.query(
            QualityInspection.inspection_type, func.count(QualityInspection.id)
        ).filter_by(is_deleted=False).group_by(QualityInspection.inspection_type).all()

        # 按缺陷类型统计（通过 QualityDefect 表）
        defect_stats = db.session.query(
            QualityDefect.defect_type, func.count(QualityDefect.id)
        ).group_by(QualityDefect.defect_type).all()

        return jsonify({
            'success': True,
            'data': {
                'total_inspections': total,
                'passed': passed,
                'failed': failed,
                'pass_rate': pass_rate,
                'by_type': {s: c for s, c in type_stats},
                'by_defect': {s: c for s, c in defect_stats}
            }
        }), 200

    except Exception as e:
        current_app.logger.error(f'get_quality_statistics error: {str(e)}')
        return jsonify({'error': True, 'message': '获取质量统计失败', 'status_code': 500}), 500