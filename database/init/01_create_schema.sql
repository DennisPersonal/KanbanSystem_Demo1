-- MES系统数据库初始化脚本
-- 创建所有表、索引和视图

-- 导入主架构
\i ../schema.sql

-- ============================================
-- 初始化基础数据
-- ============================================

-- 1. 创建默认角色
INSERT INTO roles (id, name, description) VALUES
(uuid_generate_v4(), '超级管理员', '系统超级管理员，拥有所有权限'),
(uuid_generate_v4(), '系统管理员', '系统管理员，拥有大部分权限'),
(uuid_generate_v4(), '生产主管', '生产部门主管'),
(uuid_generate_v4(), '质量主管', '质量部门主管'),
(uuid_generate_v4(), '仓库主管', '仓库部门主管'),
(uuid_generate_v4(), '采购主管', '采购部门主管'),
(uuid_generate_v4(), '生产员工', '生产车间员工'),
(uuid_generate_v4(), '质检员', '质量检验员'),
(uuid_generate_v4(), '仓管员', '仓库管理员'),
(uuid_generate_v4(), '采购员', '采购专员');

-- 2. 创建默认权限
INSERT INTO permissions (id, code, name, module, description) VALUES
-- 系统管理权限
(uuid_generate_v4(), 'system_manage', '系统管理', 'system', '系统设置和管理权限'),
(uuid_generate_v4(), 'user_manage', '用户管理', 'system', '用户增删改查权限'),
(uuid_generate_v4(), 'role_manage', '角色管理', 'system', '角色增删改查权限'),
(uuid_generate_v4(), 'permission_manage', '权限管理', 'system', '权限配置权限'),

-- 产品管理权限
(uuid_generate_v4(), 'product_view', '产品查看', 'product', '查看产品信息'),
(uuid_generate_v4(), 'product_manage', '产品管理', 'product', '产品增删改查权限'),
(uuid_generate_v4(), 'bom_manage', 'BOM管理', 'product', 'BOM配置权限'),
(uuid_generate_v4(), 'process_manage', '工艺管理', 'product', '工艺路线配置权限'),

-- 物料管理权限
(uuid_generate_v4(), 'material_view', '物料查看', 'material', '查看物料信息'),
(uuid_generate_v4(), 'material_manage', '物料管理', 'material', '物料增删改查权限'),
(uuid_generate_v4(), 'category_manage', '分类管理', 'material', '物料分类管理权限'),

-- 供应商管理权限
(uuid_generate_v4(), 'supplier_view', '供应商查看', 'supplier', '查看供应商信息'),
(uuid_generate_v4(), 'supplier_manage', '供应商管理', 'supplier', '供应商增删改查权限'),
(uuid_generate_v4(), 'supplier_rating', '供应商评级', 'supplier', '供应商评级权限'),

-- 库存管理权限
(uuid_generate_v4(), 'inventory_view', '库存查看', 'inventory', '查看库存信息'),
(uuid_generate_v4(), 'inventory_manage', '库存管理', 'inventory', '库存操作权限'),
(uuid_generate_v4(), 'warehouse_manage', '仓库管理', 'inventory', '仓库配置权限'),
(uuid_generate_v4(), 'stock_adjust', '库存调整', 'inventory', '库存调整权限'),

-- 生产管理权限
(uuid_generate_v4(), 'production_view', '生产查看', 'production', '查看生产信息'),
(uuid_generate_v4(), 'production_manage', '生产管理', 'production', '生产计划管理权限'),
(uuid_generate_v4(), 'workorder_manage', '工单管理', 'production', '工单操作权限'),
(uuid_generate_v4(), 'line_manage', '生产线管理', 'production', '生产线配置权限'),

-- 质量管理权限
(uuid_generate_v4(), 'quality_view', '质量查看', 'quality', '查看质量信息'),
(uuid_generate_v4(), 'quality_manage', '质量管理', 'quality', '质量检验权限'),
(uuid_generate_v4(), 'defect_manage', '缺陷管理', 'quality', '缺陷分析权限'),
(uuid_generate_v4(), 'standard_manage', '标准管理', 'quality', '质量标准配置权限'),

-- 出货管理权限
(uuid_generate_v4(), 'shipment_view', '出货查看', 'shipment', '查看出货信息'),
(uuid_generate_v4(), 'shipment_manage', '出货管理', 'shipment', '出货操作权限'),
(uuid_generate_v4(), 'customer_manage', '客户管理', 'shipment', '客户信息管理权限'),

-- 报表权限
(uuid_generate_v4(), 'report_view', '报表查看', 'report', '查看各类报表'),
(uuid_generate_v4(), 'report_export', '报表导出', 'report', '导出报表权限'),

-- 仪表板权限
(uuid_generate_v4(), 'dashboard_view', '仪表板查看', 'dashboard', '查看仪表板');

-- 3. 为超级管理员角色分配所有权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = '超级管理员';

-- 4. 创建默认管理员用户
-- 密码: admin123 (需要在实际应用中加密)
INSERT INTO users (
    id, username, email, password_hash, full_name, 
    employee_id, department, position, role_id, is_superuser
) VALUES (
    uuid_generate_v4(),
    'admin',
    'admin@mes.com',
    -- 这里应该是加密后的密码，实际应用中需要加密
    -- 暂时使用明文，实际部署时需要修改
    'admin123',
    '系统管理员',
    'ADMIN001',
    'IT',
    '系统管理员',
    (SELECT id FROM roles WHERE name = '超级管理员'),
    TRUE
);

