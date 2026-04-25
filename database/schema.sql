-- 续接上面的SQL

-- 工单工序表（续）
    completed_quantity INTEGER DEFAULT 0,
    defective_quantity INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    UNIQUE(work_order_id, step_number)
);

-- ============================================
-- 7. 质量管理系统
-- ============================================

-- 质量检验表
CREATE TABLE quality_inspections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inspection_number VARCHAR(50) NOT NULL UNIQUE,
    inspection_type VARCHAR(20) NOT NULL, -- INCOMING, PROCESS, FINAL, RETURN
    material_id UUID REFERENCES materials(id),
    product_id UUID REFERENCES products(id),
    batch_number VARCHAR(50) NOT NULL,
    supplier_id UUID REFERENCES suppliers(id),
    inspector_id UUID REFERENCES users(id) NOT NULL,
    inspection_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    inspection_method VARCHAR(20) NOT NULL, -- SAMPLING, FULL, SPECIAL
    sample_size INTEGER,
    total_quantity INTEGER NOT NULL,
    qualified_quantity INTEGER DEFAULT 0,
    defective_quantity INTEGER DEFAULT 0,
    rework_quantity INTEGER DEFAULT 0,
    scrap_quantity INTEGER DEFAULT 0,
    pass_rate DECIMAL(5, 2) DEFAULT 0,
    inspection_result VARCHAR(20) DEFAULT 'PENDING', -- PENDING, PASS, FAIL, REWORK
    decision_by UUID REFERENCES users(id),
    decision_date TIMESTAMP,
    decision_notes TEXT,
    status VARCHAR(20) DEFAULT 'DRAFT', -- DRAFT, IN_PROGRESS, COMPLETED, CANCELLED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 质量缺陷表
CREATE TABLE quality_defects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    defect_number VARCHAR(50) NOT NULL UNIQUE,
    inspection_id UUID REFERENCES quality_inspections(id) ON DELETE CASCADE,
    defect_type VARCHAR(20) NOT NULL, -- MATERIAL, PROCESS, DESIGN, PACKAGING
    defect_category VARCHAR(50) NOT NULL,
    defect_code VARCHAR(20) NOT NULL,
    defect_description TEXT NOT NULL,
    defect_location VARCHAR(100),
    defect_position_x DECIMAL(10, 6),
    defect_position_y DECIMAL(10, 6),
    defect_position_z DECIMAL(10, 6),
    defect_quantity INTEGER DEFAULT 1 NOT NULL,
    severity_level VARCHAR(20) DEFAULT 'MINOR', -- MINOR, MAJOR, CRITICAL
    defect_source VARCHAR(20), -- SUPPLIER, PROCESS, EQUIPMENT, OPERATOR, ENVIRONMENT, OTHER
    root_cause TEXT,
    temporary_action TEXT,
    permanent_action TEXT,
    responsible_person UUID REFERENCES users(id),
    due_date TIMESTAMP,
    defect_image_url VARCHAR(500),
    analysis_image_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'OPEN', -- OPEN, IN_ANALYSIS, ACTION_PLANNED, ACTION_COMPLETED, CLOSED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 质量标准表
