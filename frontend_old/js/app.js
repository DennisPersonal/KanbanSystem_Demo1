// MES前端应用主JavaScript文件

// API配置
const API_BASE_URL = 'http://localhost:5000/api/v1';

// 全局状态
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// 工具函数
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
}

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('zh-CN');
}

function getStatusClass(status) {
    const statusMap = {
        'ACTIVE': 'status-active',
        'IN_PROGRESS': 'status-active',
        'COMPLETED': 'status-active',
        'PLANNED': 'status-pending',
        'SCHEDULED': 'status-pending',
        'PENDING': 'status-pending',
        'INACTIVE': 'status-inactive',
        'CANCELLED': 'status-inactive',
        'FAILED': 'status-inactive'
    };
    return statusMap[status] || 'status-pending';
}

function getStatusText(status) {
    const statusMap = {
        'ACTIVE': '活跃',
        'IN_PROGRESS': '进行中',
        'COMPLETED': '已完成',
        'PLANNED': '已计划',
        'SCHEDULED': '已排程',
        'PENDING': '待处理',
        'INACTIVE': '未激活',
        'CANCELLED': '已取消',
        'FAILED': '失败'
    };
    return statusMap[status] || status;
}

// 显示通知
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    container.appendChild(notification);
    
    // 自动移除通知
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            container.removeChild(notification);
        }, 300);
    }, 3000);
}