-- 5. 创建默认物料分类
INSERT INTO material_categories (id, category_code, category_name, is_raw_material, is_consumable, is_finished_goods) VALUES
(uuid_generate_v4(), 'RAW', '原材料', TRUE, FALSE, FALSE),
(uuid_generate_v4(), 'COMP', '零部件', FALSE, FALSE, FALSE),
(uuid_generate_v4(), 'CONS', '消耗品', FALSE, TRUE, FALSE),
(uuid_generate_v4(), 'FIN', '成品', FALSE, FALSE, TRUE),
(uuid_generate_v4(), 'SEMI', '半成品', FALSE, FALSE, FALSE),
(uuid_generate_v4(), 'PACK', '包装材料', FALSE, TRUE, FALSE);

-- 6. 创建默认仓库
INSERT INTO warehouses (id, warehouse_code, warehouse_name, description, warehouse_type, area, capacity, capacity_unit) VALUES
(uuid_generate_v4(), 'WH-001', '原材料仓', '原材料存储仓库', '原材料', 1000, 10000, '平方米'),
(uuid_generate_v4(), 'WH-002', '半成品仓', '半成品存储仓库', '半成品', 500, 5000, '平方米'),
(uuid_generate_v4(), 'WH-003', '成品仓', '成品存储仓库', '成品', 800, 8000, '平方米'),
(uuid_generate_v4(), 'WH-004', '不良品仓', '不良品隔离仓库', '不良品', 200, 2000, '平方米'),
(uuid_generate_v4(), 'WH-005', '化学品仓', '化学品专用仓库', '化学品', 300, 3000, '平方米');

-- 7. 创建默认生产线
INSERT INTO production_lines (id, line_code, line_name, line_type, workshop, standard_capacity, max_capacity) VALUES
(uuid_generate_v4(), 'LINE-001', '组装线1', '组装线', '主车间', 100, 120),
(uuid_generate_v4(), 'LINE-002', '测试线1', '测试线', '测试车间', 80, 100),
(uuid_generate_v4(), 'LINE-003', '包装线1', '包装线', '包装车间', 120, 150),
(uuid_generate_v4(), 'LINE-004', 'SMT线1', 'SMT线', 'SMT车间', 60, 80),
(uuid_generate_v4(), 'LINE-005', '喷涂线1', '喷涂线', '喷涂车间', 40, 60);

-- ============================================
-- 创建函数和触发器
-- ============================================

-- 1. 自动更新updated_at时间戳的函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 2. 为所有表创建updated_at触发器
DO $$
DECLARE
    tbl RECORD;
BEGIN
    FOR tbl IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT LIKE 'pg_%'
    LOOP
        EXECUTE format('
            DROP TRIGGER IF EXISTS update_%s_updated_at ON %s;
            CREATE TRIGGER update_%s_updated_at
            BEFORE UPDATE ON %s
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        ', tbl.tablename, tbl.tablename, tbl.tablename, tbl.tablename);
    END LOOP;
END $$;

-- 3. 库存可用数量计算函数
CREATE OR REPLACE FUNCTION calculate_available_quantity()
RETURNS TRIGGER AS $$
BEGIN
    NEW.available_quantity := NEW.quantity - COALESCE(NEW.reserved_quantity, 0);
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为stock_levels表创建触发器
CREATE TRIGGER trg_calculate_available_quantity
BEFORE INSERT OR UPDATE ON stock_levels
FOR EACH ROW
EXECUTE FUNCTION calculate_available_quantity();

-- 4. 自动生成单号的函数
CREATE OR REPLACE FUNCTION generate_transaction_number()
RETURNS TRIGGER AS $$
DECLARE
    prefix VARCHAR(10);
    date_str VARCHAR(8);
    seq_num INTEGER;
BEGIN
    -- 根据交易类型设置前缀
    CASE NEW.transaction_type
        WHEN 'INBOUND' THEN prefix := 'IN';
        WHEN 'OUTBOUND' THEN prefix := 'OUT';
        WHEN 'TRANSFER' THEN prefix := 'TR';
        WHEN 'ADJUSTMENT' THEN prefix := 'ADJ';
        ELSE prefix := 'TX';
    END CASE;
    
    -- 获取日期部分
    date_str := TO_CHAR(NEW.transaction_date, 'YYYYMMDD');
    
    -- 获取当天的序列号
    SELECT COALESCE(MAX(SUBSTRING(transaction_number FROM '^\w{2}\d{8}(\d{4})$')::INTEGER), 0) + 1
    INTO seq_num
    FROM inventory_transactions
    WHERE transaction_number LIKE prefix || date_str || '%'
    AND DATE(transaction_date) = DATE(NEW.transaction_date);
    
    -- 生成单号
    NEW.transaction_number := prefix || date_str || LPAD(seq_num::TEXT, 4, '0');
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为inventory_transactions表创建触发器
CREATE TRIGGER trg_generate_transaction_number
BEFORE INSERT ON inventory_transactions
FOR EACH ROW
EXECUTE FUNCTION generate_transaction_number();

-- ============================================
-- 初始化完成
-- ============================================

-- 显示初始化结果
SELECT '数据库初始化完成' as message;

-- 显示创建的表数量
SELECT COUNT(*) as table_count FROM pg_tables WHERE schemaname = 'public';

-- 显示初始数据统计
SELECT 
    (SELECT COUNT(*) FROM roles) as role_count,
    (SELECT COUNT(*) FROM permissions) as permission_count,
    (SELECT COUNT(*) FROM users) as user_count,
    (SELECT COUNT(*) FROM material_categories) as category_count,
    (SELECT COUNT(*) FROM warehouses) as warehouse_count,
    (SELECT COUNT(*) FROM production_lines) as line_count;