CREATE TABLE quality_standards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    standard_code VARCHAR(50) NOT NULL UNIQUE,
    standard_name VARCHAR(100) NOT NULL,
    standard_type VARCHAR(20) NOT NULL, -- MATERIAL, PROCESS, PRODUCT
    material_id UUID REFERENCES materials(id),
    product_id UUID REFERENCES products(id),
    process_id UUID REFERENCES product_processes(id),
    inspection_items JSONB NOT NULL,
    acceptance_criteria JSONB NOT NULL,
    sampling_plan JSONB,
    test_methods JSONB,
    reference_documents JSONB,
    version VARCHAR(20) NOT NULL DEFAULT '1.0',
    effective_date DATE NOT NULL,
    expiration_date DATE,
    is_latest BOOLEAN DEFAULT TRUE NOT NULL,
    status VARCHAR(20) DEFAULT 'DRAFT', -- DRAFT, APPROVED, OBSOLETE
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 测试记录表
CREATE TABLE test_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_number VARCHAR(50) NOT NULL UNIQUE,
    work_order_id UUID REFERENCES work_orders(id),
    product_id UUID REFERENCES products(id) NOT NULL,
    batch_number VARCHAR(50) NOT NULL,
    tester_id UUID REFERENCES users(id) NOT NULL,
    test_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    test_type VARCHAR(20) NOT NULL, -- FUNCTIONAL, PERFORMANCE, RELIABILITY, SAFETY
    test_standard_id UUID REFERENCES quality_standards(id),
    equipment_id UUID,
    equipment_serial VARCHAR(50),
    calibration_date TIMESTAMP,
    test_items JSONB NOT NULL,
    overall_result VARCHAR(20) DEFAULT 'PENDING', -- PASS, FAIL, PENDING
    pass_count INTEGER DEFAULT 0,
    fail_count INTEGER DEFAULT 0,
    total_items INTEGER DEFAULT 0,
    pass_rate DECIMAL(5, 2) DEFAULT 0,
    notes TEXT,
    attachments JSONB,
    status VARCHAR(20) DEFAULT 'IN_PROGRESS', -- IN_PROGRESS, COMPLETED, REVIEWED, ARCHIVED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- ============================================
-- 8. 出货管理系统
-- ============================================

-- 客户表
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_code VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(100) NOT NULL,
    customer_type VARCHAR(20) DEFAULT 'DOMESTIC', -- DOMESTIC, INTERNATIONAL, DISTRIBUTOR, RETAILER, OEM
    contact_person VARCHAR(50) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    contact_email VARCHAR(100),
    billing_address TEXT NOT NULL,
    shipping_address TEXT,
    city VARCHAR(50),
    province VARCHAR(50),
    country VARCHAR(50) DEFAULT '中国',
    postal_code VARCHAR(20),
    credit_limit DECIMAL(15, 2) DEFAULT 0,
    payment_terms VARCHAR(50),
    tax_number VARCHAR(50),
    customer_rating VARCHAR(1) DEFAULT 'B', -- A, B, C, D
    satisfaction_score DECIMAL(5, 2) DEFAULT 0,
    order_frequency INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE, BLACKLISTED
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 出货单表
CREATE TABLE shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_number VARCHAR(50) NOT NULL UNIQUE,
    customer_order_number VARCHAR(50),
    customer_id UUID REFERENCES customers(id),
    customer_name VARCHAR(100) NOT NULL,
    customer_address TEXT NOT NULL,
    customer_contact VARCHAR(50),
    customer_phone VARCHAR(20),
    shipment_type VARCHAR(20) DEFAULT 'STANDARD', -- STANDARD, EXPRESS, URGENT, INTERNATIONAL
    planned_ship_date TIMESTAMP NOT NULL,
    actual_ship_date TIMESTAMP,
    planned_delivery_date TIMESTAMP NOT NULL,
    actual_delivery_date TIMESTAMP,
    logistics_provider VARCHAR(50),
    tracking_number VARCHAR(100),
    vehicle_number VARCHAR(20),
    driver_name VARCHAR(50),
    driver_phone VARCHAR(20),
    package_count INTEGER DEFAULT 1 NOT NULL,
    total_weight DECIMAL(15, 3),
    total_volume DECIMAL(15, 3),
    packaging_type VARCHAR(50),
    freight_charges DECIMAL(15, 2) DEFAULT 0,
    insurance_charges DECIMAL(15, 2) DEFAULT 0,
    other_charges DECIMAL(15, 2) DEFAULT 0,
    total_charges DECIMAL(15, 2) DEFAULT 0,
    payment_status VARCHAR(20) DEFAULT 'UNPAID', -- UNPAID, PARTIAL, PAID
    status VARCHAR(20) DEFAULT 'PLANNED', -- PLANNED, PICKING, PACKING, LOADING, IN_TRANSIT, DELIVERED, CANCELLED
    notes TEXT,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 出货单明细表
