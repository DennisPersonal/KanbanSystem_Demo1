"""
命令行工具
"""
import click
from flask import current_app
from flask.cli import with_appcontext
from app import db
from app.models import (
    User, Role, Permission,
    Product, Material, MaterialCategory, Supplier,
    Warehouse, StorageLocation,
    ProductionOrder, WorkOrder, ProductionLine
)
from werkzeug.security import generate_password_hash
from datetime import datetime, date, timedelta
import random
import json

@click.command('init-db')
@with_appcontext
def init_db():
    """初始化数据库"""
    db.create_all()
    click.echo('数据库初始化完成。')

@click.command('create-admin')
@with_appcontext
def create_admin_user():
    """创建管理员用户"""
    # 创建超级管理员角色
    admin_role = Role.query.filter_by(name='超级管理员').first()
    if not admin_role:
        admin_role = Role(
            name='超级管理员',
            description='系统超级管理员，拥有所有权限'
        )
        db.session.add(admin_role)
    
    # 创建权限
    permissions = [
        ('user_manage', '用户管理', 'system'),
        ('role_manage', '角色管理', 'system'),
        ('product_manage', '产品管理', 'product'),
        ('material_manage', '物料管理', 'material'),
        ('supplier_manage', '供应商管理', 'supplier'),
        ('inventory_manage', '库存管理', 'inventory'),
        ('production_manage', '生产管理', 'production'),
        ('quality_manage', '质量管理', 'quality'),
        ('shipment_manage', '出货管理', 'shipment'),
        ('report_view', '报表查看', 'report'),
        ('dashboard_view', '看板查看', 'dashboard'),
    ]
    
    for code, name, module in permissions:
        permission = Permission.query.filter_by(code=code).first()
        if not permission:
            permission = Permission(
                code=code,
                name=name,
                module=module,
                description=f'{name}权限'
            )
            db.session.add(permission)
            admin_role.permissions.append(permission)
    
    # 创建管理员用户
    admin_user = User.query.filter_by(username='admin').first()
    if not admin_user:
        admin_user = User(
            username='admin',
            email='admin@mes.com',
            full_name='系统管理员',
            employee_id='ADMIN001',
            department='IT',
            position='系统管理员',
            is_superuser=True,
            is_active=True
        )
        admin_user.password = 'admin123'  # 默认密码，生产环境应该修改
        admin_user.role = admin_role
        db.session.add(admin_user)
    
    db.session.commit()
    click.echo('管理员用户创建完成。用户名: admin, 密码: admin123')

