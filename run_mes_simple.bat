@echo off
echo ========================================
echo      MES简单系统启动
echo ========================================
echo.

REM 检查Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python未安装
    pause
    exit /b 1
)

REM 清理旧进程
taskkill /f /im python.exe >nul 2>&1
timeout /t 1 /nobreak >nul

REM 创建简单后端
echo 创建简单后端服务...
python -c "
import sqlite3
from werkzeug.security import generate_password_hash

# 创建数据库
conn = sqlite3.connect('mes_simple.db')
cursor = conn.cursor()

# 创建表
cursor.execute('''
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL
)
''')

cursor.execute('''
CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    material_code TEXT UNIQUE NOT NULL,
    material_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    stock_quantity INTEGER DEFAULT 0
)
''')

# 插入测试数据
cursor.execute(
    'INSERT OR IGNORE INTO users (username, password_hash, full_name) VALUES (?, ?, ?)',
    ('admin', generate_password_hash('admin123'), '系统管理员')
)

cursor.execute(
    'INSERT OR IGNORE INTO materials (material_code, material_name, unit, stock_quantity) VALUES (?, ?, ?, ?)',
    ('MAT001', '测试物料', '个', 100)
)

conn.commit()
conn.close()
print('✅ 数据库创建完成')
"

REM 启动简单Flask服务
echo.
echo 启动后端服务...
start /b python -c "
from flask import Flask, jsonify
import sqlite3
from datetime import datetime

app = Flask(__name__)

@app.route('/api/health')
def health():
    return jsonify({'status': 'ok', 'time': datetime.now().isoformat()})

@app.route('/api/materials')
def materials():
    conn = sqlite3.connect('mes_simple.db')
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM materials')
    rows = cursor.fetchall()
    conn.close()
    
    materials = []
    for row in rows:
        materials.append({
            'id': row[0],
            'code': row[1],
            'name': row[2],
            'unit': row[3],
            'quantity': row[4]
        })
    
    return jsonify({'materials': materials})

print('MES简单后端服务启动')
print('访问地址: http://localhost:5000')
print('健康检查: http://localhost:5000/api/health')
print('物料数据: http://localhost:5000/api/materials')
app.run(port=5000, debug=False)
"

REM 等待启动
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo      🎉 MES简单系统启动完成！
echo ========================================
echo.
echo 访问地址:
echo   http://localhost:5000
echo.
echo 测试接口:
echo   GET http://localhost:5000/api/health
echo   GET http://localhost:5000/api/materials
echo.
echo 按任意键停止服务...
pause >nul

REM 停止服务
taskkill /f /im python.exe >nul 2>&1
echo 服务已停止