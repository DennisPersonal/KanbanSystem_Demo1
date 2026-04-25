"""
不良品AI分析模块
实现AI智能不良预分类、根因分析、改善建议等功能
"""

import json
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import numpy as np
from collections import Counter

logger = logging.getLogger(__name__)

class AIQualityAnalyzer:
    """AI质量分析器"""
    
    def __init__(self, knowledge_base_path: str = None):
        """
        初始化AI分析器
        
        Args:
            knowledge_base_path: 知识库文件路径
        """
        self.knowledge_base = self._load_knowledge_base(knowledge_base_path)
        self.history_patterns = {}
        
    def _load_knowledge_base(self, path: str) -> Dict:
        """加载AI知识库"""
        default_knowledge = {
            "material_problems": {
                "keywords": ["材质", "尺寸", "颜色", "硬度", "纯度", "成分", "批次"],
                "patterns": [
                    {"pattern": "材质不符", "confidence": 0.9, "solution": "检查供应商材质证明"},
                    {"pattern": "尺寸超差", "confidence": 0.85, "solution": "调整模具或工艺参数"},
                    {"pattern": "颜色偏差", "confidence": 0.8, "solution": "检查色母配比和混合均匀性"},
                    {"pattern": "硬度不足", "confidence": 0.75, "solution": "调整热处理工艺"},
                    {"pattern": "纯度不够", "confidence": 0.7, "solution": "加强来料检验"},
                ]
            },
            "process_problems": {
                "keywords": ["温度", "压力", "时间", "速度", "参数", "设置", "调整"],
                "patterns": [
                    {"pattern": "温度过高", "confidence": 0.9, "solution": "降低加热温度或缩短加热时间"},
                    {"pattern": "压力不足", "confidence": 0.85, "solution": "增加成型压力"},
                    {"pattern": "时间不够", "confidence": 0.8, "solution": "延长加工时间"},
                    {"pattern": "速度过快", "confidence": 0.75, "solution": "降低设备运行速度"},
                    {"pattern": "参数错误", "confidence": 0.7, "solution": "核对并修正工艺参数"},
                ]
            },
            "equipment_problems": {
                "keywords": ["设备", "机器", "模具", "刀具", "夹具", "仪器", "故障"],
                "patterns": [
                    {"pattern": "设备老化", "confidence": 0.9, "solution": "安排设备维护或更换"},
                    {"pattern": "模具磨损", "confidence": 0.85, "solution": "修模或更换模具"},
                    {"pattern": "刀具钝化", "confidence": 0.8, "solution": "更换刀具"},
                    {"pattern": "夹具松动", "confidence": 0.75, "solution": "紧固或更换夹具"},
                    {"pattern": "仪器不准", "confidence": 0.7, "solution": "校准检测仪器"},
                ]
            },
            "human_problems": {
                "keywords": ["操作", "技能", "培训", "疏忽", "疲劳", "注意力", "规范"],
                "patterns": [
                    {"pattern": "操作不当", "confidence": 0.9, "solution": "加强操作培训"},
                    {"pattern": "技能不足", "confidence": 0.85, "solution": "安排技能培训"},
                    {"pattern": "疏忽大意", "confidence": 0.8, "solution": "加强质量意识教育"},
                    {"pattern": "疲劳作业", "confidence": 0.75, "solution": "调整工作安排"},
                    {"pattern": "未按规范", "confidence": 0.7, "solution": "严格执行作业指导书"},
                ]
            },
            "environment_problems": {
                "keywords": ["温度", "湿度", "清洁", "照明", "振动", "噪音", "环境"],
                "patterns": [
                    {"pattern": "温度不适", "confidence": 0.9, "solution": "控制环境温度"},
                    {"pattern": "湿度过高", "confidence": 0.85, "solution": "控制环境湿度"},
                    {"pattern": "清洁不够", "confidence": 0.8, "solution": "加强现场5S管理"},
                    {"pattern": "照明不足", "confidence": 0.75, "solution": "改善照明条件"},
                    {"pattern": "振动影响", "confidence": 0.7, "solution": "隔离振动源"},
                ]
            }
        }
        
        if path:
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    custom_knowledge = json.load(f)
                    # 合并知识库
                    default_knowledge.update(custom_knowledge)
            except Exception as e:
                logger.warning(f"加载自定义知识库失败: {e}")
        
        return default_knowledge
    
    def analyze_defect(self, defect_data: Dict) -> Dict:
        """
        AI分析不良品
        
        Args:
            defect_data: 不良品数据，包含：
                - description: 不良描述
                - defect_type: 不良类型
                - location: 不良位置
                - images: 图片数据（如果有）
                - material_code: 物料编码
                - batch_number: 批次号
                - production_line: 生产线
                - operator: 操作员
                - equipment: 设备
            
        Returns:
            AI分析结果
        """
        try:
            # 提取文本特征
            text_features = self._extract_features(defect_data)
            
            # 模式匹配
            matched_patterns = self._pattern_matching(text_features)
            
            # 历史数据分析
            historical_insights = self._analyze_history(defect_data)
            
            # 根因分析
            root_causes = self._analyze_root_causes(matched_patterns, historical_insights)
            
            # 生成改善建议
            recommendations = self._generate_recommendations(root_causes)
            
            # 风险评估
            risk_assessment = self._assess_risk(defect_data, root_causes)
            
            # 构建分析报告
            analysis_report = {
                "success": True,
                "analysis_id": f"AI-{datetime.now().strftime('%Y%m%d%H%M%S')}",
                "timestamp": datetime.now().isoformat(),
                "defect_summary": {
                    "description": defect_data.get('description', ''),
                    "type": defect_data.get('defect_type', ''),
                    "location": defect_data.get('location', ''),
                },
                "pattern_matching": matched_patterns,
                "root_cause_analysis": root_causes,
                "historical_insights": historical_insights,
                "recommendations": recommendations,
                "risk_assessment": risk_assessment,
                "confidence_score": self._calculate_confidence(matched_patterns, root_causes),
                "next_steps": self._suggest_next_steps(risk_assessment, recommendations)
            }
            
            logger.info(f"AI分析完成: {analysis_report['analysis_id']}")
            return analysis_report
            
        except Exception as e:
            logger.error(f"AI分析失败: {e}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }
    
    def _extract_features(self, defect_data: Dict) -> Dict:
        """提取文本特征"""
        description = defect_data.get('description', '').lower()
        defect_type = defect_data.get('defect_type', '').lower()
        location = defect_data.get('location', '').lower()
        
        # 合并所有文本
        full_text = f"{description} {defect_type} {location}"
        
        # 提取关键词
        keywords = []
        for category, category_data in self.knowledge_base.items():
            for keyword in category_data.get('keywords', []):
                if keyword in full_text:
                    keywords.append({
                        "keyword": keyword,
                        "category": category,
                        "count": full_text.count(keyword)
                    })
        
        # 提取数字特征（如果有）
        numbers = [float(s) for s in full_text.split() if self._is_number(s)]
        
        return {
            "text": full_text,
            "keywords": keywords,
            "numbers": numbers,
            "word_count": len(full_text.split()),
            "has_images": 'images' in defect_data and defect_data['images'],
            "has_material": 'material_code' in defect_data,
            "has_batch": 'batch_number' in defect_data,
        }
    
    def _pattern_matching(self, features: Dict) -> List[Dict]:
        """模式匹配"""
        matched_patterns = []
        text = features['text']
        
        for category, category_data in self.knowledge_base.items():
            patterns = category_data.get('patterns', [])
            for pattern_info in patterns:
                pattern = pattern_info['pattern']
                if pattern in text:
                    matched_patterns.append({
                        "category": category,
                        "pattern": pattern,
                        "confidence": pattern_info['confidence'],
                        "solution": pattern_info['solution'],
                        "matched_text": text[text.find(pattern):text.find(pattern)+len(pattern)+20] if pattern in text else ""
                    })
        
        # 按置信度排序
        matched_patterns.sort(key=lambda x: x['confidence'], reverse=True)
        
        return matched_patterns
    
    def _analyze_history(self, defect_data: Dict) -> Dict:
        """分析历史数据"""
        # 这里应该连接数据库查询历史数据
        # 暂时返回模拟数据
        
        material_code = defect_data.get('material_code')
        production_line = defect_data.get('production_line')
        
        historical_insights = {
            "similar_defects": 0,
            "trend": "stable",
            "recurrence_rate": 0.0,
            "common_causes": [],
            "effective_solutions": []
        }
        
        # 模拟历史数据分析
        if material_code:
            historical_insights["similar_defects"] = np.random.randint(0, 10)
            historical_insights["recurrence_rate"] = np.random.random() * 0.5
            
            if historical_insights["similar_defects"] > 5:
                historical_insights["trend"] = "increasing"
                historical_insights["common_causes"] = ["物料问题", "工艺参数"]
                historical_insights["effective_solutions"] = ["加强来料检验", "优化工艺参数"]
            elif historical_insights["similar_defects"] > 2:
                historical_insights["trend"] = "stable"
            else:
                historical_insights["trend"] = "decreasing"
        
        return historical_insights
    
    def _analyze_root_causes(self, matched_patterns: List[Dict], historical_insights: Dict) -> List[Dict]:
        """根因分析"""
        root_causes = []
        
        # 从匹配模式中提取根因
        for pattern in matched_patterns[:3]:  # 取前3个最匹配的模式
            root_causes.append({
                "cause": pattern["pattern"],
                "category": pattern["category"],
                "confidence": pattern["confidence"],
                "evidence": pattern["matched_text"],
                "type": "pattern_based"
            })
        
        # 从历史数据中提取根因
        if historical_insights.get("common_causes"):
            for cause in historical_insights["common_causes"][:2]:
                root_causes.append({
                    "cause": cause,
                    "category": self._map_cause_to_category(cause),
                    "confidence": 0.7,
                    "evidence": "historical_pattern",
                    "type": "history_based"
                })
        
        # 去重并排序
        unique_causes = []
        seen_causes = set()
        for cause in root_causes:
            cause_key = cause["cause"]
            if cause_key not in seen_causes:
                seen_causes.add(cause_key)
                unique_causes.append(cause)
        
        unique_causes.sort(key=lambda x: x['confidence'], reverse=True)
        
        return unique_causes[:5]  # 返回前5个根因
    
    def _generate_recommendations(self, root_causes: List[Dict]) -> List[Dict]:
        """生成改善建议"""
        recommendations = []
        
        for cause in root_causes:
            # 根据根因类别生成建议
            category = cause["category"]
            
            if category == "material_problems":
                recommendations.append({
                    "action": "加强来料检验",
                    "priority": "high",
                    "responsible": "质检部门",
                    "timeline": "立即",
                    "expected_effect": "减少物料问题"
                })
                recommendations.append({
                    "action": "与供应商沟通",
                    "priority": "medium",
                    "responsible": "采购部门",
                    "timeline": "3天内",
                    "expected_effect": "改善物料质量"
                })
                
            elif category == "process_problems":
                recommendations.append({
                    "action": "优化工艺参数",
                    "priority": "high",
                    "responsible": "工艺工程",
                    "timeline": "立即",
                    "expected_effect": "稳定生产过程"
                })
                recommendations.append({
                    "action": "更新作业指导书",
                    "priority": "medium",
                    "responsible": "生产部门",
                    "timeline": "1周内",
                    "expected_effect": "规范操作"
                })
                
            elif category == "equipment_problems":
                recommendations.append({
                    "action": "设备维护保养",
                    "priority": "high",
                    "responsible": "设备部门",
                    "timeline": "立即",
                    "expected_effect": "恢复设备精度"
                })
                
            elif category == "human_problems":
                recommendations.append({
                    "action": "操作培训",
                    "priority": "high",
                    "responsible": "人力资源",
                    "timeline": "1周内",
                    "expected_effect": "提升操作技能"
                })
                
            elif category == "environment_problems":
                recommendations.append({
                    "action": "改善工作环境",
                    "priority": "medium",
                    "responsible": "行政部门",
                    "timeline": "2周内",
                    "expected_effect": "减少环境因素影响"
                })
        
        # 去重
        unique_recommendations = []
        seen_actions = set()
        for rec in recommendations:
            if rec["action"] not in seen_actions:
                seen_actions.add(rec["action"])
                unique_recommendations.append(rec)
        
        return unique_recommendations[:5]  # 返回前5个建议
    
    def _assess_risk(self, defect_data: Dict, root_causes: List[Dict]) -> Dict:
        """风险评估"""
        risk_score = 0
        
        # 根据根因数量评分
        risk_score += len(root_causes) * 10
        
        # 根据根因置信度评分
        for cause in root_causes:
            risk_score += cause["confidence"] * 20
        
        # 根据历史趋势评分
        material_code = defect_data.get('material_code')
        if material_code:
            # 模拟风险评分
            risk_score += np.random.randint(0, 30)
        
        # 确定风险等级
        if risk_score >= 80:
            risk_level = "critical"
        elif risk_score >= 60:
            risk_level = "high"
        elif risk_score >= 40:
            risk_level = "medium"
        else:
            risk_level = "low"
        
        return {
            "score": risk_score,
            "level": risk_level,
            "factors": [
                f"发现{len(root_causes)}个潜在根因",
                f"最高置信度: {max([c['confidence'] for c in root_causes]) if root_causes else 0:.2f}",
                "需要立即分析处理" if risk_level in ["critical", "high"] else "可安排后续处理"
            ]
        }
    
    def _calculate_confidence(self, matched_patterns: List[Dict], root_causes: List[Dict]) -> float:
        """计算分析置信度"""
        if not matched_patterns and not root_causes:
            return 0.0
        
        pattern_confidence = sum(p['confidence'] for p in matched_patterns) / max(len(matched_patterns), 1)
        cause_confidence = sum(c['confidence'] for c in root_causes) / max(len(root_causes), 1)
        
        # 加权平均
        total_confidence = (pattern_confidence * 0.6 + cause_confidence * 0.4) * 100
        
        return min(total_confidence, 100.0)
    
    def _suggest_next_steps(self, risk_assessment: Dict, recommendations: List[Dict]) -> List[str]:
        """建议下一步行动"""
        next_steps = []
        risk_level = risk_assessment.get('level', 'low')
        
        if risk_level in ["critical", "high"]:
            next_steps.extend([
                "立即停止相关生产批次",
                "召开紧急质量会议",
                "实施临时对策",
                "跟踪改善效果"
            ])
        elif risk_level == "medium":
            next_steps.extend([
                "安排根本原因分析",
                "制定改善计划",
                "培训相关人员",
                "定期检查效果"
            ])
        else:
            next_steps.extend([
                "记录分析结果",
                "监控类似问题",
                "定期回顾分析"
            ])
        
        # 添加具体建议
        for rec in recommendations[:2]:
            if rec["priority"] == "high":
                next_steps.append(f"优先执行: {rec['action']}")
        
        return next_steps
    
    def _map_cause_to_category(self, cause: str) -> str:
        """将原因映射到类别"""
        cause_lower = cause.lower()
        
        if any(keyword in cause_lower for keyword in ["物料", "材料", "来料"]):
            return "material_problems"
        elif any(keyword in cause_lower for keyword in ["工艺", "参数", "温度", "压力"]):
            return "process_problems"
        elif any(keyword in cause_lower for keyword in ["设备", "机器", "模具", "刀具"]):
            return "equipment_problems"
        elif any(keyword in cause_lower for keyword in ["操作", "人员", "技能", "培训"]):
            return "human_problems"
        elif any(keyword in cause_lower for keyword in ["环境", "温度", "湿度", "清洁"]):
            return "environment_problems"
        else:
            return "unknown"
    
    def _is_number(self, s: str) -> bool:
        """检查字符串是否为数字"""
        try:
            float(s)
            return True
        except ValueError:
            return False
    
    def batch_analyze(self, defect_list: List[Dict]) -> Dict:
        """
        批量分析不良品
        
        Args:
            defect_list: 不良品数据列表
            
        Returns:
            批量分析结果
        """
        try:
            results = []
            for defect_data in defect_list:
                result = self.analyze_defect(defect_data)
                results.append(result)
            
            # 汇总分析
            summary = self._summarize_batch_analysis(results)
            
            return {
                "success": True,
                "total_defects": len(results),
                "individual_results": results,
                "summary": summary,
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"批量分析失败: {e}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }
    
    def _summarize_batch_analysis(self, results: List[Dict]) -> Dict:
        """汇总批量分析结果"""
        if not results:
            return {}
        
        # 统计根因类别
        cause_categories = []
        risk_levels = []
        confidence_scores = []
        
        for result in results:
            if result.get('success'):
                for cause in result.get('root_cause_analysis', []):
                    cause_categories.append(cause.get('category', 'unknown'))
                
                risk_levels.append(result.get('risk_assessment', {}).get('level', 'low'))
                confidence_scores.append(result.get('confidence_score', 0))
        
        # 计算统计信息
        category_counter = Counter(cause_categories)
        risk_counter = Counter(risk_levels)
        
        return {
            "total_analyzed": len(results),
            "successful_analysis": sum(1 for r in results if r.get('success')),
            "top_cause_categories": category_counter.most_common(3),
            "risk_distribution": dict(risk_counter),
            "avg_confidence": sum(confidence_scores) / len(confidence_scores) if confidence_scores else 0,
            "most_common_recommendations": self._extract_common_recommendations(results)
        }
    
    def _extract_common_recommendations(self, results: List[Dict]) -> List[str]:
        """提取常见建议"""
        all_recommendations = []
        
        for result in results:
            if result.get('success'):
                for rec in result.get('recommendations', []):
                    all_recommendations.append(rec.get('action', ''))
        
        # 统计最常见的建议
        recommendation_counter = Counter(all_recommendations)
        return [rec for rec, _ in recommendation_counter.most_common(5)]


# 使用示例
if __name__ == "__main__":
    # 创建AI分析器
    analyzer = AIQualityAnalyzer()
    
    # 测试数据
    test_defect = {
        "description": "产品表面有划痕，尺寸偏大0.5mm，颜色与标准有差异",
        "defect_type": "外观不良",
        "location": "产品正面",
        "material_code": "MAT-001",
        "batch_number": "BATCH-20240423-001",
        "production_line": "生产线A",
        "operator": "张三",
        "equipment": "注塑机-01"
    }
    
    # 执行分析
    result = analyzer.analyze_defect(test_defect)
    
    print("AI分析结果:")
    print(json.dumps(result, ensure_ascii=False, indent=2))