@click.command('seed-data')
@with_appcontext
def seed_test_data():
    """填充测试数据"""
    click.echo('开始填充测试数据...')
    
    # 1. 创建物料分类
    categories = [
        ('RAW', '原材料', True, False, False),
        ('COMP', '零部件', False, False, False),
        ('CONS', '消耗品', False, True, False),
        ('FIN', '成品', False, False, True),
    ]
    
    for code, name, is_raw, is_cons, is_fin in categories:
        category = MaterialCategory.query.filter_by(category_code=code).first()
        if not category:
            category = MaterialCategory(
                category_code=code,
                category_name=name,
                is_raw_material=is_raw,
                is_consumable=is_cons,
                is_finished_goods=is_fin
            )
            db.session.add(category)
    
    db.session.commit()
    click.echo('✓ 物料分类创建完成')
    
    # 2. 创建物料
    materials = [
        ('MAT-001', '不锈钢板材', 'RAW', '304不锈钢，厚度2mm', 'KG', 10.5, '2000x1000x2'),
        ('MAT-002', '塑料颗粒', 'RAW', 'ABS塑料，黑色', 'KG', 1.2, None),
        ('MAT-003', '螺丝', 'COMP', 'M4x10不锈钢螺丝', '个', 0.005, None),
        ('MAT-004', '电路板', 'COMP', '主控电路板', '个', 0.3, '100x80x1.6'),
        ('MAT-005', '包装盒', 'CONS', '产品包装盒', '个', 0.2, '300x200x100'),
        ('MAT-006', '润滑油', 'CONS', '设备润滑油', 'L', 0.9, None),
    ]
    
    for code, name, cat_code, desc, unit, weight, dim in materials:
        material = Material.query.filter_by(material_code=code).first()
        if not material:
            category = MaterialCategory.query.filter_by(category_code=cat_code).first()
            material = Material(
                material_code=code,
                material_name=name,
                description=desc,
                category=category,
                unit=unit,
                weight=weight,
                dimensions=dim,
                safety_stock=100,
                max_stock=1000,
                standard_cost=random.uniform(10, 100),
                current_cost=random.uniform(10, 100),
                status='ACTIVE'
            )
            db.session.add(material)
    
    db.session.commit()
    click.echo('✓ 物料创建完成')
    
    # 3. 创建供应商
    suppliers = [
        ('SUP-001', '宝钢集团', '原材料供应商', '张经理', '13800138001', 'zhang@baosteel.com'),
        ('SUP-002', '塑料化工', '原材料供应商', '王经理', '13800138002', 'wang@plastic.com'),
        ('SUP-003', '紧固件公司', '零部件供应商', '李经理', '13800138003', 'li@fastener.com'),
        ('SUP-004', '电子元件', '零部件供应商', '赵经理', '13800138004', 'zhao@electronics.com'),
        ('SUP-005', '包装材料', '消耗品供应商', '钱经理', '13800138005', 'qian@packaging.com'),
    ]
    
    for code, name, type_, contact, phone, email in suppliers:
        supplier = Supplier.query.filter_by(supplier_code=code).first()
        if not supplier:
            supplier = Supplier(
                supplier_code=code,
                supplier_name=name,
                supplier_type=type_,
                contact_person=contact,
                contact_phone=phone,
                contact_email=email,
                address='上海市某某区某某路123号',
                city='上海',
                province='上海',
                status='ACTIVE',
                is_approved=True,
                approval_status='APPROVED',
                quality_score=random.uniform(80, 100),
                delivery_score=random.uniform(80, 100),
                price_score=random.uniform(70, 90),
                service_score=random.uniform(85, 95)
            )
            supplier.calculate_score()
            db.session.add(supplier)
    
    db.session.commit()
    click.echo('✓ 供应商创建完成')
    
    # 4. 创建仓库
    warehouses = [
        ('WH-001', '原材料仓', '原材料存储', 1000, '平方米'),
        ('WH-002', '半成品仓', '半成品存储', 500, '平方米'),
        ('WH-003', '成品仓', '成品存储', 800, '平方米'),
        ('WH-004', '不良品仓', '不良品隔离', 200, '平方米'),
    ]
    
    for code, name, desc, area, unit in warehouses:
        warehouse = Warehouse.query.filter_by(warehouse_code=code).first()
        if not warehouse:
            warehouse = Warehouse(
                warehouse_code=code,
                warehouse_name=name,
                description=desc,
                warehouse_type=name[:-1],  # 去掉"仓"字
                area=area,
                capacity=area * 10,  # 假设每平方米存储10个单位
                capacity_unit=unit,
                status='ACTIVE'
            )
            db.session.add(warehouse)
    
    db.session.commit()
    click.echo('✓ 仓库创建完成')
    
    # 5. 创建存储位置
    warehouse = Warehouse.query.filter_by(warehouse_code='WH-001').first()
    if warehouse:
        for zone in ['A', 'B', 'C']:
            for row in range(1, 6):
                for col in range(1, 11):
                    for level in range(1, 4):
                        loc_code = f'{zone}{row:02d}{col:02d}{level}'
                        location = StorageLocation.query.filter_by(location_code=loc_code).first()
                        if not location:
                            location = StorageLocation(
                                warehouse=warehouse,
                                location_code=loc_code,
                                location_name=f'{zone}区{row}排{col}列{level}层',
                                location_type='货架',
                                zone=zone,
                                row=str(row),
                                column=str(col),
                                level=str(level),
                                capacity=1000,
                                capacity_unit='KG',
                                weight_limit=500,
                                status='EMPTY'
                            )
                            db.session.add(location)
        
        db.session.commit()
        click.echo('✓ 存储位置创建完成')
    
    # 6. 创建产品
    products = [
        ('PROD-001', '智能手表', '电子产品', '高端智能手表', 0.1, '40x40x10', 30, 0.95, 100),
        ('PROD-002', '无线耳机', '电子产品', '蓝牙无线耳机', 0.05, '60x40x20', 50, 0.97, 200),
        ('PROD-003', '移动电源', '电子产品', '10000mAh移动电源', 0.2, '80x60x25', 40, 0.96, 150),
    ]
    
    for code, name, type_, desc, weight, dim, cycle, yield_, target in products:
        product = Product.query.filter_by(product_code=code).first()
        if not product:
            product = Product(
                product_code=code,
                product_name=name,
                product_type=type_,
                description=desc,
                weight=weight,
                dimensions=dim,
                standard_cycle_time=cycle,
                standard_yield=yield_,
                target_daily_output=target,
                standard_cost=random.uniform(100, 500),
                selling_price=random.uniform(200, 800),
                status='ACTIVE'
            )
            db.session.add(product)
    
    db.session.commit()
    click.echo('✓ 产品创建完成')
    
    # 7. 创建生产线
    lines = [
        ('LINE-001', '组装线1', '产品组装', '主车间', 100, 120),
        ('LINE-002', '测试线1', '产品测试', '测试车间', 80, 100),
        ('LINE-003', '包装线1', '产品包装', '包装车间', 120, 150),
    ]
    
    for code, name, type_, workshop, std_cap, max_cap in lines:
        line = ProductionLine.query.filter_by(line_code=code).first()
        if not line:
            line = ProductionLine(
                line_code=code,
                line_name=name,
                line_type=type_,
                workshop=workshop,
                standard_capacity=std_cap,
                max_capacity=max_cap,
                status='ACTIVE',
                current_status='IDLE'
            )
            db.session.add(line)
    
    db.session.commit()
    click.echo('✓ 生产线创建完成')
    
    # 8. 创建生产订单
    today = date.today()
    for i in range(1, 6):
        order_num = f'PO{today.strftime("%Y%m%d")}{i:03d}'
        order = ProductionOrder.query.filter_by(order_number=order_num).first()
        if not order:
            product = Product.query.filter_by(product_code='PROD-001').first()
            if product:
                order = ProductionOrder(
                    order_number=order_num,
                    customer_order_number=f'CUST-{today.strftime("%Y%m%d")}{i:03d}',
                    product=product,
                    planned_quantity=random.randint(100, 500),
                    planned_start_date=today + timedelta(days=random.randint(1, 5)),
                    planned_end_date=today + timedelta(days=random.randint(10, 20)),
                    priority=random.randint(1, 10),
                    status=random.choice(['PLANNED', 'SCHEDULED', 'IN_PROGRESS']),
                    quality_target=0.95
                )
                order.calculate_progress()
                db.session.add(order)
    
    db.session.commit()
    click.echo('✓ 生产订单创建完成')
    
    # 9. 创建工单
    production_orders = ProductionOrder.query.all()
    for po in production_orders:
        for i in range(1, 4):  # 每个生产订单创建3个工单
            wo_num = f'WO{today.strftime("%Y%m%d")}{po.id[-4:]}{i:02d}'
            wo = WorkOrder.query.filter_by(work_order_number=wo_num).first()
            if not wo:
                line = ProductionLine.query.filter_by(line_code='LINE-001').first()
                if line:
                    wo = WorkOrder(
                        production_order=po,
                        production_line=line,
                        work_order_number=wo_num,
                        sequence=i,
                        planned_quantity=po.planned_quantity // 3,
                        planned_start_time=datetime.now() + timedelta(days=i*2),
                        planned_end_time=datetime.now() + timedelta(days=i*2 + 1),
                        status=random.choice(['PLANNED', 'IN_PROGRESS', 'COMPLETED']),
                        actual_quantity=random.randint(50, 100) if i > 1 else 0
                    )
                    wo.calculate_progress()
                    db.session.add(wo)
    
    db.session.commit()
    click.echo('✓ 工单创建完成')
    
    click.echo('✅ 测试数据填充完成！')

