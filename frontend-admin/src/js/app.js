// Application Entry Point - 应用主入口
import { Toast } from './components/toast.js';
import { withLoading, formatCurrency, formatDate } from './utils.js';
import { initCustomSelects } from './components/select.js';
import { logger } from './logger.js';

/** 转义 HTML，防止 XSS */
function escapeHtml(text) {
    if (text == null || text === '') return '';
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
}

/** 安全展示字段：空值显示 --，否则转义后展示 */
function safeDisplay(v) {
    return (v != null && v !== '') ? escapeHtml(String(v)) : '--';
}

// 等待 DOM 加载完成
document.addEventListener('DOMContentLoaded', () => {
    logger.info('app', '订单贷 Demo 应用已初始化');
    initializeApp();
});

// 全局未处理 Promise 异常日志，便于问题定位
window.addEventListener('unhandledrejection', (e) => {
    logger.error('app', '未处理的 Promise 异常', e.reason);
});

/**
 * 初始化应用
 */
function initializeApp() {
    // 1. 初始化自定义Select组件
    initCustomSelects();

    // 2. 检查并更新最近动态（从localStorage）
    checkAndUpdateActivityFromStorage();

    // 3. 初始化申请按钮
    initApplyButton();

    // 4. 初始化订单操作按钮
    initOrderActions();

    // 5. 初始化导航链接
    initNavigation();

    // 6. 初始化表单验证
    initFormValidation();

    // 7. 初始化页面交互
    initPageInteractions();

    // 8. 初始化所有按钮功能
    initAllButtonFunctions();

    // 9. 初始化订单搜索功能
    initOrderSearch();

    // 10. 初始化设置页面
    initSettingsPage();

    // 11. 初始化订单详情弹窗
    initOrderDetailModal();

    // 12. 如果是订单管理页面，加载localStorage中的订单
    if (window.location.pathname.includes('orders.html')) {
        loadOrdersFromStorage();
    }

    // 13. 如果是首页，加载localStorage中的最近订单
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        loadRecentOrdersFromStorage();
    }

    // 14. 如果是申请页面，加载localStorage中的最近申请记录
    if (window.location.pathname.includes('apply.html')) {
        loadRecentApplicationsFromStorage();
    }

    // 15. 监听订单更新事件（跨页面更新）
    window.addEventListener('orderUpdated', (e) => {
        const order = e.detail;
        // 如果在首页，更新最近订单列表
        if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
            updateRecentOrders(order);
        }
        // 如果在订单管理页面，更新订单列表
        if (window.location.pathname.includes('orders.html')) {
            loadOrdersFromStorage();
        }
        // 如果在申请页面，更新最近申请记录
        if (window.location.pathname.includes('apply.html')) {
            updateRecentApplications(order);
        }
    });
}

/**
 * 初始化申请按钮
 */
function initApplyButton() {
    const applyBtn = document.getElementById('apply-btn');
    if (!applyBtn) return;

    // 检查是在哪个页面
    const isApplyPage = window.location.pathname.includes('apply.html');
    const form = applyBtn.closest('form') || document.getElementById('apply-form');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleApplySubmission(form, isApplyPage);
        });
    } else {
        // 如果没有表单，可能是其他按钮
        applyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            Toast.info('功能正在开发中');
        });
    }
}

/**
 * 处理申请提交
 */
async function handleApplySubmission(form, isFullForm = false) {
    const applyBtn = form.querySelector('#apply-btn') || form.querySelector('button[type="submit"]');
    if (!applyBtn) return;

    // 验证表单
    if (!validateApplyForm(form, isFullForm)) {
            return;
        }

    // 获取表单数据
    const formData = getFormData(form, isFullForm);

    // 检查可用额度
    const availableAmount = 150000;
    if (formData.amount > availableAmount) {
        Toast.error(`申请金额超过可用额度（¥ ${formatCurrency(availableAmount)}）`);
            return;
        }

    // 显示Loading状态
    const originalText = applyBtn.innerHTML;
    applyBtn.classList.add('loading');
    applyBtn.disabled = true;

    try {
        // 模拟API请求
        await simulateNetworkRequest(2000);

        // 模拟成功/失败（90%成功率）
        const success = Math.random() > 0.1;

        if (success) {
            // 生成订单号
            const orderId = generateOrderId();

            // 获取客户名称（从设置页面的企业名称或使用默认值）
            let customerName = '当前用户';
            try {
                const profileForm = document.getElementById('profile-form');
                if (profileForm) {
                    const companyNameInput = profileForm.querySelector('input[type="text"]');
                    if (companyNameInput && companyNameInput.value) {
                        customerName = companyNameInput.value;
                    }
                }
                // 如果不在设置页面，尝试从localStorage获取
                if (customerName === '当前用户') {
                    const savedProfile = localStorage.getItem('userProfile');
                    if (savedProfile) {
                        const profile = JSON.parse(savedProfile);
                        if (profile.companyName) {
                            customerName = profile.companyName;
                        }
                    }
                }
            } catch (e) {
                logger.warn('app', '无法获取客户名称，使用默认值', e);
            }

            Toast.success(`申请提交成功！订单号：${orderId}，预计审核时间：2-4小时`);

            // 创建订单数据
            const newOrder = {
                orderId: orderId,
                customer: customerName,
                amount: formatCurrency(formData.amount),
                term: formData.termText || formData.term,
                time: formatDate(new Date(), 'YYYY-MM-DD HH:mm'),
                status: '待审核',
                statusClass: 'badge-warning',
                timestamp: Date.now()
            };

            // 更新最近动态
            // 如果是首页，直接更新
            if (!isFullForm) {
                // 立即更新动态（不需要延迟，因为DOM已经存在）
                updateRecentActivity(orderId, formData.amount);
                // 更新首页的最近订单列表
                updateRecentOrders(newOrder);
            } else {
                // 如果是申请页面，保存到localStorage以便首页读取
                saveActivityToStorage(orderId, formData.amount);
            }

            // 更新最近申请记录（如果在申请页面）
            if (isFullForm) {
                updateRecentApplications(newOrder);
            }

            // 保存新订单到localStorage（用于订单列表和首页最近订单）
            // 这会触发 orderUpdated 事件，自动更新其他页面的列表
            saveOrderToStorage(newOrder);

            // 清空表单（包括所有输入框和下拉框）
            form.reset();

            // 清空自定义select组件
            const customSelects = form.querySelectorAll('.custom-select');
            customSelects.forEach(customSelect => {
                const originalSelect = customSelect.nextElementSibling;
                if (originalSelect && originalSelect.tagName === 'SELECT') {
                    originalSelect.value = '';
                    // 触发change事件以更新自定义select显示
                    originalSelect.dispatchEvent(new Event('change', { bubbles: true }));
                }
            });

            // 重新初始化自定义select以更新显示
            setTimeout(() => {
                const selects = form.querySelectorAll('select');
                selects.forEach(select => {
                    const customSelectContainer = select.previousElementSibling;
                    if (customSelectContainer && customSelectContainer.classList.contains('custom-select')) {
                        const textElement = customSelectContainer.querySelector('.custom-select-text');
                        if (textElement) {
                            textElement.textContent = select.getAttribute('placeholder') || '请选择';
                            textElement.classList.add('placeholder');
                        }
                    }
                });
            }, 100);

            // 如果是完整表单页面，可以显示更多信息
            if (isFullForm) {
                // 可以在这里添加跳转到订单列表的逻辑
                setTimeout(() => {
                    Toast.info('您可以在"订单管理"页面查看申请进度');
                }, 2000);
            }
        } else {
            Toast.error('提交失败，请检查网络连接后重试');
        }
    } catch (error) {
        logger.error('app', '申请提交异常', error);
        Toast.error('提交失败，请检查网络后重试。若问题持续，请保存当前填写内容并联系技术支持。');
    } finally {
        // 恢复按钮状态
        applyBtn.classList.remove('loading');
        applyBtn.disabled = false;
    }
}

