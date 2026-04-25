// MES前端工具函数

// 模态框管理
const modalManager = {
    modals: {},
    
    show: function(modalId, content) {
        // 创建模态框容器
        let modal = document.getElementById(modalId);
        if (!modal) {
            modal = document.createElement('div');
            modal.id = modalId;
            modal.className = 'modal';
            modal.style.display = 'none';
            document.body.appendChild(modal);
        }
        
        // 创建模态框内容
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.innerHTML = content;
        
        modal.innerHTML = '';
        modal.appendChild(modalContent);
        
        // 显示模态框
        modal.style.display = 'flex';
        this.modals[modalId] = modal;
        
        // 添加ESC键关闭功能
        const closeOnEsc = (e) => {
            if (e.key === 'Escape') {
                this.close(modalId);
            }
        };
        
        modal._closeOnEsc = closeOnEsc;
        document.addEventListener('keydown', closeOnEsc);
    },
    
    close: function(modalId) {
        const modal = this.modals[modalId];
        if (modal) {
            modal.style.display = 'none';
            
            // 移除ESC键监听
            if (modal._closeOnEsc) {
                document.removeEventListener('keydown', modal._closeOnEsc);
                delete modal._closeOnEsc;
            }
        }
    },
    
    closeAll: function() {
        Object.keys(this.modals).forEach(modalId => {
            this.close(modalId);
        });
    }
};

// 显示模态框
function showModal(modalId, content) {
    modalManager.show(modalId, content);
}

// 关闭模态框
function closeModal(modalId) {
    modalManager.close(modalId);
}

// 显示登录模态框
function showLoginModal() {
    const content = `
        <div class="modal-header">
            <h3 class="modal-title">用户登录</h3>
            <button class="modal-close" onclick="closeModal('loginModal')">&times;</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label class="form-label">用户名</label>
                <input type="text" class="form-control" id="loginUsername" placeholder="请输入用户名">
            </div>
            <div class="form-group">
                <label class="form-label">密码</label>
                <input type="password" class="form-control" id="loginPassword" placeholder="请输入密码">
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('loginModal')">取消</button>
            <button class="btn btn-primary" onclick="performLogin()">登录</button>
        </div>
    `;
    
    showModal('loginModal', content);
}

// 更新用户信息显示
function updateUserInfo() {
    if (currentUser) {
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');
        const userAvatar = document.getElementById('userAvatar');
        
        if (userName) {
            userName.textContent = currentUser.full_name || currentUser.username;
        }
        
        if (userRole) {
            userRole.textContent = currentUser.role || '用户';
        }
        
        if (userAvatar) {
            const name = currentUser.full_name || currentUser.username;
            userAvatar.textContent = name.charAt(0).toUpperCase();
        }
    }
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'N/A';
        
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    } catch (error) {
        return 'N/A';
    }
}

// 格式化日期时间
function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    
    try {
        const date = new Date(dateTimeString);
        if (isNaN(date.getTime())) return 'N/A';
        
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    } catch (error) {
        return 'N/A';
    }
}

// 获取状态类名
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
        'FAILED': 'status-inactive',
        'SHIPPED': 'status-active',
        'DELIVERED': 'status-completed',
        'PACKED': 'status-pending',
        'READY': 'status-pending'
    };
    
    return statusMap[status] || 'status-pending';
}

// 获取状态文本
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
        'FAILED': '失败',
        'SHIPPED': '已发货',
        'DELIVERED': '已送达',
        'PACKED': '已打包',
        'READY': '准备就绪'
    };
    
    return statusMap[status] || status;
}

// 显示通知
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    if (!container) {
        // 创建通知容器
        const newContainer = document.createElement('div');
        newContainer.id = 'notificationContainer';
        document.body.appendChild(newContainer);
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    container.appendChild(notification);
    
    // 自动移除通知
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            if (notification.parentNode === container) {
                container.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 验证表单
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = 'var(--danger-color)';
            isValid = false;
        } else {
            input.style.borderColor = '';
        }
    });
    
    return isValid;
}