// API请求封装
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': authToken ? `Bearer ${authToken}` : ''
        }
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    try {
        const response = await fetch(url, finalOptions);
        
        if (response.status === 401) {
            // Token过期，清除本地存储
            localStorage.removeItem('authToken');
            authToken = null;
            showLoginModal();
            throw new Error('认证已过期，请重新登录');
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `请求失败: ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error('API请求错误:', error);
        showNotification(error.message, 'error');
        throw error;
    }
}

// 认证相关函数
async function performLogin(username, password) {
    try {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        if (data.success) {
            authToken = data.data.access_token;
            localStorage.setItem('authToken', authToken);
            currentUser = data.data.user;
            
            updateUserInfo();
            closeModal('loginModal');
            showNotification('登录成功', 'success');
            
            // 重新加载数据
            loadDashboardData();
            
            return true;
        }
    } catch (error) {
        // 错误已在apiRequest中处理
        return false;
    }
}

async function fetchUserProfile() {
    try {
        const data = await apiRequest('/auth/profile');
        currentUser = data.data;
        updateUserInfo();
    } catch (error) {
        // Token可能过期，清除本地存储
        localStorage.removeItem('authToken');
        authToken = null;
        showLoginModal();
    }
}

function logout() {
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    showLoginModal();
    showNotification('已退出登录', 'info');
}

// 页面加载函数
function loadPage(pageName) {
    // 更新导航激活状态
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // 根据页面名称加载不同内容
    switch(pageName) {
        case 'dashboard':
            loadDashboardPage();
            break;
        case 'products':
            loadProductsPage();
            break;
        case 'materials':
            loadMaterialsPage();
            break;
        case 'suppliers':
            loadSuppliersPage();
            break;
        case 'inventory':
            loadInventoryPage();
            break;
        case 'production':
            loadProductionPage();
            break;
        case 'quality':
            loadQualityPage();
            break;
        case 'shipments':
            loadShipmentsPage();
            break;
        case 'reports':
            loadReportsPage();
            break;
        case 'settings':
            loadSettingsPage();
            break;
    }
}

// 仪表板页面
async function loadDashboardData() {
    if (!authToken) return;
    
    try {
        // 加载生产订单
        const productionData = await apiRequest('/production/orders?status=IN_PROGRESS&per_page=5');
        updateProductionProgress(productionData.data.orders || []);
        
        // 加载统计数据
        await loadDashboardStatistics();
        
    } catch (error) {
        console.error('加载仪表板数据错误:', error);
    }
}

async function loadDashboardStatistics() {
    try {
        // 这里可以添加更多的统计API调用
        // 暂时使用模拟数据
        updateStatistics();
    } catch (error) {
        console.error('加载统计数据错误:', error);
    }
}

function updateProductionProgress(orders) {
    const tbody = document.getElementById('productionProgress');
    
    if (!tbody) return;
    
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-clipboard-list"></i>
                    </div>
                    <div>暂无进行中的生产订单</div>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    orders.forEach(order => {
        const progress = order.progress_percentage || 0;
        const statusClass = getStatusClass(order.status);
        const statusText = getStatusText(order.status);
        
        html += `
            <tr>
                <td>${order.order_number}</td>
                <td>${order.product?.product_name || 'N/A'}</td>
                <td>${order.planned_quantity}</td>
                <td>${order.completed_quantity || 0}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="flex: 1; height: 8px; background-color: var(--border-color); border-radius: 4px;">
                            <div style="width: ${progress}%; height: 100%; background-color: var(--primary-color); border-radius: 4px;"></div>
                        </div>
                        <span>${progress}%</span>
                    </div>
                </td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${formatDate(order.planned_end_date)}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function updateStatistics() {
    // 模拟数据 - 实际应用中应该从API获取
    const todayProduction = document.getElementById('todayProduction');
    const yieldRate = document.getElementById('yieldRate');
    const equipmentEfficiency = document.getElementById('equipmentEfficiency');
    const activeOrders = document.getElementById('activeOrders');
    const materialShortage = document.getElementById('materialShortage');
    const deliveryRisk = document.getElementById('deliveryRisk');
    const maintenanceDue = document.getElementById('maintenanceDue');
    
    if (todayProduction) todayProduction.textContent = '1,245';
    if (yieldRate) yieldRate.textContent = '98.5%';
    if (equipmentEfficiency) equipmentEfficiency.textContent = '87.2%';
    if (activeOrders) activeOrders.textContent = '12';
    if (materialShortage) materialShortage.textContent = '3 种';
    if (deliveryRisk) deliveryRisk.textContent = '2 单';
    if (maintenanceDue) maintenanceDue.textContent = '5 台';
}

// 产品管理页面
async function loadProductsPage() {
    const content = `
        <div class="page-header">
            <h2 class="page-title">产品管理</h2>
            <div class="page-actions">
                <button class="btn btn-secondary" onclick="refreshProducts()">
                    <i class="fas fa-sync-alt"></i> 刷新
                </button>
                <button class="btn btn-primary" onclick="showCreateProductModal()">
                    <i class="fas fa-plus"></i> 新建产品
                </button>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <div class="card-title">产品列表</div>
                <div style="display: flex; gap: 10px;">
                    <input type="text" class="form-control" style="width: 200px;" id="productSearch" placeholder="搜索产品..." onkeyup="searchProducts()">
                    <select class="form-control" style="width: 150px;" id="productStatusFilter" onchange="filterProducts()">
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
                            <th>产品代码</th>
                            <th>产品名称</th>
                            <th>产品类型</th>
                            <th>规格</th>
                            <th>单位</th>
                            <th>标准成本</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody id="productsTableBody">
                        <tr>
                            <td colspan="8" class="empty-state">
                                <div class="loading">
                                    <div class="spinner"></div>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div style="padding: 15px; display: flex; justify-content: space-between; align-items: center;">
                <div id="productsPaginationInfo"></div>
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-secondary" id="prevPageBtn" onclick="changeProductsPage(-1)" disabled>上一页</button>
                    <button class="btn btn-secondary" id="nextPageBtn" onclick="changeProductsPage(1)" disabled>下一页</button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('pageContent').innerHTML = content;
    loadProducts();
}

let currentProductsPage = 1;
let productsTotalPages = 1;

async function loadProducts(page = 1) {
    try {
        const search = document.getElementById('productSearch')?.value || '';
        const status = document.getElementById('productStatusFilter')?.value || '';
        
        let url = `/products?page=${page}&per_page=10`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        if (status) url += `&status=${status}`;
        
        const data = await apiRequest(url);
        const products = data.data.products || [];
        const pagination = data.data.pagination || {};
        
        currentProductsPage = pagination.page || 1;
        productsTotalPages = pagination.pages || 1;
        
        updateProductsTable(products);
        updateProductsPagination(pagination);
        
    } catch (error) {
        console.error('加载产品列表错误:', error);
    }
}

function updateProductsTable(products) {
    const tbody = document.getElementById('productsTableBody');
    
    if (!tbody) return;
    
    if (products.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-box"></i>
                    </div>
                    <div>暂无产品数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    products.forEach(product => {
        const statusClass = getStatusClass(product.status);
        const statusText = getStatusText(product.status);
        
        html += `
            <tr>
                <td>${product.product_code}</td>
                <td>${product.product_name}</td>
                <td>${product.product_type || 'N/A'}</td>
                <td>${product.specifications || 'N/A'}</td>
                <td>${product.unit || 'N/A'}</td>
                <td>${product.standard_cost || 0}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn btn-secondary" style="padding: 5px 10px; font-size: 12px;" onclick="viewProduct('${product.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-secondary" style="padding: 5px 10px; font-size: 12px;" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function updateProductsPagination(pagination) {
    const info = document.getElementById('productsPaginationInfo');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    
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

function refreshProducts() {
    loadProducts(1);
}

function searchProducts() {
    loadProducts(1);
}

function filterProducts() {
    loadProducts(1);
}

function changeProductsPage(delta) {
    const newPage = currentProductsPage + delta;
    if (newPage >= 1 && newPage <= productsTotalPages) {
        loadProducts(newPage);
    }
}

function showCreateProductModal() {
    // 这里应该显示创建产品的模态框
    showNotification('创建产品功能开发中', 'info');
}

function viewProduct(productId) {
    // 这里应该显示产品详情
    showNotification(`查看产品 ${productId}`, 'info');
}

function editProduct(productId) {
    // 这里应该显示编辑产品的模态框
    showNotification(`编辑产品 ${productId}`, 'info');
}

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
                <div style="display: flex; gap: