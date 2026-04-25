#!/usr/bin/env python3
"""
MES后端启动脚本
"""

import os
import sys
import subprocess

def main():
    """启动后端服务"""
    print("启动 MES 后端API服务...")
    
    # 切换到backend目录
    os.chdir('backend')
    
    # 设置环境变量
    env = os.environ.copy()
    env['FLASK_APP'] = 'app.py'
    env['FLASK_ENV'] = 'development'
    
    # 启动Flask应用
    try:
        subprocess.run([sys.executable, 'app.py'], env=env)
    except KeyboardInterrupt:
        print("\n后端服务已停止")
    except Exception as e:
        print(f"启动失败: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()