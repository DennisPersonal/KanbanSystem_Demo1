"""
AI分析API路由
提供不良品AI分析、预测、建议等功能
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
import logging

from app.utils.ai_analyzer import AIQualityAnalyzer
from app.utils.errors import ValidationError, APIError
from app.models import QualityDefect, ProductionOrder, Material
from app import db

ai_bp = Blueprint('ai_analysis', __name__)
logger = logging.getLogger(__name__)

# 创建AI分析器实例
ai_analyzer = AIQualityAnalyzer()


@ai_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze():
    """通用AI分析接口"""
    try:
        data = request.get_json()
        if not data:
            raise ValidationError('请求体不能为空')

        analysis_type = data.get('type', 'general')

        if analysis_type == 'quality':
            result = ai_analyzer.analyze_defect(data.get('data', {}))
        elif analysis_type == 'predictive':
            result = ai_analyzer.predictive_analysis(data.get('data', {}))
        else:
            result = {'message': f'分析类型 {analysis_type} 的通用分析', 'data': data.get('data', {})}

        return jsonify({
            'success': True,
            'data': result
        }), 200

    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        logger.error(f'analyze error: {str(e)}')
        return jsonify({
            'error': True,
            'message': 'AI分析失败',
            'status_code': 500
        }), 500


@ai_bp.route('/defect-analysis', methods=['POST'])
@jwt_required()
def analyze_defect():
    """
    AI分析单个不良品
    POST /api/v1/ai/defect-analysis
    {
        "defect_id": 123,  # 可选，如果提供则从数据库读取
        "description": "不良描述",
        "defect_type": "不良类型",
        "location": "不良位置",
        "images": ["base64图片数据"],  # 可选
        "material_code": "物料编码",
        "batch_number": "批次号",
        "production_line": "生产线",
        "operator": "操作员",
        "equipment": "设备"
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        # 如果有defect_id，从数据库读取数据
        defect_id = data.get('defect_id')
        if defect_id:
            defect = QualityDefect.query.get(defect_id)
            if not defect:
                raise ValidationError(f'不良品记录不存在: {defect_id}')
            
            defect_data = {
                "description": defect.description,
                "defect_type": defect.defect_type,
                "location": defect.location,
                "material_code": defect.material_code,
                "batch_number": defect.batch_number,
                "production_line": defect.production_line,
                "operator": defect.operator,
                "equipment": defect.equipment,
                "created_at": defect.created_at.isoformat() if defect.created_at else None
            }
        else:
            # 使用请求中的数据
            defect_data = {
                "description": data.get('description', ''),
                "defect_type": data.get('defect_type', ''),
                "location": data.get('location', ''),
                "images": data.get('images', []),
                "material_code": data.get('material_code'),
                "batch_number": data.get('batch_number'),
                "production_line": data.get('production_line'),
                "operator": data.get('operator'),
                "equipment": data.get('equipment')
            }
        
        # 验证必需字段
        if not defect_data['description']:
            raise ValidationError('不良描述不能为空')
        
        # 执行AI分析
        analysis_result = ai_analyzer.analyze_defect(defect_data)
        
        if not analysis_result.get('success'):
            raise APIError('AI分析失败', status_code=500)
        
        # 保存分析结果到数据库（可选）
        if defect_id:
            try:
                defect.ai_analysis_result = analysis_result
                defect.ai_analysis_time = db.func.now()
                db.session.commit()
                logger.info(f"AI分析结果已保存到不良品记录: {defect_id}")
            except Exception as e:
                logger.warning(f"保存AI分析结果失败: {e}")
                # 不中断流程，继续返回分析结果
        
        return jsonify({
            'success': True,
            'data': analysis_result
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        logger.error(f'AI分析异常: {e}')
        return jsonify({
            'success': False,
            'error': '服务器内部错误',
            'message': str(e)
        }), 500

@ai_bp.route('/batch-analysis', methods=['POST'])
@jwt_required()
def batch_analyze():
    """
    批量分析不良品
    POST /api/v1/ai/batch-analysis
    {
        "defect_ids": [123, 124, 125],  # 不良品ID列表
        "time_range": {
            "start": "2024-01-01",
            "end": "2024-04-23"
        },
        "filters": {
            "material_code": "MAT-001",
            "production_line": "生产线A",
            "defect_type": "外观不良"
        }
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        defect_ids = data.get('defect_ids', [])
        time_range = data.get('time_range', {})
        filters = data.get('filters', {})
        
        # 构建查询
        query = QualityDefect.query
        
        # 应用ID过滤
        if defect_ids:
            query = query.filter(QualityDefect.id.in_(defect_ids))
        
        # 应用时间范围过滤
        if time_range.get('start'):
            query = query.filter(QualityDefect.created_at >= time_range['start'])
        if time_range.get('end'):
            query = query.filter(QualityDefect.created_at <= time_range['end'])
        
        # 应用其他过滤条件
        if filters.get('material_code'):
            query = query.filter(QualityDefect.material_code == filters['material_code'])
        if filters.get('production_line'):
            query = query.filter(QualityDefect.production_line == filters['production_line'])
        if filters.get('defect_type'):
            query = query.filter(QualityDefect.defect_type == filters['defect_type'])
        
        # 执行查询
        defects = query.limit(100).all()  # 限制最多100条
        
        if not defects:
            return jsonify({
                'success': True,
                'data': {
                    'message': '没有找到符合条件的不良品记录',
                    'total_defects': 0,
                    'analysis_results': []
                }
            }), 200
        
        # 准备分析数据
        defect_data_list = []
        for defect in defects:
            defect_data = {
                "description": defect.description,
                "defect_type": defect.defect_type,
                "location": defect.location,
                "material_code": defect.material_code,
                "batch_number": defect.batch_number,
                "production_line": defect.production_line,
                "operator": defect.operator,
                "equipment": defect.equipment,
                "created_at": defect.created_at.isoformat() if defect.created_at else None
            }
            defect_data_list.append(defect_data)
        
        # 执行批量分析
        batch_result = ai_analyzer.batch_analyze(defect_data_list)
        
        if not batch_result.get('success'):
            raise APIError('批量分析失败', status_code=500)
        
        return jsonify({
            'success': True,
            'data': batch_result
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        logger.error(f'批量分析异常: {e}')
        return jsonify({
            'success': False,
            'error': '服务器内部错误',
            'message': str(e)
        }), 500

@ai_bp.route('/predictive-analysis', methods=['POST'])
@jwt_required()
def predictive_analysis():
    """
    预测性分析 - 预测潜在质量问题
    POST /api/v1/ai/predictive-analysis
    {
        "production_line": "生产线A",
        "material_code": "MAT-001",
        "equipment": "设备-01",
        "time_period": "7d",  # 7天, 30d, 90d
        "confidence_threshold": 0.7
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        production_line = data.get('production_line')
        material_code = data.get('material_code')
        equipment = data.get('equipment')
        time_period = data.get('time_period', '7d')
        confidence_threshold = data.get('confidence_threshold', 0.7)
        
        # 构建查询条件
        query_conditions = {}
        if production_line:
            query_conditions['production_line'] = production_line
        if material_code:
            query_conditions['material_code'] = material_code
        if equipment:
            query_conditions['equipment'] = equipment
        
        # 计算时间范围
        from datetime import datetime, timedelta
        if time_period == '7d':
            days = 7
        elif time_period == '30d':
            days = 30
        elif time_period == '90d':
            days = 90
        else:
            days = 7
        
        start_date = datetime.now() - timedelta(days=days)
        
        # 查询历史数据
        query = QualityDefect.query.filter(
            QualityDefect.created_at >= start_date
        )
        
        for key, value in query_conditions.items():
            if value:
                query = query.filter(getattr(QualityDefect, key) == value)
        
        historical_defects = query.all()
        
        if not historical_defects:
            return jsonify({
                'success': True,
                'data': {
                    'message': '没有找到历史不良品数据',
                    'predictions': [],
                    'risk_level': 'low'
                }
            }), 200
        
        # 分析历史数据模式
        defect_types = {}
        materials = {}
        operators = {}
        
        for defect in historical_defects:
            # 统计不良类型
            defect_type = defect.defect_type
            defect_types[defect_type] = defect_types.get(defect_type, 0) + 1
            
            # 统计物料
            material = defect.material_code
            if material:
                materials[material] = materials.get(material, 0) + 1
            
            # 统计操作员
            operator = defect.operator
            if operator:
                operators[operator] = operators.get(operator, 0) + 1
        
        # 生成预测
        predictions = []
        
        # 基于不良类型频率的预测
        total_defects = len(historical_defects)
        for defect_type, count in defect_types.items():
            frequency = count / total_defects
            if frequency >= confidence_threshold:
                predictions.append({
                    'type': 'defect_pattern',
                    'description': f'预测可能出现 {defect_type} 问题',
                    'confidence': frequency,
                    'reason': f'历史出现频率: {frequency:.1%}',
                    'suggestion': '加强相关工序的质量控制'
                })
        
        # 基于物料的预测
        for material, count in materials.items():
            frequency = count / total_defects
            if frequency >= confidence_threshold:
                predictions.append({
                    'type': 'material_risk',
                    'description': f'物料 {material} 可能存在质量问题',
                    'confidence': frequency,
                    'reason': f'与该物料相关的不良品占比: {frequency:.1%}',
                    'suggestion': '加强该物料的来料检验'
                })
        
        # 基于操作员的预测
        for operator, count in operators.items():
            frequency = count / total_defects
            if frequency >= confidence_threshold * 1.5:  # 更高的阈值
                predictions.append({
                    'type': 'operator_training',
                    'description': f'操作员 {operator} 可能需要额外培训',
                    'confidence': frequency,
                    'reason': f'该操作员相关的不良品占比: {frequency:.1%}',
                    'suggestion': '安排操作技能培训'
                })
        
        # 计算总体风险等级
        if predictions:
            avg_confidence = sum(p['confidence'] for p in predictions) / len(predictions)
            if avg_confidence >= 0.8:
                risk_level = 'high'
            elif avg_confidence >= 0.6:
                risk_level = 'medium'
            else:
                risk_level = 'low'
        else:
            risk_level = 'low'
        
        # 按置信度排序
        predictions.sort(key=lambda x: x['confidence'], reverse=True)
        
        return jsonify({
            'success': True,
            'data': {
                'analysis_period': f'{days}天',
                'total_historical_defects': total_defects,
                'predictions': predictions[:10],  # 返回前10个预测
                'risk_level': risk_level,
                'recommendations': self._generate_predictive_recommendations(predictions, risk_level)
            }
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        logger.error(f'预测性分析异常: {e}')
        return jsonify({
            'success': False,
            'error': '服务器内部错误',
            'message': str(e)
        }), 500
    
    def _generate_predictive_recommendations(self, predictions, risk_level):
        """生成预测性建议"""
        recommendations = []
        
        if risk_level == 'high':
            recommendations.extend([
                '立即安排预防性维护',
                '加强相关工序的巡检频率',
                '准备应急预案',
                '召开质量预警会议'
            ])
        elif risk_level == 'medium':
            recommendations.extend([
                '增加抽样检验频率',
                '监控关键工艺参数',
                '安排操作员培训',
                '定期检查设备状态'
            ])
        else:
            recommendations.extend([
                '保持正常质量控制',
                '定期回顾质量数据',
                '持续改进工艺流程'
            ])
        
        # 添加具体预测相关的建议
        for prediction in predictions[:3]:
            if prediction['confidence'] >= 0.7:
                recommendations.append(f"关注: {prediction['description']}")
        
        return recommendations

@ai_bp.route('/improvement-suggestions', methods=['POST'])
@jwt_required()
def improvement_suggestions():
    """
    获取改善建议
    POST /api/v1/ai/improvement-suggestions
    {
        "problem_area": "quality",  # quality, efficiency, cost, safety
        "constraints": {
            "budget": "medium",  # low, medium, high
            "timeline": "short",  # short, medium, long
            "resources": "limited"  # limited, adequate, abundant
        },
        "focus_areas": ["外观质量", "生产效率", "成本控制"]
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            raise ValidationError('请求体不能为空')
        
        problem_area = data.get('problem_area', 'quality')
        constraints = data.get('constraints', {})
        focus_areas = data.get('focus_areas', [])
        
        # 知识库中的改善建议
        improvement_knowledge = {
            'quality': {
                'low_budget': [
                    '加强员工质量意识培训',
                    '优化作业指导书',
                    '实施5S现场管理',
                    '建立质量检查清单'
                ],
                'medium_budget': [
                    '引入统计过程控制(SPC)',
                    '升级检测设备',
                    '实施防错装置',
                    '开展质量改进小组活动'
                ],
                'high_budget': [
                    '引入自动化检测系统',
                    '实施全面质量管理(TQM)',
                    '建立质量追溯系统',
                    '引入六西格玛管理'
                ]
            },
            'efficiency': {
                'low_budget': [
                    '优化作业流程',
                    '实施标准化作业',
                    '减少不必要的移动',
                    '平衡生产线'
                ],
                'medium_budget': [
                    '引入精益生产工具',
                    '升级关键设备',
                    '实施快速换模(SMED)',
                    '优化物料配送'
                ],
                'high_budget': [
                    '引入智能制造系统',
                    '实施自动化生产线',
                    '建立生产执行系统(MES)',
                    '引入物联网监控'
                ]
            },
            'cost': {
                'low_budget': [
                    '减少物料浪费',
                    '优化能源使用',
                    '实施库存控制',
                    '开展成本意识培训'
                ],
                'medium_budget': [
                    '优化供应链管理',
                    '实施价值工程',
                    '引入成本核算系统',
                    '开展供应商协同'
                ],
                'high_budget': [
                    '实施全面成本管理',
                    '引入高级计划排程(APS)',
                    '建立成本控制中心',
                    '实施数字化供应链'
                ]
            },
            'safety': {
                'low_budget': [
                    '加强安全培训',
                    '完善安全标识',
                    '实施安全检查',
                    '建立安全操作规程'
                ],
                'medium_budget': [
                    '升级安全防护装置',
                    '实施安全风险评估',
                    '建立安全管理系统',
                    '开展安全文化活动'
                ],
                'high_budget': [
                    '引入智能安全监控',
                    '实施本质安全设计',
                    '建立安全预警系统',
                    '引入职业健康管理系统'
                ]
            }
        }
        
        # 根据约束选择建议
        budget = constraints.get('budget', 'medium')
        timeline = constraints.get('timeline', 'short')
        resources = constraints.get('resources', 'adequate')
        
        # 获取基础建议
        area_knowledge = improvement_knowledge.get(problem_area, improvement_knowledge['quality'])
        suggestions = area_knowledge.get(budget, area_knowledge['medium_budget'])
        
        # 根据时间线调整
        if timeline == 'short':
            suggestions = [s for s in suggestions if '培训' in s or '优化' in s or '实施' in s][:5]
        elif timeline == 'long':
            suggestions = [s for s in suggestions if '系统' in s or '建立' in s or '引入' in s][:5]
        
        # 根据资源调整
        if resources == 'limited':
            suggestions = [s for s in suggestions if '培训' in s or '优化' in s or '减少' in s][:5]
        
        # 添加焦点区域相关建议
        focus_suggestions = []
        for focus in focus_areas:
            if '质量' in focus:
                focus_suggestions.extend([
                    '实施质量功能展开(QFD)',
                    '建立质量门控制点',
                    '开展质量圈活动'
                ])
            elif '效率' in focus:
                focus_suggestions.extend([
                    '实施单件流生产',
                    '优化设备综合效率(OEE)',
                    '减少七大浪费'
                ])
            elif '成本' in focus:
                focus_suggestions.extend([
                    '实施目标成本管理',
                    '开展价值分析',
                    '优化采购策略'
                ])
        
        # 合并建议
        all_suggestions = suggestions + focus_suggestions[:3]
        
        # 去重
        unique_suggestions = []
        seen = set()
        for suggestion in all_suggestions:
            if suggestion not in seen:
                seen.add(suggestion)
                unique_suggestions.append(suggestion)
        
        return jsonify({
            'success': True,
            'data': {
                'problem_area': problem_area,
                'constraints': constraints,
                'focus_areas': focus_areas,
                'suggestions': unique_suggestions[:10],  # 返回前10个建议
                'implementation_priority': self._prioritize_suggestions(unique_suggestions, constraints)
            }
        }), 200
        
    except ValidationError as e:
        return jsonify(e.to_dict()), e.status_code
    except Exception as e:
        logger.error(f'改善建议生成异常: {e}')
        return jsonify({
            'success': False,
            'error': '服务器内部错误',
            'message': str(e)
        }), 500
    
    def _prioritize_suggestions(self, suggestions, constraints):
        """为建议设置优先级"""
        priorities = []
        
        for i, suggestion in enumerate(suggestions[:5]):
            # 根据建议类型设置优先级
            if any(keyword in suggestion for keyword in ['培训', '优化', '减少']):
                priority = 'high'  # 低成本快速见效
                timeline = 'short_term'
            elif any(keyword in suggestion for keyword in ['实施', '升级', '建立']):
                priority = 'medium'
                timeline = 'medium_term'
            else:
                priority = 'low'
                timeline = 'long_term'
            
            priorities.append({
                'suggestion': suggestion,
                'priority': priority,
                'timeline': timeline,
                'estimated_impact': 'high' if priority == 'high' else 'medium',
                'resource_requirements': constraints.get('resources', 'adequate')
            })
        
        return priorities

@ai_bp.route('/health', methods=['GET'])
def health_check():
    """AI服务健康检查"""
    try:
        # 测试AI分析器
        test_data = {
            "description": "测试不良品",
            "defect_type": "测试类型",
            "location": "测试位置"
        }
        
        result = ai_analyzer.analyze_defect(test_data)
        
        return jsonify({
            'success': True,
            'data': {
                'service': 'ai_quality_analysis',
                'status': 'healthy',
                'version': '1.0.0',
                'capabilities': [
                    '单个不良品分析',
                    '批量不良品分析',
                    '预测性质量分析',
                    '改善建议生成'
                ],
                'test_result': 'analysis_completed' if result.get('success') else 'analysis_failed'
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'AI服务异常',
            'message': str(e)
        }), 500