CREATE TABLE shipment_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID REFERENCES shipments(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) NOT NULL,
    batch_number VARCHAR(50),
    planned_quantity INTEGER NOT NULL,
    actual_quantity INTEGER NOT NULL,
    unit VARCHAR(20) NOT NULL DEFAULT '个',
    package_number VARCHAR(50),
    weight DECIMAL(15, 3),
    volume DECIMAL(15, 3),
    dimensions VARCHAR(50),
    unit_price DECIMAL(15, 2) NOT NULL,
    total_price DECIMAL(15, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'PLANNED', -- PLANNED, PICKED, PACKED, LOADED, SHIPPED
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 出货计划表
CREATE TABLE shipment_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_number VARCHAR(50) NOT NULL UNIQUE,
    plan_name VARCHAR(100) NOT NULL,
    plan_type VARCHAR(20) DEFAULT 'DAILY', -- DAILY, WEEKLY, MONTHLY, SPECIAL
    plan_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    warehouse_id UUID REFERENCES warehouses(id) NOT NULL,
    loading_dock VARCHAR(50),
    assigned_staff JSONB,
    vehicle_count INTEGER DEFAULT 1 NOT NULL,
    vehicle_types JSONB,
    driver_requirements JSONB,
    status VARCHAR(20) DEFAULT 'DRAFT', -- DRAFT, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 出货计划关联表
CREATE TABLE plan_shipment_association (
    plan_id UUID REFERENCES shipment_plans(id) ON DELETE CASCADE,
    shipment_id UUID REFERENCES shipments(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (plan_id, shipment_id)
);

-- 物流跟踪表
CREATE TABLE logistics_infos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID REFERENCES shipments(id) ON DELETE CASCADE,
    tracking_number VARCHAR(100) NOT NULL,
    current_location VARCHAR(200),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    status VARCHAR(20) DEFAULT 'PICKED_UP', -- PICKED_UP, IN_TRANSIT, AT_HUB, OUT_FOR_DELIVERY, DELIVERED, DELAYED, EXCEPTION
    status_description TEXT,
    status_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    estimated_delivery TIMESTAMP,
    contact_person VARCHAR(50),
    contact_phone VARCHAR(20),
    signature_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- ============================================
-- 9. 设备管理系统
-- ============================================

-- 设备表
CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_code VARCHAR(50) NOT NULL UNIQUE,
    equipment_name VARCHAR(100) NOT NULL,
    equipment_type VARCHAR(50),
    model VARCHAR(100),
    serial_number VARCHAR(100),
    manufacturer VARCHAR(100),
    purchase_date DATE,
    purchase_price DECIMAL(15, 2),
    installation_date DATE,
    location VARCHAR(200),
    production_line_id UUID REFERENCES production_lines(id),
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE, MAINTENANCE, REPAIR, DECOMMISSIONED
    current_status VARCHAR(20) DEFAULT 'IDLE', -- IDLE, RUNNING, STOPPED, FAULT
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- 设备维护记录表
CREATE TABLE equipment_maintenance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    maintenance_number VARCHAR(50) NOT NULL UNIQUE,
    maintenance_type VARCHAR(20) NOT NULL, -- PREVENTIVE, CORRECTIVE, PREDICTIVE
    scheduled_date DATE NOT NULL,
    actual_date DATE,
    maintenance_items JSONB NOT NULL,
    performed_by UUID REFERENCES users(id),
    duration_minutes INTEGER,
    cost DECIMAL(15, 2),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'SCHEDULED', -- SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- ============================================
-- 10. 索引优化
-- ============================================

-- 用户表索引
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_users_is_active ON users(is_active);

-- 产品表索引
CREATE INDEX idx_products_product_code ON products(product_code);
CREATE INDEX idx_products_status ON products(status);

-- 物料表索引
CREATE INDEX idx_materials_material_code ON materials(material_code);
CREATE INDEX idx_materials_category_id ON materials(category_id);
CREATE INDEX idx_materials_status ON materials(status);

-- 供应商表索引
CREATE INDEX idx_suppliers_supplier_code ON suppliers(supplier_code);
CREATE INDEX idx_suppliers_status ON suppliers(status);
CREATE INDEX idx_suppliers_overall_score ON suppliers(overall_score);

-- 库存表索引
CREATE INDEX idx_stock_levels_material_id ON stock_levels(material_id);
CREATE INDEX idx_stock_levels_warehouse_id ON stock_levels(warehouse_id);
CREATE INDEX idx_stock_levels_batch_number ON stock_levels(batch_number);
CREATE INDEX idx_stock_levels_expiration_date ON stock_levels(expiration_date);

-- 生产订单索引
CREATE INDEX idx_production_orders_order_number ON production_orders(order_number);
CREATE INDEX idx_production_orders_status ON production_orders(status);
CREATE INDEX idx_production_orders_planned_end_date ON production_orders(planned_end_date);

-- 工单索引
CREATE INDEX idx_work_orders_work_order_number ON work_orders(work_order_number);
CREATE INDEX idx_work_orders_production_order_id ON work_orders(production_order_id);
CREATE INDEX idx_work_orders_status ON work_orders(status);

-- 质量检验索引
CREATE INDEX idx_quality_inspections_inspection_number ON quality_inspections(inspection_number);
CREATE INDEX idx_quality_inspections_inspection_type ON quality_inspections(inspection_type);
CREATE INDEX idx_quality_inspections_batch_number ON quality_inspections(batch_number);

-- 出货单索引
CREATE INDEX idx_shipments_shipment_number ON shipments(shipment_number);
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_planned_ship_date ON shipments(planned_ship_date);

-- ============================================
-- 11. 视图
-- ============================================

-- 库存汇总视图
CREATE VIEW vw_inventory_summary AS
SELECT 
    m.material_code,
    m.material_name,
    m.unit,
    COALESCE(SUM(sl.quantity), 0) as total_quantity,
    COALESCE(SUM(sl.reserved_quantity), 0) as total_reserved,
    COALESCE(SUM(sl.available_quantity), 0) as total_available,
    COUNT(DISTINCT sl.warehouse_id) as warehouse_count,
    MIN(sl.expiration_date) as earliest_expiry
FROM materials m
LEFT JOIN stock_levels sl ON m.id = sl.material_id AND sl.is_deleted = FALSE
WHERE m.is_deleted = FALSE
GROUP BY m.id, m.material_code, m.material_name, m.unit;

-- 生产进度视图
CREATE VIEW vw_production_progress AS
SELECT 
    po.order_number,
    p.product_code,
    p.product_name,
    po.planned_quantity,
    po.completed_quantity,
    po.progress_percentage,
    po.planned_start_date,
    po.planned_end_date,
    po.status,
    COUNT(DISTINCT wo.id) as work_order_count,
    SUM(CASE WHEN wo.status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_work_orders
FROM production_orders po
JOIN products p ON po.product_id = p.id
LEFT JOIN work_orders wo ON po.id = wo.production_order_id AND wo.is_deleted = FALSE
WHERE po.is_deleted = FALSE
GROUP BY po.id, p.id;

-- 质量统计视图
CREATE VIEW vw_quality_statistics AS
SELECT 
    qi.inspection_type,
    COUNT(*) as total_inspections,
    SUM(qi.total_quantity) as total_quantity,
    SUM(qi.qualified_quantity) as total_qualified,
    SUM(qi.defective_quantity) as total_defective,
    AVG(qi.pass_rate) as avg_pass_rate,
    MIN(qi.inspection_date) as first_inspection,
    MAX(qi.inspection_date) as last_inspection
FROM quality_inspections qi
WHERE qi.is_deleted = FALSE AND qi.status = '