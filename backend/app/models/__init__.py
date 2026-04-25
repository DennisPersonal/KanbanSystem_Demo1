"""
数据库模型
"""
from .base import BaseModel

# 需要db对象
from .. import db

# 导入所有模型
from .user import User, Role, Permission, UserSession, AuditLog
from .product import Product, ProductBOM, ProductProcess, ProductTest
from .material import Material, MaterialCategory, MaterialSupplier
from .supplier import Supplier, SupplierRating, SupplierMaterial
from .inventory import Warehouse, StorageLocation, InventoryTransaction, StockLevel
from .production import ProductionOrder, WorkOrder, WorkOrderStep, ProductionLine
from .quality import QualityInspection, QualityDefect, QualityStandard, TestRecord, QualityIssue
from .shipment import Shipment, ShipmentItem, ShipmentPlan, LogisticsInfo, Customer

__all__ = [
    'BaseModel',
    'User', 'Role', 'Permission', 'UserSession', 'AuditLog',
    'Product', 'ProductBOM', 'ProductProcess', 'ProductTest',
    'Material', 'MaterialCategory', 'MaterialSupplier',
    'Supplier', 'SupplierRating', 'SupplierMaterial',
    'Warehouse', 'StorageLocation', 'InventoryTransaction', 'StockLevel',
    'ProductionOrder', 'WorkOrder', 'WorkOrderStep', 'ProductionLine',
    'QualityInspection', 'QualityDefect', 'QualityStandard', 'TestRecord', 'QualityIssue',
    'Shipment', 'ShipmentItem', 'ShipmentPlan', 'LogisticsInfo', 'Customer'
]

# 确保所有表都注册到metadata
for cls in __all__:
    if hasattr(cls, '__table__'):
        cls.__table__.tometadata(db.metadata)