/**
 * 验证申请表单
 */
function validateApplyForm(form, isFullForm) {
    let isValid = true;

    // 获取必填字段
    const amountInput = form.querySelector('#amount-input') ||
                       form.querySelector('input[type="number"]');
    const termSelect = form.querySelector('#term-select') ||
                      form.querySelector('select[id*="term"]') ||
                      Array.from(form.querySelectorAll('select')).find(s =>
                          Array.from(s.options).some(opt => opt.value === '3')
                      );
    const purposeInput = form.querySelector('#purpose-textarea') ||
                        form.querySelector('textarea[id*="purpose"]') ||
                        form.querySelector('input[placeholder*="用途"]');
    const repayMethodSelect = form.querySelector('#repay-method');

    // 验证申请金额
    if (amountInput) {
        const amount = parseFloat(amountInput.value);
        if (!amount || isNaN(amount) || amount <= 0) {
            showInputError(amountInput, '请输入有效的申请金额');
            isValid = false;
        } else if (amount < 10000) {
            showInputError(amountInput, '申请金额不能低于 10,000 元');
            isValid = false;
        } else if (amount > 500000) {
            showInputError(amountInput, '申请金额不能超过 500,000 元');
            isValid = false;
        }
    }

    // 验证借款期限
    if (termSelect && termSelect.value === '') {
        showInputError(termSelect, '请选择借款期限');
        isValid = false;
    }

    // 验证还款方式（仅完整表单需要）
    if (isFullForm && repayMethodSelect && repayMethodSelect.value === '') {
        showInputError(repayMethodSelect, '请选择还款方式');
        isValid = false;
    }

    // 验证借款用途
    if (purposeInput) {
        const purpose = purposeInput.value.trim();
        if (!purpose || purpose.length < 2) {
            showInputError(purposeInput, '请输入借款用途（至少2个字符）');
            isValid = false;
        } else if (purpose.length > 500) {
            showInputError(purposeInput, '借款用途不能超过500个字符');
            isValid = false;
        }
    }

    return isValid;
}

/**
 * 获取表单数据
 */
function getFormData(form, isFullForm) {
    const amountInput = form.querySelector('#amount-input') ||
                       form.querySelector('input[type="number"]');
    const termSelect = form.querySelector('#term-select') ||
                      form.querySelector('select[id*="term"]') ||
                      Array.from(form.querySelectorAll('select')).find(s =>
                          Array.from(s.options).some(opt => opt.value === '3')
                      );
    const purposeInput = form.querySelector('#purpose-textarea') ||
                        form.querySelector('textarea[id*="purpose"]') ||
                        form.querySelector('input[placeholder*="用途"]');
    const repayMethodSelect = form.querySelector('#repay-method');
    const remarkTextarea = form.querySelector('#remark-textarea');

    return {
        amount: parseFloat(amountInput?.value || 0),
        term: termSelect?.value || '',
        termText: termSelect?.selectedOptions[0]?.text || '',
        purpose: purposeInput?.value.trim() || '',
        repayMethod: repayMethodSelect?.value || '',
        repayMethodText: repayMethodSelect?.selectedOptions[0]?.text || '',
        remark: remarkTextarea?.value.trim() || '',
        submitTime: new Date().toISOString()
    };
}

/**
 * 显示审核原因弹窗
 */
function showReasonModal(orderId) {
    const modal = document.getElementById('order-detail-modal');
    const content = document.getElementById('order-detail-content');
    const title = modal.querySelector('.modal-title');
    const downloadBtn = document.getElementById('download-order-btn');

    if (!modal || !content) return;

    // 修改标题
    if (title) title.textContent = '审核详情';

    // 隐藏下载按钮
    if (downloadBtn) downloadBtn.style.display = 'none';

    // 填充内容
    content.innerHTML = `
        <div class="order-detail-grid">
            <div class="order-detail-item full-width">
                <div class="order-detail-label">
                    <span class="detail-icon">📋</span>
                    订单号
                </div>
                <div class="order-detail-value mono">${orderId}</div>
            </div>
            <div class="order-detail-item full-width">
                <div class="order-detail-label">
                    <span class="detail-icon">📊</span>
                    审核结果
                </div>
                <div class="order-detail-value">
                    <span class="badge badge-danger">已拒绝</span>
                </div>
            </div>
            <div class="order-detail-item full-width reason-box">
                <div class="order-detail-label">
                    <span class="detail-icon">⚠️</span>
                    拒绝原因
                </div>
                <div class="order-detail-value error-text">
                    综合评分不足，暂不符合放款条件。
                </div>
            </div>
            <div class="order-detail-item full-width suggestion-box">
                <div class="order-detail-label">
                    <span class="detail-icon">💡</span>
                    建议
                </div>
                <div class="order-detail-value note-text">
                    建议您保持良好的信用记录，3个月后可尝试重新申请。
                </div>
            </div>
        </div>
    `;

    openModal(modal);
}

/**
 * 显示还款记录弹窗
 */
function showRepaymentHistoryModal(orderId) {
    const modal = document.getElementById('order-detail-modal');
    const content = document.getElementById('order-detail-content');
    const title = modal.querySelector('.modal-title');
    const downloadBtn = document.getElementById('download-order-btn');

    if (!modal || !content) return;

    // 修改标题
    if (title) title.textContent = '还款记录';

    // 隐藏下载按钮
    if (downloadBtn) downloadBtn.style.display = 'none';

    // 生成模拟数据
    const history = [
        { period: 1, date: '2023-12-10', amount: '¥ 8,500.00', status: '已还款', statusClass: 'badge-success' },
        { period: 2, date: '2024-01-10', amount: '¥ 8,500.00', status: '已还款', statusClass: 'badge-success' },
        { period: 3, date: '2024-02-10', amount: '¥ 8,500.00', status: '待还款', statusClass: 'badge-warning' },
    ];

    let rowsHtml = history.map(item => `
        <tr>
            <td>${item.period}期</td>
            <td>${item.date}</td>
            <td class="text-right">${item.amount}</td>
            <td><span class="badge ${item.statusClass}">${item.status}</span></td>
        </tr>
    `).join('');

    // 填充内容
    content.innerHTML = `
        <div class="order-detail-grid">
            <div class="order-detail-item full-width">
                <div class="order-detail-label">
                    <span class="detail-icon">📋</span>
                    订单号
                </div>
                <div class="order-detail-value mono">${orderId}</div>
            </div>
            <div class="order-detail-item full-width repayment-table-wrapper">
                <div class="order-detail-label" style="margin-bottom: 12px;">
                    <span class="detail-icon">📊</span>
                    还款记录
                </div>
                <table class="repayment-table">
                    <thead>
                        <tr>
                            <th>期数</th>
                            <th>应还日期</th>
                            <th class="text-right">应还金额</th>
                            <th>状态</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    openModal(modal);
}

/**
 * 通用打开弹窗函数
 */
function openModal(modal) {
    // 先设置样式，再添加类
    modal.style.display = 'flex';
    modal.style.zIndex = '10000';
    modal.style.pointerEvents = 'auto';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
        const computedDisplay = window.getComputedStyle(modal).display;
        if (computedDisplay === 'none' || !modal.offsetParent) {
            modal.style.display = 'flex';
            modal.style.zIndex = '10000';
            modal.style.pointerEvents = 'auto';
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.right = '0';
            modal.style.bottom = '0';
        }
    });
}

/**
 * 显示订单详情弹窗
 */
function showOrderDetailModal(orderData) {
    if (!orderData || typeof orderData !== 'object') {
        logger.warn('app', 'showOrderDetailModal: 订单数据无效', orderData);
        Toast.warning('订单数据异常，无法展示详情');
        return;
    }
    logger.debug('app', '显示订单详情', { orderId: orderData.orderId });

    const modal = document.getElementById('order-detail-modal');
    const content = document.getElementById('order-detail-content');
    const downloadBtn = document.getElementById('download-order-btn');
    const title = modal?.querySelector('.modal-title');

    if (!modal || !content) {
        logger.error('app', '订单详情弹窗元素未找到 (order-detail-modal / order-detail-content)');
        Toast.error('页面配置异常，无法打开详情弹窗，请刷新后重试。');
        return;
    }

    // 重置标题和按钮
    if (title) title.textContent = '订单详情';
    if (downloadBtn) {
        downloadBtn.style.display = ''; // 恢复显示
        downloadBtn.onclick = () => {
            downloadOrderFile(orderData);
        };
    }

    // 填充订单详情内容（使用 safeDisplay 防 XSS）
    const allowedBadges = ['badge-warning', 'badge-success', 'badge-danger', 'badge-info', 'badge-primary'];
    const sc = allowedBadges.includes(orderData.statusClass) ? orderData.statusClass : 'badge badge-info';
    content.innerHTML = `
        <div class="order-detail-grid">
            <div class="order-detail-item">
                <div class="order-detail-label">
                    <span class="detail-icon">📋</span>
                    订单号
                </div>
                <div class="order-detail-value mono">${safeDisplay(orderData.orderId)}</div>
            </div>
            <div class="order-detail-item">
                <div class="order-detail-label">
                    <span class="detail-icon">📊</span>
                    订单状态
                </div>
                <div class="order-detail-value">
                    <span class="${sc}">${safeDisplay(orderData.status)}</span>
                </div>
            </div>
            ${orderData.customer ? `
            <div class="order-detail-item">
                <div class="order-detail-label">
                    <span class="detail-icon">👤</span>
                    客户名称
                </div>
                <div class="order-detail-value">${safeDisplay(orderData.customer)}</div>
            </div>
            ` : ''}
            <div class="order-detail-item">
                <div class="order-detail-label">
                    <span class="detail-icon">💰</span>
                    申请金额
                </div>
                <div class="order-detail-value highlight">${safeDisplay(orderData.amount)}</div>
            </div>
            <div class="order-detail-item">
                <div class="order-detail-label">
                    <span class="detail-icon">⏱️</span>
                    借款期限
                </div>
                <div class="order-detail-value">${safeDisplay(orderData.term)}</div>
            </div>
            <div class="order-detail-item">
                <div class="order-detail-label">
                    <span class="detail-icon">📅</span>
                    申请时间
                </div>
                <div class="order-detail-value">${safeDisplay(orderData.time)}</div>
            </div>
            <div class="order-detail-item full-width">
                <div class="order-detail-label">
                    <span class="detail-icon">📝</span>
                    备注说明
                </div>
                <div class="order-detail-value note-text">
                    订单已提交，正在处理中。如有疑问，请联系客服。
                </div>
            </div>
        </div>
    `;

    openModal(modal);
}

/**
 * 初始化订单详情弹窗
 */
function initOrderDetailModal() {
    const modal = document.getElementById('order-detail-modal');
    if (!modal) return;

    const closeBtns = document.querySelectorAll('#close-order-modal, #close-order-modal-btn');
    const overlay = modal.querySelector('.modal-overlay');

    // 关闭按钮事件
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            closeOrderDetailModal();
        });
    });

    // 点击遮罩层关闭
    if (overlay) {
        overlay.addEventListener('click', () => {
            closeOrderDetailModal();
        });
    }

    // ESC键关闭
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeOrderDetailModal();
        }
    });
}

/**
 * 关闭订单详情弹窗
 */
function closeOrderDetailModal() {
    const modal = document.getElementById('order-detail-modal');
    if (modal) {
        // 移除active类
        modal.classList.remove('active');

        // 重置所有内联样式，确保下次可以正常打开
        modal.style.display = '';
        modal.style.zIndex = '';
        modal.style.pointerEvents = '';
        modal.style.position = '';
        modal.style.top = '';
        modal.style.left = '';
        modal.style.right = '';
        modal.style.bottom = '';
        modal.style.opacity = '';

        // 恢复body滚动
        document.body.style.overflow = '';
    }
}

/**
 * 下载订单文件
 */
function downloadOrderFile(orderData) {
    const orderId = orderData.orderId || '未知';
    const orderFileData = {
        订单号: orderId,
        客户名称: orderData.customer || '',
        申请金额: orderData.amount || '',
        借款期限: orderData.term || '',
        申请时间: orderData.time || '',
        状态: orderData.status || ''
    };

    // 生成CSV内容
    let csvContent = '\uFEFF'; // BOM for Excel UTF-8 support
    csvContent += Object.keys(orderFileData).join(',') + '\n';
    csvContent += Object.values(orderFileData).map(v => {
        if (v.includes(',') || v.includes('"') || v.includes('\n')) {
            return '"' + v.replace(/"/g, '""') + '"';
        }
        return v;
    }).join(',') + '\n';

    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const fileName = `订单_${orderId}_${formatDate(new Date(), 'YYYYMMDD_HHmmss')}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 100);

    Toast.success(`订单文件已下载: ${fileName}`);
    closeOrderDetailModal();
}

/**
 * 生成订单号
 */
function generateOrderId() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `OD${year}${month}${day}${random}`;
}

/**
 * 更新最近动态
 */
function updateRecentActivity(orderId, amount) {
    const activityList = document.getElementById('recent-activity-list');
    if (!activityList) {
        logger.warn('app', '未找到最近动态列表元素 (id="recent-activity-list")');
        // 如果不在首页，尝试从localStorage读取并更新
        checkAndUpdateActivityFromStorage();
        return;
    }

    // 检查是否已经存在相同的动态（避免重复添加）
    const existingItems = activityList.querySelectorAll('.activity-item');
    let alreadyExists = false;
    existingItems.forEach(item => {
        const title = item.querySelector('.activity-title')?.textContent || '';
        if (title.includes(orderId) || (title.includes('提交新申请') && title.includes(formatCurrency(amount)))) {
            alreadyExists = true;
        }
    });

    if (alreadyExists) {
        logger.debug('app', '动态已存在，跳过添加');
        return;
    }

    // 创建新的动态项
    const newActivity = document.createElement('li');
    newActivity.className = 'activity-item';
    newActivity.innerHTML = `
        <span class="activity-dot activity-dot-info"></span>
        <div class="activity-content">
            <div class="activity-title">提交新申请 - ${formatCurrency(amount)}</div>
            <div class="activity-time">刚刚</div>
        </div>
    `;

    // 插入到列表顶部
    activityList.insertBefore(newActivity, activityList.firstChild);

    // 限制最多保留10条（但只显示3条，其余滚动）
    const items = activityList.querySelectorAll('.activity-item');
    if (items.length > 10) {
        items[items.length - 1].remove();
    }

    // 滚动到顶部，显示最新添加的动态
    activityList.scrollTop = 0;

    // 添加动画效果
    newActivity.style.opacity = '0';
    newActivity.style.transform = 'translateY(-10px)';
    setTimeout(() => {
        newActivity.style.transition = 'all 0.3s ease';
        newActivity.style.opacity = '1';
        newActivity.style.transform = 'translateY(0)';
    }, 10);

    logger.info('app', '动态已更新', { orderId, amount: formatCurrency(amount) });
}

/**
 * 保存动态到localStorage
 */
function saveActivityToStorage(orderId, amount) {
    const activity = {
        orderId,
        amount,
        timestamp: Date.now(),
        type: 'apply'
    };
    localStorage.setItem('latestActivity', JSON.stringify(activity));
}

/**
 * 从localStorage检查并更新动态
 */
function checkAndUpdateActivityFromStorage() {
    const activityList = document.getElementById('recent-activity-list');
    if (!activityList) return;

    const savedActivity = localStorage.getItem('latestActivity');
    if (savedActivity) {
        try {
            const activity = JSON.parse(savedActivity);
            // 检查是否是最近5分钟内的活动
            if (Date.now() - activity.timestamp < 5 * 60 * 1000) {
                // 检查是否已经存在相同的动态（避免重复添加）
                const existingItems = activityList.querySelectorAll('.activity-item');
                let alreadyExists = false;
                existingItems.forEach(item => {
                    const title = item.querySelector('.activity-title')?.textContent || '';
                    if (title.includes(activity.orderId) || title.includes(formatCurrency(activity.amount))) {
                        alreadyExists = true;
                    }
                });

                if (!alreadyExists) {
                    updateRecentActivity(activity.orderId, activity.amount);
                }
                // 清除已处理的动态
                localStorage.removeItem('latestActivity');
            } else {
                // 超过5分钟，清除过期数据
                localStorage.removeItem('latestActivity');
            }
        } catch (e) {
            logger.error('app', '解析最近动态失败', e);
            localStorage.removeItem('latestActivity');
        }
    }
}

/**
 * 更新最近申请记录（在申请页面）
 */
function updateRecentApplications(newOrder) {
    const recentTable = document.querySelector('#recent-applications-table tbody');
    if (!recentTable) return;

    // 创建新行
    const newRow = document.createElement('tr');
    newRow.setAttribute('data-order-id', newOrder.orderId);
    newRow.innerHTML = `
        <td>${newOrder.time}</td>
        <td>${newOrder.amount}</td>
        <td>${newOrder.term}</td>
        <td><span class="badge ${newOrder.statusClass}">${newOrder.status}</span></td>
        <td><button class="btn btn-ghost btn-sm action-btn recent-detail-btn" data-order-id="${newOrder.orderId}">查看详情</button></td>
    `;

    // 插入到表格顶部
    recentTable.insertBefore(newRow, recentTable.firstChild);

    // 限制最多保留10条记录
    const rows = recentTable.querySelectorAll('tr');
    if (rows.length > 10) {
        rows[rows.length - 1].remove();
    }

    // 添加动画效果
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(-10px)';
    setTimeout(() => {
        newRow.style.transition = 'all 0.3s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    }, 10);

    // 重新绑定查看详情按钮事件
    const detailBtn = newRow.querySelector('.recent-detail-btn');
    if (detailBtn) {
        detailBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            detailBtn.classList.add('loading');
            try {
                await simulateNetworkRequest(800);
                showOrderDetailModal({
                    orderId: newOrder.orderId,
                    customer: newOrder.customer,
                    amount: newOrder.amount,
                    term: newOrder.term,
                    time: newOrder.time,
                    status: newOrder.status,
                    statusClass: newOrder.statusClass,
                    row: newRow
                });
            } catch (error) {
                Toast.error('获取订单详情失败，请稍后重试');
            } finally {
                detailBtn.classList.remove('loading');
            }
        });
    }
}

/**
 * 保存订单到localStorage（用于订单列表）
 */
function saveOrderToStorage(order) {
    try {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        // 检查是否已存在（避免重复）
        const exists = orders.some(o => o.orderId === order.orderId);
        if (!exists) {
            orders.unshift(order); // 添加到开头
            // 限制最多保留50条订单
            if (orders.length > 50) {
                orders.pop();
            }
            localStorage.setItem('orders', JSON.stringify(orders));

            // 触发自定义事件，通知其他页面更新
            window.dispatchEvent(new CustomEvent('orderUpdated', { detail: order }));
        }
    } catch (e) {
        logger.error('app', '保存订单到本地存储失败', e);
        Toast.error('订单保存失败，请重试。若持续出现请清理浏览器缓存后重试。');
    }
}

/**
 * 从localStorage加载订单并更新订单列表（订单管理页面）
 */
function loadOrdersFromStorage() {
    const orderTable = document.querySelector('.data-table tbody');
    if (!orderTable) return;

    try {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        if (orders.length === 0) return;

        // 获取现有订单ID，避免重复添加
        const existingOrderIds = new Set();
        orderTable.querySelectorAll('tr').forEach(row => {
            const orderId = row.dataset.id || row.dataset.orderId;
            if (orderId) existingOrderIds.add(orderId);
        });

        // 添加新订单（只添加不存在的）
        let addedCount = 0;
        orders.forEach(order => {
            if (!existingOrderIds.has(order.orderId)) {
                const newRow = createOrderRow(order);
                orderTable.insertBefore(newRow, orderTable.firstChild);
                existingOrderIds.add(order.orderId);
                addedCount++;
            }
        });

        // 更新记录数
        if (addedCount > 0) {
            const recordCount = document.querySelector('.card-header .page-subtitle');
            if (recordCount) {
                const totalRows = orderTable.querySelectorAll('tr').length;
                recordCount.textContent = `共 ${totalRows} 条记录`;
            }
        }
    } catch (e) {
        logger.error('app', '从本地存储加载订单列表失败', e);
        Toast.warning('订单列表加载异常，请刷新页面重试。');
    }
}

/**
 * 更新首页的最近订单列表
 */
function updateRecentOrders(newOrder) {
    const recentOrdersTable = document.querySelector('#recent-orders-table tbody');
    if (!recentOrdersTable) return;

    // 检查是否已存在（避免重复）
    const existingRow = recentOrdersTable.querySelector(`tr[data-id="${newOrder.orderId}"]`);
    if (existingRow) return;

    // 创建新行
    const newRow = document.createElement('tr');
    newRow.setAttribute('data-id', newOrder.orderId);
    newRow.innerHTML = `
        <td class="mono">${newOrder.orderId}</td>
        <td>${newOrder.customer}</td>
        <td>${newOrder.amount}</td>
        <td><span class="badge ${newOrder.statusClass}">${newOrder.status}</span></td>
        <td><button class="btn btn-ghost btn-sm action-btn">详情</button></td>
    `;

    // 插入到表格顶部
    recentOrdersTable.insertBefore(newRow, recentOrdersTable.firstChild);

    // 限制最多保留5条记录（首页只显示最近几条）
    const rows = recentOrdersTable.querySelectorAll('tr');
    if (rows.length > 5) {
        rows[rows.length - 1].remove();
    }

    // 添加动画效果
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(-10px)';
    setTimeout(() => {
        newRow.style.transition = 'all 0.3s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    }, 10);
}

/**
 * 从localStorage加载最近订单（首页）
 */
function loadRecentOrdersFromStorage() {
    const recentOrdersTable = document.querySelector('#recent-orders-table tbody');
    if (!recentOrdersTable) return;

    try {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        if (orders.length === 0) return;

        // 获取现有订单ID，避免重复添加
        const existingOrderIds = new Set();
        recentOrdersTable.querySelectorAll('tr').forEach(row => {
            const orderId = row.dataset.id;
            if (orderId) existingOrderIds.add(orderId);
        });

        // 只显示最近5条订单
        const recentOrders = orders.slice(0, 5);

        // 添加新订单（只添加不存在的）
        recentOrders.forEach(order => {
            if (!existingOrderIds.has(order.orderId)) {
                updateRecentOrders(order);
            }
        });
    } catch (e) {
        logger.error('app', '加载首页最近订单失败', e);
    }
}

/**
 * 创建订单行
 */
function createOrderRow(order) {
    const row = document.createElement('tr');
    row.setAttribute('data-id', order.orderId);

    // 根据状态确定操作按钮
    let actionButtons = '';
    if (order.status === '待审核') {
        actionButtons = `
            <button class="btn btn-ghost btn-sm action-btn">详情</button>
            <button class="btn btn-ghost btn-sm action-btn">审核</button>
        `;
    } else if (order.status === '已拒绝') {
        actionButtons = `
            <button class="btn btn-ghost btn-sm action-btn">详情</button>
            <button class="btn btn-ghost btn-sm action-btn">查看原因</button>
        `;
    } else if (order.status === '还款中') {
        actionButtons = `
            <button class="btn btn-ghost btn-sm action-btn">详情</button>
            <button class="btn btn-ghost btn-sm action-btn">还款记录</button>
        `;
    } else {
        actionButtons = `
            <button class="btn btn-ghost btn-sm action-btn">详情</button>
            <button class="btn btn-ghost btn-sm action-btn">下载</button>
        `;
    }

    row.innerHTML = `
        <td class="mono">${order.orderId}</td>
        <td>${order.customer}</td>
        <td>${order.amount}</td>
        <td>${order.term}</td>
        <td>${order.time}</td>
        <td><span class="badge ${order.statusClass}">${order.status}</span></td>
        <td>${actionButtons}</td>
    `;

    return row;
}

/**
 * 初始化订单操作按钮
 */
function initOrderActions() {
    // 只处理非订单表格中的action-btn，订单表格中的按钮由initAllButtonFunctions处理
    const actionBtns = document.querySelectorAll('.action-btn:not(.data-table .action-btn):not(.recent-detail-btn)');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const action = btn.textContent.trim();

            if (action.includes('退出')) {
                Toast.info('正在退出登录...');
            } else if (action.includes('查看') || action.includes('重新上传')) {
                Toast.info(`${action}功能正在开发中`);
            } else {
                Toast.info('功能正在开发中');
            }
        });
    });
}

