"""
数据库初始化脚本
创建测试数据和默认基础数据
"""

import sys
import os
import random
from datetime import datetime, timedelta

# 添加项目路径
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
backend_dir = os.path.join(project_root, 'backend')
sys.path.insert(0, project_root)
sys.path.insert(0, backend_dir)

from app import create_app
from app import db
from app.models import (
    User, Role, Permission, UserSession, AuditLog,
    Product, ProductBOM, ProductProcess, ProductTest,
    Material, MaterialCategory, MaterialSupplier,
    Supplier, SupplierRating, SupplierMaterial,
    Warehouse, StorageLocation, InventoryTransaction, StockLevel,
    ProductionOrder, WorkOrder, WorkOrderStep, ProductionLine,
    QualityInspection, QualityDefect, QualityStandard, TestRecord, QualityIssue,
    Shipment, ShipmentItem, ShipmentPlan, LogisticsInfo, Customer
)



def init_database():
    """初始化数据库"""
    app = create_app()
    
    with app.app_context():
        print("=" * 60)
        print("MES 系统 - 数据库初始化")
        print("=" * 60)
        
        # 创建所有表
        db.create_all()
        print("✅ 数据库表创建完成")
        
        # 清除现有数据
        for table in reversed(db.metadata.sorted_tables):
            db.session.execute(table.delete())
        db.session.commit()
        print("✅ 清除现有数据")
        
        # ======== 创建基础数据 ========
        
        # 创建角色（注意：permissions 是 relationship，需要在创建关联 Permission 记录后再分配）
        roles = [
            Role(name='admin', description='系统管理员'),
            Role(name='manager', description='生产经理'),
            Role(name='operator', description='操作员'),
            Role(name='inspector', description='质检员'),
            Role(name='warehouse_keeper', description='仓库管理员'),
            Role(name='planner', description='计划员'),
        ]
        
        for role in roles:
            db.session.add(role)
        db.session.commit()
        print(f"✅ 创建 {len(roles)} 个角色")
        
        # 创建基础权限
        permission_names = [
            'system', 'production', 'quality', 'inventory', 
            'planning', 'report', 'purchase', 'shipment', 'all'
        ]
        permissions = []
        for pn in permission_names:
            p = Permission(name=pn, code=pn, description=f'{pn}权限')
            db.session.add(p)
            permissions.append(p)
        db.session.commit()
        print(f"✅ 创建 {len(permissions)} 个权限")
        
        # 角色-权限关联
        role_permission_map = {
            'admin': ['all'],
            'manager': ['production', 'quality', 'report'],
            'operator': ['production'],
            'inspector': ['quality'],
            'warehouse_keeper': ['inventory'],
            'planner': ['production', 'planning'],
        }
        for role_name, perm_names in role_permission_map.items():
            role = Role.query.filter_by(name=role_name).first()
            for perm in permissions:
                if perm.name in perm_names:
                    role.permissions.append(perm)
        db.session.commit()
        print(f"✅ 角色-权限关联完成")
        
        # 创建用户
        users = [
            User(username='admin', full_name='系统管理员', role_id=1, email='admin@mes.com', is_active=True),
            User(username='manager', full_name='张经理', role_id=2, email='manager@mes.com', is_active=True),
            User(username='operator1', full_name='李操作员', role_id=3, email='operator1@mes.com', is_active=True),
            User(username='operator2', full_name='王操作员', role_id=3, email='operator2@mes.com', is_active=True),
            User(username='inspector', full_name='赵检验员', role_id=4, email='inspector@mes.com', is_active=True),
            User(username='warehouse', full_name='陈仓管', role_id=5, email='warehouse@mes.com', is_active=True),
            User(username='planner', full_name='刘计划员', role_id=6, email='planner@mes.com', is_active=True),
        ]
        
        # 设置密码（通过User模型的password setter自动哈希）
        passwords = ['admin123', 'manager123', 'operator123', 'operator123', 'inspector123', 'warehouse123', 'planner123']
        for user, pwd in zip(users, passwords):
            user.password = pwd
            db.session.add(user)
        db.session.commit()
        print(f"✅ 创建 {len(users)} 个用户")
        
        # 创建物料分类  
        categories = [
            MaterialCategory(category_name='电子元件', category_code='ELEC', description='电子类物料'),
            MaterialCategory(category_name='机械零件', category_code='MECH', description='机械类物料'),
            MaterialCategory(category_name='包装材料', category_code='PACK', description='包装类物料'),
            MaterialCategory(category_name='耗材', category_code='CONS', description='消耗品物料'),
            MaterialCategory(category_name='原材料', category_code='RAW', description='原材料'),
        ]
        
        for cat in categories:
            db.session.add(cat)
        db.session.commit()
        print(f"✅ 创建 {len(categories)} 个物料分类")
        
        # 创建物料
        materials = []
        category_ids = [c.id for c in categories]
        material_names = [
            ('RES-001', '电阻器100Ω', 'ELEC', '个', 10000, 500, 5000),
            ('RES-002', '电阻器1KΩ', 'ELEC', '个', 20000, 1000, 10000),
            ('CAP-001', '电容器100μF', 'ELEC', '个', 8000, 400, 4000),
            ('CAP-002', '电容器220μF', 'ELEC', '个', 6000, 300, 3000),
            ('IC-001', '微控制器STM32', 'ELEC', '片', 2000, 100, 1000),
            ('IC-002', '存储芯片256MB', 'ELEC', '片', 3000, 200, 1500),
            ('SCREW-001', 'M3螺丝', 'MECH', '个', 50000, 5000, 25000),
            ('SCREW-002', 'M4螺丝', 'MECH', '个', 40000, 4000, 20000),
            ('NUT-001', 'M3螺母', 'MECH', '个', 45000, 4000, 22000),
            ('NUT-002', 'M4螺母', 'MECH', '个', 35000, 3000, 18000),
            ('BRACKET-001', '安装支架', 'MECH', '个', 5000, 200, 2500),
            ('SPRING-001', '弹簧', 'MECH', '个', 8000, 500, 4000),
            ('BOX-001', '包装盒', 'PACK', '个', 10000, 500, 5000),
            ('FOAM-001', '泡沫垫', 'PACK', '个', 15000, 800, 7500),
            ('LABEL-001', '标签纸', 'PACK', '张', 50000, 5000, 25000),
            ('TAPE-001', '胶带', 'CONS', '卷', 2000, 100, 1000),
            ('FLUX-001', '焊锡膏', 'CONS', '瓶', 500, 50, 250),
            ('ALLOY-001', '铝合金型材', 'RAW', '根', 2000, 100, 1000),
            ('STEEL-001', '不锈钢板', 'RAW', '张', 1000, 50, 500),
            ('PLASTIC-001', '塑料颗粒', 'RAW', 'kg', 5000, 200, 2500),
        ]
        
        for code, name, cat_code, unit, stock, min_stock, max_stock in material_names:
            material = Material(
                material_code=code,
                material_name=name,
                category_id=category_ids[['ELEC','MECH','PACK','CONS','RAW'].index(cat_code)],
                unit=unit,
                standard_cost=random.uniform(0.5, 100),
                max_stock=random.uniform(500, 2000),
                safety_stock=min_stock,
                status='ACTIVE'
            )
            materials.append(material)
            db.session.add(material)
        
        db.session.commit()
        print(f"✅ 创建 {len(materials)} 个物料")
        
        # 创建供应商
        suppliers = []
        supplier_data = [
            ('SUP001', '华东电子有限公司', '陈华', '021-12345678', 'chen@huadong.com', '上海市浦东新区', 4.5),
            ('SUP002', '华南五金制品厂', '李南', '020-87654321', 'li@huanan.com', '广州市天河区', 4.0),
            ('SUP003', '北方包装集团', '赵北', '010-11223344', 'zhao@beifang.com', '北京市朝阳区', 4.2),
            ('SUP004', '西部原材料公司', '王西', '028-99887766', 'wang@xibu.com', '成都市高新区', 3.8),
            ('SUP005', '海外供应链有限公司', '周海', '021-55667788', 'zhou@haiwai.com', '上海市外高桥', 4.8),
        ]
        
        for code, name, contact, phone, email, addr, rating in supplier_data:
            supplier = Supplier(
                supplier_code=code, supplier_name=name, contact_person=contact,
                contact_phone=phone
            )
            suppliers.append(supplier)
            db.session.add(supplier)
        
        db.session.commit()
        print(f"✅ 创建 {len(suppliers)} 个供应商")
        
        # 创建仓库
        warehouses = [
            Warehouse(warehouse_name='原料仓库', warehouse_code='WH-RAW', address='厂区A栋1楼', warehouse_type='raw_material'),
            Warehouse(warehouse_name='半成品仓库', warehouse_code='WH-WIP', address='厂区A栋2楼', warehouse_type='wip'),
            Warehouse(warehouse_name='成品仓库', warehouse_code='WH-FG', address='厂区B栋1楼', warehouse_type='finished_goods'),
            Warehouse(warehouse_name='包装材料仓库', warehouse_code='WH-PACK', address='厂区B栋2楼', warehouse_type='packaging'),
        ]
        for w in warehouses:
            db.session.add(w)
        db.session.commit()
        print(f"✅ 创建 {len(warehouses)} 个仓库")
        
        # 创建库位
        locations = []
        for w in warehouses:
            for row in ['A', 'B', 'C']:
                for col in range(1, 6):
                    loc = StorageLocation(
                        warehouse_id=w.id,
                        location_code=f'{w.warehouse_code}-{row}-{col:02d}',
                        location_name=f'{w.warehouse_code}-{row}-{col:02d}'
                    )
                    locations.append(loc)
                    db.session.add(loc)
        db.session.commit()
        print(f"✅ 创建 {len(locations)} 个库位")
        
        # 创建库存记录
        stock_levels = []
        for i, material in enumerate(materials):
            wh = warehouses[i % len(warehouses)]
            loc = [l for l in locations if l.warehouse_id == wh.id][i % 15]
            sl = StockLevel(
                material_id=material.id,
                warehouse_id=wh.id,
                location_id=loc.id,
                quantity=random.randint(100, 5000),
                reserved_quantity=0
            )
            stock_levels.append(sl)
            db.session.add(sl)
        db.session.commit()
        print(f"✅ 创建 {len(stock_levels)} 个库存记录")
        
        # 创建产品
        products = [
            Product(product_code='PROD-A001', product_name='智能控制模块A型', product_type='电子产品', dimensions='100x80x30mm', status='ACTIVE'),
            Product(product_code='PROD-A002', product_name='智能控制模块B型', product_type='电子产品', dimensions='120x100x35mm', status='ACTIVE'),
            Product(product_code='PROD-B001', product_name='机械装配组件C型', product_type='机械组件', dimensions='300x200x150mm', status='ACTIVE'),
            Product(product_code='PROD-B002', product_name='机械装配组件D型', product_type='机械组件', dimensions='250x180x120mm', status='ACTIVE'),
            Product(product_code='PROD-C001', product_name='包装成品E型', product_type='包装成品', dimensions='400x300x200mm', status='ACTIVE'),
            Product(product_code='PROD-C002', product_name='包装成品F型', product_type='包装成品', dimensions='350x250x180mm', status='ACTIVE'),
        ]
        
        for p in products:
            db.session.add(p)
        db.session.commit()
        print(f"✅ 创建 {len(products)} 个产品")
        
        # 创建BOM
        boms = []
        for pi, product in enumerate(products):
            used_materials = materials[pi*3:(pi+1)*3]
            for mi, mat in enumerate(used_materials):
                bom = ProductBOM(
                    product_id=product.id,
                    material_id=mat.id,
                    quantity=random.randint(1, 10),
                    unit=mat.unit,
                    loss_rate=random.uniform(0.01, 0.05)
                )
                boms.append(bom)
                db.session.add(bom)
        db.session.commit()
        print(f"✅ 创建 {len(boms)} 个BOM项目")
        
        # 创建生产线
        production_lines = [
            ProductionLine(line_code='LINE-A', line_name='生产线A', description='电子组装线', standard_capacity=1000, status='active'),
            ProductionLine(line_code='LINE-B', line_name='生产线B', description='机械装配线', standard_capacity=500, status='active'),
            ProductionLine(line_code='LINE-C', line_name='生产线C', description='包装线', standard_capacity=2000, status='active'),
        ]
        for pl in production_lines:
            db.session.add(pl)
        db.session.commit()
        print(f"✅ 创建 {len(production_lines)} 条生产线")
        
        # 创建生产订单
        production_orders = []
        for i in range(1, 11):
            product = products[i % len(products)]
            now = datetime.now()
            start_days = random.randint(1, 30)
            po = ProductionOrder(
                order_number=f'PO-202404{i:02d}',
                product_id=product.id,
                planned_quantity=random.randint(100, 1000),
                status=random.choice(['PLANNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED']),
                priority=random.randint(1, 10),
                planned_start_date=now.date(),
                planned_end_date=(now + timedelta(days=start_days)).date(),
            )
            production_orders.append(po)
            db.session.add(po)
        db.session.commit()
        print(f"✅ 创建 {len(production_orders)} 个生产订单")
        
        # 创建工单
        work_orders = []
        for i, po in enumerate(production_orders):
            pl = production_lines[i % len(production_lines)]
            for j in range(3):
                work_order = WorkOrder(
                    production_order_id=po.id,
                    production_line_id=pl.id,
                    work_order_number=f'WO-{po.order_number}-{j+1:02d}',
                    sequence=j+1,
                    planned_quantity=random.randint(50, 200),
                    planned_start_time=datetime.now(),
                    planned_end_time=datetime.now() + timedelta(days=7)
                )
                work_orders.append(work_order)
                db.session.add(work_order)
        db.session.commit()
        print(f"✅ 创建 {len(work_orders)} 个工单")
        
        # 创建客户
        customers = [
            Customer(customer_code='CUST001', customer_name='华东制造有限公司', customer_type='DOMESTIC', contact_person='陈经理', contact_phone='13900139101', contact_email='chen@east.com', billing_address='南京市鼓楼区', shipping_address='南京市鼓楼区', status='ACTIVE'),
            Customer(customer_code='CUST002', customer_name='华南贸易公司', customer_type='DISTRIBUTOR', contact_person='刘经理', contact_phone='13900139102', contact_email='liu@south.com', billing_address='广州市天河区', shipping_address='广州市天河区', status='ACTIVE'),
            Customer(customer_code='CUST003', customer_name='北方科技集团', customer_type='DOMESTIC', contact_person='赵经理', contact_phone='13900139103', contact_email='zhao@north.com', billing_address='天津市滨海新区', shipping_address='天津市滨海新区', status='ACTIVE'),
        ]
        for c in customers:
            db.session.add(c)
        db.session.commit()
        print(f"✅ 创建 {len(customers)} 个客户")
        
        # 创建出货单
        shipments = []
        for i in range(1, 4):
            c = customers[i-1]
            shipment = Shipment(
                shipment_number=f'SH2024042{i}',
                customer_id=c.id,
                customer_name=c.customer_name,
                customer_address=c.shipping_address,
                customer_contact=c.contact_person,
                customer_phone=c.contact_phone,
                planned_ship_date=datetime.now() - timedelta(days=i*7),
                planned_delivery_date=datetime.now() - timedelta(days=i*7-3),
                actual_delivery_date=datetime.now() - timedelta(days=i*7-2),
                tracking_number=f'TRK{random.randint(100000, 999999)}',
                status='DELIVERED'
            )
            shipments.append(shipment)
            db.session.add(shipment)
        db.session.commit()
        print(f"✅ 创建 {len(shipments)} 个出货单")
        
        # 创建质量检验标准
        quality_standards = [
            QualityStandard(standard_code='QS001', standard_name='外观检验标准', product_id=products[0].id, standard_type='VISUAL', acceptance_criteria='表面无划痕、无污渍、颜色均匀', effective_date=datetime.now()),
            QualityStandard(standard_code='QS002', standard_name='功能测试标准', product_id=products[0].id, standard_type='FUNCTIONAL', acceptance_criteria='所有功能正常，响应时间<100ms', effective_date=datetime.now()),
            QualityStandard(standard_code='QS003', standard_name='包装检验标准', product_id=products[0].id, standard_type='PACKAGING', acceptance_criteria='包装完好，标签正确，配件齐全', effective_date=datetime.now()),
        ]
        for s in quality_standards:
            db.session.add(s)
        db.session.commit()
        print(f"✅ 创建 {len(quality_standards)} 个质量检验标准")
        
        # 创建质量检验记录
        quality_inspections = []
        for i in range(1, 6):
            total = random.randint(50, 200)
            reject = random.randint(0, 5)
            accept = total - reject
            inspection = QualityInspection(
                inspection_number=f'QI2024042{i}',
                inspection_type='INCOMING',
                product_id=products[i % len(products)].id,
                inspector_id=users[2 + i % 2].id,
                inspection_date=datetime.now() - timedelta(days=i),
                sample_size=total,
                accept_quantity=accept,
                reject_quantity=reject
            )
            quality_inspections.append(inspection)
            db.session.add(inspection)
        db.session.commit()
        print(f"✅ 创建 {len(quality_inspections)} 个质量检验记录")
        
        print("\n" + "=" * 60)
        print("🎉 数据库初始化完成！")
        print("=" * 60)
        
        # 显示初始化统计
        print("\n初始化统计:")
        print(f"  用户: {len(users)} 个")
        print(f"  角色: {len(roles)} 个")
        print(f"  物料分类: {len(categories)} 个")
        print(f"  物料: {len(materials)} 个")
        print(f"  供应商: {len(suppliers)} 个")
        print(f"  仓库: {len(warehouses)} 个")
        print(f"  库存记录: {len(stock_levels)} 个")
        print(f"  产品: {len(products)} 个")
        print(f"  BOM项目: {len(boms)} 个")
        print(f"  生产线: {len(production_lines)} 条")
        print(f"  生产订单: {len(production_orders)} 个")
        print(f"  工单: {len(work_orders)} 个")
        print(f"  客户: {len(customers)} 个")
        print(f"  出货单: {len(shipments)} 个")
        print(f"  质量检验标准: {len(quality_standards)} 个")
        print(f"  质量检验记录: {len(quality_inspections)} 个")
        
        print("\n默认登录账号:")
        print("  管理员: admin / admin123")
        print("  生产经理: manager / manager123")
        print("  操作员: operator1 / operator123")
        
        return True


if __name__ == '__main__':
    try:
        init_database()
    except Exception as e:
        print(f"\n❌ 数据库初始化失败: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