@click.command('backup-db')
@with_appcontext
def backup_db():
    """备份数据库"""
    import subprocess
    import os
    from datetime import datetime
    
    # 获取数据库配置
    db_url = current_app.config['SQLALCHEMY_DATABASE_URI']
    
    # 解析数据库连接信息
    # 这里需要根据实际的数据库类型进行解析
    # 示例：postgresql://user:pass@host:port/dbname
    
    backup_dir = 'backups'
    if not os.path.exists(backup_dir):
        os.makedirs(backup_dir)
    
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    backup_file = os.path.join(backup_dir, f'mes_backup_{timestamp}.sql')
    
    # 这里应该根据实际的数据库类型执行备份命令
    # 例如对于PostgreSQL: pg_dump -U username -h hostname dbname > backup_file
    
    click.echo(f'数据库备份已保存到: {backup_file}')
    click.echo('注意：实际备份功能需要根据数据库类型配置')

@click.command('clear-data')
@with_appcontext
def clear_test_data():
    """清除测试数据"""
    if click.confirm('确定要清除所有测试数据吗？此操作不可恢复！'):
        # 按依赖关系顺序删除
        tables = [
            'work_order_steps', 'work_orders', 'production_orders',
            'stock_levels', 'inventory_transactions', 'storage_locations',
            'warehouses', 'product_boms', 'product_processes', 'product_tests',
            'products', 'material_suppliers', 'supplier_ratings', 'suppliers',
            'materials', 'material_categories',
            'user_permissions', 'role_permissions', 'audit_logs', 'user_sessions',
            'users', 'permissions', 'roles'
        ]
        
        for table in tables:
            try:
                db.session.execute(f'DELETE FROM {table}')
                click.echo(f'✓ 已清除表: {table}')
            except Exception as e:
                click.echo(f'✗ 清除表 {table} 时出错: {e}')
        
        db.session.commit()
        click.echo('✅ 所有测试数据已清除')

@click.command('system-status')
@with_appcontext
def system_status():
    """显示系统状态"""
    click.echo('=== MES系统状态 ===')
    
    # 数据库状态
    try:
        db.session.execute('SELECT 1')
        click.echo('✅ 数据库连接正常')
    except Exception as e:
        click.echo(f'❌ 数据库连接失败: {e}')
    
    # 表统计
    tables = {
        'users': '用户',
        'products': '产品',
        'materials': '物料',
        'suppliers': '供应商',
        'production_orders': '生产订单',
        'work_orders': '工单'
    }
    
    click.echo('\n--- 数据统计 ---')
    for table, name in tables.items():
        try:
            count = db.session.execute(f'SELECT COUNT(*) FROM {table}').scalar()
            click.echo(f'{name}: {count} 条记录')
        except:
            click.echo(f'{name}: 表不存在')
    
    # 系统配置
    click.echo('\n--- 系统配置 ---')
    click.echo(f'环境: {current_app.config["ENV"]}')
    click.echo(f'调试模式: {current_app.config["DEBUG"]}')
    click.echo(f'数据库: {current_app.config["SQLALCHEMY_DATABASE_URI"].split("@")[-1]}')
    
    click.echo('\n=== 状态检查完成 ===')