/**
 * 初始化导航链接
 */
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            // 如果是外部链接或实际页面链接，允许正常跳转
            const href = item.getAttribute('href');
            if (href && (href.startsWith('http') || href.endsWith('.html'))) {
                // 允许正常跳转，不阻止默认行为
                return;
            }

            e.preventDefault();
            // 移除所有 active 状态
            navItems.forEach(nav => nav.classList.remove('active'));
            // 添加当前 active 状态
            item.classList.add('active');
            // 显示功能开发中提示
            Toast.info('功能正在开发中');
        });
    });
}

/**
 * 初始化表单验证
 */
function initFormValidation() {
    const inputs = document.querySelectorAll('.form-input, .form-select');
    inputs.forEach(input => {
        // 实时验证
        input.addEventListener('blur', () => {
            validateInput(input);
        });

        // 清除错误状态
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                input.classList.remove('error');
                const errorMsg = input.parentElement.querySelector('.form-error');
                if (errorMsg) errorMsg.remove();
            }
        });
    });
}

/**
 * 验证输入
 */
function validateInput(input) {
    const value = input.value.trim();
    const type = input.type;
    const required = input.hasAttribute('required');

    if (required && !value) {
        showInputError(input, '此字段为必填项');
        return false;
    }

    if (type === 'number' && value) {
        const num = parseFloat(value);
        if (isNaN(num) || num <= 0) {
            showInputError(input, '请输入有效的正数');
            return false;
        }
    }

    return true;
}

/**
 * 显示输入错误
 */
function showInputError(input, message) {
    input.classList.add('error');
    input.style.borderColor = 'var(--error-color)';

    let errorMsg = input.parentElement.querySelector('.form-error');
    if (!errorMsg) {
        errorMsg = document.createElement('div');
        errorMsg.className = 'form-error';
        input.parentElement.appendChild(errorMsg);
    }
    errorMsg.textContent = message;
}

/**
 * 初始化页面交互
 */
function initPageInteractions() {
    // 为所有可交互元素添加过渡效果
    const interactiveElements = document.querySelectorAll('a, button, .card, .stat-card');
    interactiveElements.forEach(el => {
        el.style.transition = 'all 0.2s ease';
    });
}

/**
 * 初始化所有按钮功能
 */
