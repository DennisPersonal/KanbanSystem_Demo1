#!/usr/bin/env python3
"""
检查数据库状态
"""

import os
import sys

# 设置工作目录
os.chdir(os.path.dirname(os.path.abspath(__file__)))

print("🔍 检查MES系统数据库状态")
print("=" * 50)

# 1. 检查数据库文件
db_path = "backend/instance/mes_dev.db"
print(f"\n1. 检查数据库文件: {db_path}")

if os.path.exists(db_path):
    size = os.path.getsize(db_path)
    print(f"   ✅ 数据库文件存在")
    print(f"     大小: {size:,} 字节 ({size/1024/1024:.2f} MB)")
    print(f"     修改时间: {os.path.getmtime(db_path)}")
else:
    print(f"   ❌ 数据库文件不存在")
    print(f"     路径: {os.path.abspath(db_path)}")

# 2. 尝试连接数据库
print("\n2. 尝试连接数据库...")
try:
    # 添加backend到Python路径
    sys.path.insert(0, 'backend')
    
    from app import create_app, db
    from app.models import User
    
    app = create_app()
    
    with app.app_context():
        # 测试数据库连接
        print("   ✅ Flask应用创建成功")
        
        # 检查表是否存在
        from sqlalchemy import inspect
        inspector = inspect(db.engine)
        tables = inspector.get_table_names()
        
        print(f"   数据库中的表: {len(tables)} 个")
        for table in tables:
            print(f"     - {table}")
        
        # 检查用户表数据
        try:
            user_count = User.query.count()
            print(f"   用户表中的记录: {user_count} 条")
            
            if user_count > 0:
                users = User.query.limit(3).all()
                for user in users:
                    print(f"     - {user.username} ({user.email}) - 角色: {user.role}")
            else:
                print("    ⚠️ 用户表为空，需要初始化数据")
                
        except Exception as e:
            print(f"   查询用户表时出错: {e}")
            
except ImportError as e:
    print(f"   ❌ 导入错误: {e}")
except Exception as e:
    print(f"   ❌ 数据库连接错误: {e}")

# 3. 检查数据库初始化脚本
print("\n3. 检查数据库初始化脚本...")
init_script = "database/init_database.py"
if os.path.exists(init_script):
    print(f"   ✅ 初始化脚本存在: {init_script}")
    
    # 检查脚本内容
    with open(init_script, 'r') as f:
        content = f.read()
        
    if "db.create_all()" in content:
        print("   ✅ 脚本包含 db.create_all()")
    if "User(" in content:
        print("   ✅ 脚本包含用户创建代码")
        
else:
    print(f"   ❌ 初始化脚本不存在")

# 4. 建议操作
print("\n" + "=" * 50)
print("🎯 建议操作:")

if not os.path.exists(db_path):
    print("1. 创建数据库文件:")
    print("   cd backend")
    print("   python3")
    print("   >>> from app import create_app, db")
    print("   >>> app = create_app()")
    print("   >>> with app.app_context():")
    print("   ...     db.create_all()")
    print("   ...     print('数据库表创建成功')")
else:
    print("1. 数据库文件已存在")

print("\n2. 初始化数据:")
print("   python3 database/init_database.py")

print("\n3. 测试登录:")
print("   curl -X POST http://localhost:5000/api/v1/auth/login \\")
print("     -H 'Content-Type: application/json' \\")
print("     -H 'Origin: http://localhost:3001' \\")
print("     -d '{\"username\": \"admin\", \"password\": \"admin123\"}'")

print("\n4. 访问系统:")
print("   前端: http://localhost:3001")
print("   API文档: http://localhost:5000/api/docs")

print("=" * 50)