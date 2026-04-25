// MES前端页面模块

// 物料管理页面
async function loadMaterialsPage() {
    const content = `
        <div class="page-header">
            <h2 class="page-title">物料管理</h2>
            <div class="page-actions">
                <button class="btn btn-secondary" onclick="refreshMaterials()">
                    <i class="fas fa-sync-alt"></i> 刷新
                </button>
                <button class="btn btn-primary" onclick="showCreateMaterialModal()">
                    <i class="fas fa-plus"></i> 新建物料
                </button>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <div class="card-title">物料列表</div>
                <div style="display: flex; gap: 10px;">
                    <input type="text" class="form-control" style="width: 200px;" id="materialSearch" placeholder="搜索物料..." onkeyup="searchMaterials()">
                    <select class="form-control" style="width: 150px;" id="materialStatusFilter" onchange="filterMaterials()">
                        <option value="">所有状态</option>
                        <option value="ACTIVE">活跃</option>
                        <option value="INACTIVE">未激活</option>
                    </select>
                </div>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>物料代码</th>
                            <th>物料名称</th>
                            <th>分类</th>
                            <th>单位</th>
                            <th>安全库存</th>
                            <th>最大库存</th>
                            <th>当前库存</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody id="materialsTableBody">
                        <tr>
                            <td colspan="9" class="empty-state">
                                <div class="loading">
                                    <div class="spinner"></div>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div style="padding: 15px; display: flex; justify-content: space-between; align-items: center;">
                <div id="materialsPaginationInfo"></div>
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-secondary" id="prevMaterialPageBtn" onclick="changeMaterialsPage(-1)" disabled>上一页</button>
                    <button class="btn btn-secondary" id="nextMaterialPageBtn" onclick="changeMaterialsPage(1)" disabled>下一页</button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('pageContent').innerHTML = content;
    loadMaterials();
}

let currentMaterialsPage = 1;
let materialsTotalPages = 1;

async function loadMaterials(page = 1) {
    try {
        const search = document.getElementById('materialSearch')?.value || '';
        const status = document.getElementById('materialStatusFilter')?.value || '';
        
        let url = `/materials?page=${page}&per_page=10&include_stock=true`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        if (status) url += `&status=${status}`;
        
        const data = await apiRequest(url);
        const materials = data.data.materials || [];
        const pagination = data.data.pagination || {};
        
        currentMaterialsPage = pagination.page || 1;
        materialsTotalPages = pagination.pages || 1;
        
        updateMaterialsTable(materials);
        updateMaterialsPagination(pagination);
        
    } catch (error) {
        console.error('加载物料列表错误:', error);
    }
}

function updateMaterialsTable(materials) {
    const tbody = document.getElementById('materialsTableBody');
    
    if (!tbody) return;
    
    if (materials.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-cube"></i>
                    </div>
                    <div>暂无物料数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    materials.forEach(material => {
        const statusClass = getStatusClass(material.status);
        const statusText = getStatusText(material.status);
        const currentStock = material.stock?.total_available || 0;
        
        // 库存状态
        let stockStatus = 'normal';
        if (currentStock <= 0) {
            stockStatus = 'out-of-stock';
        } else if (currentStock < material.safety_stock) {
            stockStatus = 'low-stock';
        }
        
        html += `
            <tr>
                <td>${material.material_code}</td>
                <td>${material.material_name}</td>
                <td>${material.category?.category_name || 'N/A'}</td>
                <td>${material.unit || 'N/A'}</td>
                <td>${material.safety_stock}</td>
                <td>${material.max_stock}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <span>${currentStock}</span>
                        ${stockStatus === 'low-stock' ? '<i class="fas fa-exclamation-triangle" style="color: var(--warning-color);"></i>' : ''}
                        ${stockStatus === 'out-of-stock' ? '<i class="fas fa-times-circle" style="color: var(--danger-color);"></i>' : ''}
                    </div>
                </td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="viewMaterial('${material.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="editMaterial('${material.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function updateMaterialsPagination(pagination) {
    const info = document.getElementById('materialsPaginationInfo');
    const prevBtn = document.getElementById('prevMaterialPageBtn');
    const nextBtn = document.getElementById('nextMaterialPageBtn');
    
    if (info) {
        info.textContent = `第 ${pagination.page} 页，共 ${pagination.pages} 页，总计 ${pagination.total} 条记录`;
    }
    
    if (prevBtn) {
        prevBtn.disabled = pagination.page <= 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = pagination.page >= pagination.pages;
    }
}

function refreshMaterials() {
    loadMaterials(1);
}

function searchMaterials() {
    loadMaterials(1);
}

function filterMaterials() {
    loadMaterials(1);
}

function changeMaterialsPage(delta) {
    const newPage = currentMaterialsPage + delta;
    if (newPage >= 1 && newPage <= materialsTotalPages) {
        loadMaterials(newPage);
    }
}

function showCreateMaterialModal() {
    const modalContent = `
        <div class="modal-header">
            <h3 class="modal-title">新建物料</h3>
            <button class="modal-close" onclick="closeModal('createMaterialModal')">&times;</button>
        </div>
        <div class="modal-body">
            <form id="createMaterialForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">物料代码 *</label>
                        <input type="text" class="form-control" id="materialCode" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">物料名称 *</label>
                        <input type="text" class="form-control" id="materialName" required>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">单位 *</label>
                        <input type="text" class="form-control" id="materialUnit" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">分类</label>
                        <select class="form-control" id="materialCategory">
                            <option value="">选择分类</option>
                            <!-- 分类选项将通过JavaScript动态加载 -->
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">安全库存 *</label>
                        <input type="number" class="form-control" id="safetyStock" min="0" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">最大库存 *</label>
                        <input type="number" class="form-control" id="maxStock" min="0" step="0.01" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">描述</label>
                    <textarea class="form-control" id="materialDescription" rows="3"></textarea>
                </div>
            </form>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('createMaterialModal')">取消</button>
            <button class="btn btn-primary" onclick="createMaterial()">创建</button>
        </div>
    `;
    
    showModal('createMaterialModal', modalContent);
    loadMaterialCategories();
}

async function loadMaterialCategories() {
    try {
        const data = await apiRequest('/materials/categories');
        const categories = data.data.categories || [];
        
        const select = document.getElementById('materialCategory');
        if (select) {
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = `${category.category_code} - ${category.category_name}`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('加载物料分类错误:', error);
    }
}

async function createMaterial() {
    try {
        const formData = {
            material_code: document.getElementById('materialCode').value,
            material_name: document.getElementById('materialName').value,
            unit: document.getElementById('materialUnit').value,
            safety_stock: parseFloat(document.getElementById('safetyStock').value),
            max_stock: parseFloat(document.getElementById('maxStock').value),
            description: document.getElementById('materialDescription').value
        };
        
        const categoryId = document.getElementById('materialCategory').value;
        if (categoryId) {
            formData.category_id = categoryId;
        }
        
        const data = await apiRequest('/materials', {
            method: 'POST',
            body: JSON.stringify(formData)
        });
        
        closeModal('createMaterialModal');
        showNotification('物料创建成功', 'success');
        refreshMaterials();
        
    } catch (error) {
        console.error('创建物料错误:', error);
    }
}

function viewMaterial(materialId) {
    // 这里应该显示物料详情
    showNotification(`查看物料 ${materialId}`, 'info');
}

function editMaterial(materialId) {
    // 这里应该显示编辑物料的模态框
    showNotification(`编辑物料 ${materialId}`, 'info');
}

// 供应商管理页面
async function loadSuppliersPage() {
    const content = `
        <div class="page-header">
            <h2 class="page-title">供应商管理</h2>
            <div class="page-actions">
                <button class="btn btn-secondary" onclick="refreshSuppliers()">
                    <i class="fas fa-sync-alt"></i> 刷新
                </button>
                <button class="btn btn-primary" onclick="showCreateSupplierModal()">
                    <i class="fas fa-plus"></i> 新建供应商
                </button>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <div class="card-title">供应商列表</div>
                <div style="display: flex; gap: 10px;">
                    <input type="text" class="form-control" style="width: 200px;" id="supplierSearch" placeholder="搜索供应商..." onkeyup="searchSuppliers()">
                    <select class="form-control" style="width: 150px;" id="supplierStatusFilter" onchange="filterSuppliers()">
                        <option value="">所有状态</option>
                        <option value="ACTIVE">活跃</option>
                        <option value="INACTIVE">未激活</option>
                    </select>
                    <select class="form-control" style="width: 150px;" id="supplierRatingFilter" onchange="filterSuppliers()">
                        <option value="">所有评级</option>
                        <option value="A">A级</option>
                        <option value="B">B级</option>
                        <option value="C">C级</option>
                        <option value="D">D级</option>
                    </select>
                </div>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>供应商代码</th>
                            <th>供应商名称</th>
                            <th>类型</th>
                            <th>联系人</th>
                            <th>电话</th>
                            <th>评级</th>
                            <th>综合评分</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody id="suppliersTableBody">
                        <tr>
                            <td colspan="9" class="empty-state">
                                <div class="loading">
                                    <div class="spinner"></div>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div style="padding: 15px; display: flex; justify-content: space-between; align-items: center;">
                <div id="suppliersPaginationInfo"></div>
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-secondary" id="prevSupplierPageBtn" onclick="changeSuppliersPage(-1)" disabled>上一页</button>
                    <button class="btn btn-secondary" id="nextSupplierPageBtn" onclick="changeSuppliersPage(1)" disabled>下一页</button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('pageContent').innerHTML = content;
    loadSuppliers();
}

let currentSuppliersPage = 1;
let suppliersTotalPages = 1;

async function loadSuppliers(page = 1) {
    try {
        const search = document.getElementById('supplierSearch')?.value || '';
        const status = document.getElementById('supplierStatusFilter')?.value || '';
        const rating = document.getElementById('supplierRatingFilter')?.value || '';
        
        let url = `/suppliers?page=${page}&per_page=10`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        if (status) url += `&status=${status}`;
        if (rating) url += `&rating=${rating}`;
        
        const data = await apiRequest(url);
        const suppliers = data.data.suppliers || [];
        const pagination = data.data.pagination || {};
        
        currentSuppliersPage = pagination.page || 1;
        suppliersTotalPages = pagination.pages || 1;
        
        updateSuppliersTable(suppliers);
        updateSuppliersPagination(pagination);
        
    } catch (error) {
        console.error('加载供应商列表错误:', error);
    }
}

function updateSuppliersTable(suppliers) {
    const tbody = document.getElementById('suppliersTableBody');
    
    if (!tbody) return;
    
    if (suppliers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-truck"></i>
                    </div>
                    <div>暂无供应商数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    suppliers.forEach(supplier => {
        const statusClass = getStatusClass(supplier.status);
        const statusText = getStatusText(supplier.status);
        
        // 评级颜色
        let ratingColor = 'var(--text-secondary)';
        if (supplier.rating === 'A') ratingColor = 'var(--success-color)';
        else if (supplier.rating === 'B') ratingColor = 'var(--info-color)';
        else if (supplier.rating === 'C') ratingColor = 'var(--warning-color)';
        else if (supplier.rating === 'D') ratingColor = 'var(--danger-color)';
        
        html += `
            <tr>
                <td>${supplier.supplier_code}</td>
                <td>${supplier.supplier_name}</td>
                <td>${supplier.supplier_type || 'N/A'}</td>
                <td>${supplier.contact_person || 'N/A'}</td>
                <td>${supplier.contact_phone || 'N/A'}</td>
                <td>
                    <span style="color: ${ratingColor}; font-weight: bold;">
                        ${supplier.rating || 'N/A'}
                    </span>
                </td>
                <td>
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <span>${supplier.overall_score?.toFixed(1) || '0.0'}</span>
                        <div style="width: 60px; height: 6px; background-color: var(--border-color); border-radius: 3px;">
                            <div style="width: ${supplier.overall_score || 0}%; height: 100%; background-color: var(--primary-color); border-radius: 3px;"></div>
                        </div>
                    </div>
                </td>