function initAllButtonFunctions() {
    // 导出订单按钮
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', async () => {
            exportBtn.classList.add('loading');
            try {
                await simulateNetworkRequest(1500);

                // 生成CSV文件内容
                const table = document.querySelector('.data-table table');
                if (!table) {
                    Toast.error('未找到订单数据');
                    return;
                }

                const rows = Array.from(table.querySelectorAll('tbody tr'));
                const headers = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent.trim());

                // 构建CSV内容
                let csvContent = '\uFEFF'; // BOM for Excel UTF-8 support
                csvContent += headers.filter((h, i) => i < headers.length - 1).join(',') + '\n'; // 排除操作列

                rows.forEach(row => {
                    const cells = Array.from(row.querySelectorAll('td'));
                    const rowData = cells.slice(0, -1).map(cell => { // 排除操作列
                        let text = cell.textContent.trim();
                        // 处理包含逗号的内容
                        if (text.includes(',') || text.includes('"') || text.includes('\n')) {
                            text = '"' + text.replace(/"/g, '""') + '"';
                        }
                        return text;
                    });
                    csvContent += rowData.join(',') + '\n';
                });

                // 创建下载链接并下载到默认目录
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                const fileName = `订单列表_${formatDate(new Date(), 'YYYYMMDD_HHmmss')}.csv`;
                link.setAttribute('href', url);
                link.setAttribute('download', fileName);
                link.style.display = 'none';
                document.body.appendChild(link);
                link.click();
                // 延迟移除，确保下载完成
                setTimeout(() => {
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                }, 100);

                Toast.success('订单导出成功！文件已下载');
            } catch (error) {
                logger.error('app', '订单导出异常', error);
                Toast.error('导出失败，请检查浏览器是否阻止下载后重试。');
            } finally {
                exportBtn.classList.remove('loading');
            }
        });
    }

    // 搜索按钮
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', async () => {
            await performOrderSearch();
        });
    }

    // 订单操作按钮（详情、下载、审核等）
    // 使用事件委托，避免重复绑定
    const dataTables = document.querySelectorAll('.data-table');
    dataTables.forEach(table => {
        table.addEventListener('click', async function handleTableClick(e) {
            const btn = e.target.closest('.action-btn');
            if (!btn || !btn.closest('.data-table')) return;

            e.preventDefault();
            e.stopPropagation();

            const action = btn.textContent.trim();
            const row = btn.closest('tr');
            if (!row) {
                logger.error('app', '未找到订单行元素');
                Toast.error('操作异常，请刷新页面后重试。');
                return;
            }

            const orderId = row.dataset.id || row.dataset.orderId || row.querySelector('.mono')?.textContent || '未知';
            logger.debug('app', '订单操作', { action, orderId });

            if (action === '详情' || action === '查看详情') {
                // 显示订单详情弹窗
                btn.classList.add('loading');
                try {
                    await simulateNetworkRequest(800);

                    const cells = Array.from(row.querySelectorAll('td'));
                    const customer = cells[1]?.textContent || '';
                    const amount = cells[2]?.textContent || '';
                    const term = cells[3]?.textContent || '';
                    const time = cells[4]?.textContent || '';
                    const status = row.querySelector('.badge')?.textContent || '';
                    const statusClass = row.querySelector('.badge')?.className || '';

                    showOrderDetailModal({
                        orderId,
                        customer,
                        amount,
                        term,
                        time,
                        status,
                        statusClass,
                        row
                    });
                } catch (error) {
                    logger.error('app', '获取订单详情异常', error);
                    Toast.error('获取订单详情失败，请刷新后重试。');
                } finally {
                    btn.classList.remove('loading');
                }
            } else if (action === '下载') {
                // 下载订单文件
                btn.classList.add('loading');
                try {
                    await simulateNetworkRequest(1000);

                    // 生成订单文件内容
                    const cells = Array.from(row.querySelectorAll('td'));
                    const orderData = {
                        订单号: orderId,
                        客户名称: cells[1]?.textContent || '',
                        申请金额: cells[2]?.textContent || '',
                        借款期限: cells[3]?.textContent || '',
                        申请时间: cells[4]?.textContent || '',
                        状态: cells[5]?.querySelector('.badge')?.textContent || ''
                    };

                    // 生成CSV内容
                    let csvContent = '\uFEFF'; // BOM for Excel UTF-8 support
                    csvContent += Object.keys(orderData).join(',') + '\n';
                    csvContent += Object.values(orderData).map(v => {
                        if (v.includes(',') || v.includes('"') || v.includes('\n')) {
                            return '"' + v.replace(/"/g, '""') + '"';
                        }
                        return v;
                    }).join(',') + '\n';

                    // 创建下载链接
                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement('a');
                    const url = URL.createObjectURL(blob);
                    const fileName = `订单_${orderId}_${formatDate(new Date(), 'YYYYMMDD_HHmmss')}.csv`;
                    link.setAttribute('href', url);
                    link.setAttribute('download', fileName);
                    link.style.display = 'none';
                    document.body.appendChild(link);
                    link.click();
                    setTimeout(() => {
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                    }, 100);

                    Toast.success(`订单文件已下载: ${fileName}`);
                } catch (error) {
                    Toast.error('下载失败，请稍后重试');
                } finally {
                    btn.classList.remove('loading');
                }
            } else if (action === '审核') {
                // 审核订单
                btn.classList.add('loading');
                try {
                    await simulateNetworkRequest(1500);
                    Toast.success(`订单 ${orderId} 审核完成`);
                    // 可以在这里更新订单状态
                    const statusBadge = row.querySelector('.badge');
                    if (statusBadge) {
                        statusBadge.className = 'badge badge-success';
                        statusBadge.textContent = '已放款';
                    }
                } catch (error) {
                    Toast.error('审核失败，请稍后重试');
                } finally {
                    btn.classList.remove('loading');
                }
            } else if (action === '查看原因' || action === '还款记录') {
                btn.classList.add('loading');
                try {
                    await simulateNetworkRequest(600);

                    if (action === '查看原因') {
                        showReasonModal(orderId);
                    } else {
                        showRepaymentHistoryModal(orderId);
                    }
                } finally {
                    btn.classList.remove('loading');
                }
            } else {
                Toast.info(`${action}功能正在开发中`);
            }
        }, true); // 使用捕获阶段，确保先执行
    });

    // 其他操作按钮（非订单操作）
    const otherActionButtons = document.querySelectorAll('button.btn-ghost:not(.action-btn):not(.recent-detail-btn)');
    otherActionButtons.forEach(btn => {
        if (btn.id === 'apply-btn' || btn.type === 'submit') return;

        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const action = btn.textContent.trim();

            if (action.includes('退出登录')) {
                Toast.info('正在退出登录...');
            } else if (action.includes('查看') || action.includes('重新上传')) {
                Toast.info(`${action}功能正在开发中`);
            } else {
                Toast.info('功能正在开发中');
            }
        });
    });

    // 最近申请记录的查看详情按钮（使用事件委托，支持动态添加的按钮）
    const recentApplicationsTable = document.getElementById('recent-applications-table');
    if (recentApplicationsTable) {
        recentApplicationsTable.addEventListener('click', async (e) => {
            const btn = e.target.closest('.recent-detail-btn');
            if (!btn) return;

            e.preventDefault();
            e.stopPropagation();

            const orderId = btn.dataset.orderId || btn.closest('tr')?.dataset.orderId || '未知';

            // 显示加载状态
            btn.classList.add('loading');

            try {
                await simulateNetworkRequest(800);

                // 获取订单详细信息
                const row = btn.closest('tr');
                const cells = Array.from(row.querySelectorAll('td'));
                const time = cells[0]?.textContent || '';
                const amount = cells[1]?.textContent || '';
                const term = cells[2]?.textContent || '';
                const status = row.querySelector('.badge')?.textContent || '';
                const statusClass = row.querySelector('.badge')?.className || '';

                showOrderDetailModal({
                    orderId,
                    customer: '',
                    amount,
                    term,
                    time,
                    status,
                    statusClass,
                    row
                });
            } catch (error) {
                Toast.error('获取订单详情失败，请稍后重试');
            } finally {
                btn.classList.remove('loading');
            }
        });
    }

    // 通知按钮
    const notificationBtns = document.querySelectorAll('button[title="通知"], button[aria-label*="通知"]');
    notificationBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            Toast.info('您有 3 条未读通知');
        });
    });
}

