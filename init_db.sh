#!/bin/bash

# MES系统数据库初始化脚本

echo "========================================"
echo "      MES系统数据库初始化"
echo "========================================"
echo ""

# 检查Python环境
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3未安装"
    exit 1
fi

# 检查依赖
echo "检查Python依赖..."
if [ ! -f "backend/requirements.txt" ]; then
    echo "❌ requirements.txt 文件不存在"
    exit 1
fi

# 运行初始化脚本
echo "开始初始化数据库..."
python3 -c "
import os
import sys

# 添加项目根目录到路径
current_dir = os.getcwd()
sys.path.insert(0, os.path.join(current_dir, 'backend'))

try:
    from app import create_app, db
    from app.models.user import User, Role, Permission
    from app.models.product import Product, ProductBOM
    from app.models.material import Material, MaterialCategory
    from app.models.supplier import Supplier
    from app.models.inventory import Warehouse, StockLevel
    from app.models.production import ProductionOrder, ProductionLine
    from app.models.quality import QualityInspection
    from app.models.shipment import Customer
    
    print('✅ 导入模块成功')
    
    # 创建应用
    app = create_app('development')
    
    with app.app_context():
        print('创建数据库表...')
        db.drop_all()
        db.create_all()
        print('✅ 数据库表创建完成')
        
        # 创建简单测试数据
        from werkzeug.security import generate_password_hash
        
        # 创建管理员用户
        admin = User(
            username='admin',
            email='admin@mes.com',
            password_hash=generate_password_hash('admin123'),
            full_name='系统管理员',
            is_active=True
        )
        db.session.add(admin)
        
        # 创建测试物料
        category = MaterialCategory(name='测试分类', code='TEST')
        db.session.add(category)
        
        material = Material(
            material_code='TEST001',
            material_name='测试物料',
            category=category,
            unit='个',
            status='ACTIVE'
        )
        db.session.add(material)
        
        # 创建测试产品
        product = Product(
            product_code='TEST001',
            product_name='测试产品',
            unit='台',
            status='ACTIVE'
        )
        db.session.add(product)
        
        # 创建测试仓库
        warehouse = Warehouse(
            warehouse_code='TEST001',
            warehouse_name='测试仓库',
            status='ACTIVE'
        )
        db.session.add(warehouse)
        
        db.session.commit()
        
        print('✅ 测试数据创建完成')
        print('')
        print('默认登录账号:')
        print('  用户名: admin')
        print('  密码: admin123')
        
except Exception as e:
    print(f'❌ 初始化失败: {e}')
    import traceback
    traceback.print_exc()
    sys.exit(1)
"

echo ""
echo "========================================"
echo "      🎉 数据库初始化完成！"
echo "========================================"
echo ""
echo "现在可以启动系统:"
echo "  ./start_mes.sh  # 启动简化版"
echo "  或"
echo "  ./start_simple.sh  # 启动完整版"