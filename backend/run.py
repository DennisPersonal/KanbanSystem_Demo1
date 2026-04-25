#!/usr/bin/env python3
"""
MES系统启动脚本
"""
import os
import sys
from app import create_app, db
from app.models import (
    User, Role, Permission,
    Product, Material, Supplier,
    ProductionOrder, WorkOrder
)

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

app = create_app()

@app.shell_context_processor
def make_shell_context():
    """Shell上下文"""
    return {
        'db': db,
        'User': User,
        'Role': Role,
        'Permission': Permission,
        'Product': Product,
        'Material': Material,
        'Supplier': Supplier,
        'ProductionOrder': ProductionOrder,
        'WorkOrder': WorkOrder
    }

@app.cli.command()
def init_db():
    """初始化数据库"""
    with app.app_context():
        db.create_all()
        print("数据库表创建完成")

@app.cli.command()
def seed_data():
    """填充测试数据"""
    from app.commands import seed_test_data
    seed_test_data()
    print("测试数据填充完成")

@app.cli.command()
def create_admin():
    """创建管理员账户"""
    from app.commands import create_admin_user
    create_admin_user()
    print("管理员账户创建完成")

if __name__ == '__main__':
    # 启动开发服务器
    app.run(
        host=os.environ.get('FLASK_HOST', '0.0.0.0'),
        port=int(os.environ.get('FLASK_PORT', 5000)),
        debug=app.config['DEBUG']
    )