/**
 * 初始化订单搜索功能
 */
function initOrderSearch() {
    // 搜索按钮已在initAllButtonFunctions中处理
    // 这里可以添加其他搜索相关的初始化
}

/**
 * 执行订单搜索
 */
async function performOrderSearch() {
    const searchBtn = document.getElementById('search-btn');
    const statusFilter = document.getElementById('status-filter');
    const orderIdFilter = document.getElementById('order-id-filter');
    const customerFilter = document.getElementById('customer-filter');
    const orderTable = document.querySelector('.data-table tbody');

    if (!orderTable) return;

    const filters = {
        status: statusFilter?.value || '',
        orderId: orderIdFilter?.value.trim().toLowerCase() || '',
        customer: customerFilter?.value.trim().toLowerCase() || ''
    };

    if (searchBtn) {
        searchBtn.classList.add('loading');
    }

    try {
        await simulateNetworkRequest(500);

        // 获取所有订单行
        const allRows = Array.from(orderTable.querySelectorAll('tr'));
        let visibleCount = 0;

        allRows.forEach(row => {
            const orderId = row.dataset.id || '';
            const orderIdText = row.querySelector('.mono')?.textContent.toLowerCase() || '';
            const customerText = row.cells[1]?.textContent.toLowerCase() || '';
            const statusBadge = row.querySelector('.badge');
            const statusText = statusBadge?.textContent.trim() || '';

            // 状态映射
            const statusMap = {
                '待审核': 'pending',
                '已放款': 'approved',
                '已拒绝': 'rejected',
                '还款中': 'repaying',
                '已完成': 'completed'
            };
            const rowStatus = Object.keys(statusMap).find(key => statusText.includes(key));
            const rowStatusValue = statusMap[rowStatus] || '';

            // 判断是否匹配筛选条件
            let matches = true;

            if (filters.status && rowStatusValue !== filters.status) {
                matches = false;
            }

            if (filters.orderId && !orderIdText.includes(filters.orderId) && !orderId.toLowerCase().includes(filters.orderId)) {
                matches = false;
            }

            if (filters.customer && !customerText.includes(filters.customer)) {
                matches = false;
            }

            // 显示或隐藏行
            if (matches) {
                row.style.display = '';
                visibleCount++;
            } else {
                row.style.display = 'none';
            }
        });

        // 更新记录数显示
        const recordCount = document.querySelector('.card-header .page-subtitle');
        if (recordCount) {
            recordCount.textContent = `共 ${visibleCount} 条记录`;
        }

        if (visibleCount === 0) {
            Toast.warning('未找到匹配的订单');
        } else {
            Toast.success(`搜索完成，找到 ${visibleCount} 条记录`);
        }
    } catch (error) {
        Toast.error('搜索失败，请稍后重试');
    } finally {
        if (searchBtn) {
            searchBtn.classList.remove('loading');
        }
    }

    // 分页按钮
    const prevPageBtn = document.getElementById('prev-page');
    const nextPageBtn = document.getElementById('next-page');
    if (prevPageBtn) {
        // 移除旧的监听器（如果有）并添加新的
        const newPrevBtn = prevPageBtn.cloneNode(true);
        prevPageBtn.parentNode.replaceChild(newPrevBtn, prevPageBtn);
        newPrevBtn.addEventListener('click', () => {
            Toast.info('已切换到上一页');
        });
    }
    if (nextPageBtn) {
        const newNextBtn = nextPageBtn.cloneNode(true);
        nextPageBtn.parentNode.replaceChild(newNextBtn, nextPageBtn);
        newNextBtn.addEventListener('click', () => {
            Toast.info('已切换到下一页');
        });
    }
}

/**
 * 初始化设置页面
 */
function initSettingsPage() {
    // 设置页面按钮
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const saveNotificationBtn = document.getElementById('save-notification-btn');

    if (saveProfileBtn) {
        const profileForm = document.getElementById('profile-form');
        // 移除可能的旧监听器
        const newBtn = saveProfileBtn.cloneNode(true);
        saveProfileBtn.parentNode.replaceChild(newBtn, saveProfileBtn);

        const handleProfileSave = async (e) => {
            e.preventDefault();
            const form = document.getElementById('profile-form');
            if (form && !form.checkValidity()) {
                form.reportValidity();
                return;
            }
            newBtn.classList.add('loading');
            try {
                await simulateNetworkRequest(1500);
                Toast.success('账户信息保存成功');
            } catch (error) {
                Toast.error('保存失败，请稍后重试');
            } finally {
                newBtn.classList.remove('loading');
            }
        };

        if (profileForm) {
            profileForm.addEventListener('submit', handleProfileSave);
        }
        newBtn.addEventListener('click', handleProfileSave);
    }

    if (saveNotificationBtn) {
        const newBtn = saveNotificationBtn.cloneNode(true);
        saveNotificationBtn.parentNode.replaceChild(newBtn, saveNotificationBtn);

        newBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            newBtn.classList.add('loading');
            try {
                // 获取所有开关状态
                const toggles = document.querySelectorAll('#tab-notification .toggle-switch input');
                const settings = {};
                toggles.forEach(toggle => {
                    const label = toggle.closest('.flex').querySelector('div > div:first-child')?.textContent || '';
                    settings[label] = toggle.checked;
                });

                await simulateNetworkRequest(1000);
                Toast.success('通知设置保存成功');
            } catch (error) {
                Toast.error('保存失败，请稍后重试');
            } finally {
                newBtn.classList.remove('loading');
            }
        });
    }
}

/**
 * 模拟网络请求
 */
function simulateNetworkRequest(duration = 1000) {
    return new Promise(resolve => {
        setTimeout(resolve, duration);
    });
}

// 导出初始化函数（如果需要）
export { initializeApp };