// 重置表单
function resetForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
        
        // 重置边框颜色
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.style.borderColor = '';
        });
    }
}

// 加载下拉选项
async function loadSelectOptions(selectId, endpoint, valueField = 'id', textField = 'name') {
    try {
        const data = await apiRequest(endpoint);
        const items = data.data[Object.keys(data.data)[0]] || data.data.items || [];
        
        const select = document.getElementById(selectId);
        if (select) {
            // 清空现有选项（保留第一个选项）
            while (select.options.length > 1) {
                select.remove(1);
            }
            
            // 添加新选项
            items.forEach(item => {
                const option = document.createElement('option');
                option.value = item[valueField];
                option.textContent = item[textField] || item[valueField];
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error(`加载下拉选项 ${selectId} 错误:`, error);
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 生成随机颜色
function getRandomColor() {
    const colors = [
        '#1a73e8', '#34a853', '#fbbc05', '#ea4335',
        '#10b981', '#3b82f6', '#8b5cf6', '#ec4899',
        '#14b8a6', '#0ea5e9', '#6366f1', '#8b5cf6'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// 获取首字母头像
function getInitialAvatar(name) {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 复制到剪贴板
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('已复制到剪贴板', 'success');
    }).catch(err => {
        console.error('复制失败:', err);
        showNotification('复制失败', 'error');
    });
}

// 导出数据为CSV
function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        showNotification('没有数据可导出', 'warning');
        return;
    }
    
    // 获取表头
    const headers = Object.keys(data[0]);
    
    // 创建CSV内容
    let csvContent = headers.join(',') + '\n';
    
    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            // 处理包含逗号或引号的值
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        });
        csvContent += values.join(',') + '\n';
    });
    
    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename || `export_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// 加载中状态
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
            </div>
        `;
    }
}

// 空状态
function showEmptyState(elementId, message = '暂无数据', icon = 'fas fa-inbox') {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="${icon}"></i>
                </div>
                <div>${message}</div>
            </div>
        `;
    }
}

// 检查网络状态
function checkNetworkStatus() {
    if (!navigator.onLine) {
        showNotification('网络连接已断开', 'warning');
        return false;
    }
    return true;
}

// 重试请求
async function retryRequest(requestFn, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await requestFn();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            
            // 等待一段时间后重试
            await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
            console.log(`重试请求 (${i + 1}/${maxRetries})`);
        }
    }
}

// 生成唯一ID
function generateId() {
    return 'id_' + Math.random().toString(36).substr(2, 9);
}

// 深度克隆对象
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// 合并对象
function mergeObjects(target, source) {
    return { ...target, ...source };
}

// 数组去重
function uniqueArray(arr, key) {
    if (!key) {
        return [...new Set(arr)];
    }
    
    const seen = new Set();
    return arr.filter(item => {
        const value = item[key];
        if (seen.has(value)) {
            return false;
        }
        seen.add(value);
        return true;
    });
}

// 数组分组
function groupBy(array, key) {
    return array.reduce((result, item) => {
        const groupKey = item[key];
        if (!result[groupKey]) {
            result[groupKey] = [];
        }
        result[groupKey].push(item);
        return result;
    }, {});
}

// 日期范围
function getDateRange(days = 30) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    return {
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0]
    };
}

// 检查权限
function checkPermission(permission) {
    if (!currentUser || !currentUser.permissions) {
        return false;
    }
    
    return currentUser.permissions.includes(permission);
}

// 禁用元素
function disableElement(elementId, disabled = true) {
    const element = document.getElementById(elementId);
    if (element) {
        element.disabled = disabled;
        if (disabled) {
            element.classList.add('disabled');
        } else {
            element.classList.remove('disabled');
        }
    }
}

// 启用元素
function enableElement(elementId) {
    disableElement(elementId, false);
}