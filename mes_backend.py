from flask import Flask, jsonify
import time

app = Flask(__name__)

@app.route('/api/health')
def health():
    return jsonify({
        "status": "healthy",
        "service": "MES Backend",
        "version": "1.0.0",
        "timestamp": time.time()
    })

@app.route('/api/materials')
def materials():
    return jsonify({
        "data": [
            {"id": 1, "code": "MAT001", "name": "原材料A", "stock": 150},
            {"id": 2, "code": "MAT002", "name": "原材料B", "stock": 200},
            {"id": 3, "code": "MAT003", "name": "包装材料", "stock": 500}
        ]
    })

@app.route('/api/production')
def production():
    return jsonify({
        "data": [
            {"id": 1, "order": "PO001", "product": "产品A", "status": "进行中"},
            {"id": 2, "order": "PO002", "product": "产品B", "status": "已完成"}
        ]
    })

if __name__ == '__main__':
    print("MES后端服务启动: http://localhost:5000")
    app.run(port=5000, debug=False)
