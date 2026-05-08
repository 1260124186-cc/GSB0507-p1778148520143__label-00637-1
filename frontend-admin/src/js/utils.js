// Utility Functions - 通用工具函数库

/**
 * 为按钮添加 Loading 状态处理
 * @param {HTMLElement} buttonElement - 按钮元素
 * @param {Function} asyncCallback - 异步回调函数
 */
export function withLoading(buttonElement, asyncCallback) {
    if (!buttonElement || typeof buttonElement.addEventListener !== 'function') {
        if (typeof console !== 'undefined') console.warn('withLoading: 需要有效的按钮元素');
        return;
    }
    if (typeof asyncCallback !== 'function') {
        if (typeof console !== 'undefined') console.warn('withLoading: 需要有效的异步回调函数');
        return;
    }

    buttonElement.addEventListener('click', async (e) => {
        e.preventDefault();
        if (buttonElement.classList.contains('loading')) return;

        const originalWidth = Math.max(buttonElement.offsetWidth || 0, 1);
        const originalMinWidth = buttonElement.style.minWidth || '';

        buttonElement.classList.add('loading');
        buttonElement.style.minWidth = `${originalWidth}px`;
        buttonElement.disabled = true;

        try {
            await asyncCallback(e);
        } catch (err) {
            if (typeof console !== 'undefined') console.error('withLoading 执行异常:', err);
        } finally {
            buttonElement.classList.remove('loading');
            buttonElement.style.minWidth = originalMinWidth;
            buttonElement.disabled = false;
        }
    });
}

/**
 * 生成随机 ID
 * @returns {string} 随机 ID
 */
export function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

/**
 * 格式化金额
 * @param {number} amount - 金额
 * @param {string} currency - 货币符号
 * @returns {string} 格式化后的金额字符串
 */
export function formatCurrency(amount, currency = '¥') {
    const n = Number(amount);
    if (amount == null || amount === '' || Number.isNaN(n)) {
        return `${currency} 0.00`;
    }
    return `${currency} ${n.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}

/**
 * 格式化日期
 * @param {Date|string|number} date - 日期
 * @param {string} format - 格式
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(date, format = 'YYYY-MM-DD') {
    if (date == null || date === '') return '--';
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '--';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hour = String(d.getHours()).padStart(2, '0');
    const minute = String(d.getMinutes()).padStart(2, '0');
    const second = String(d.getSeconds()).padStart(2, '0');

    return String(format)
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hour)
        .replace('mm', minute)
        .replace('ss', second);
}

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export function debounce(func, wait = 300) {
    if (typeof func !== 'function') return () => {};
    const ms = Math.max(0, Number(wait) || 300);
    let timeout;
    return function executedFunction(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            timeout = null;
            func.apply(this, args);
        }, ms);
    };
}

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} limit - 时间限制（毫秒）
 * @returns {Function} 节流后的函数
 */
export function throttle(func, limit = 300) {
    if (typeof func !== 'function') return () => {};
    const ms = Math.max(0, Number(limit) || 300);
    let inThrottle = false;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => { inThrottle = false; }, ms);
        }
    };
}

/**
 * 检查元素是否在视口中
 * @param {HTMLElement} element - 元素
 * @returns {boolean} 是否在视口中
 */
export function isInViewport(element) {
    if (!element || typeof element.getBoundingClientRect !== 'function') return false;
    const rect = element.getBoundingClientRect();
    const h = window.innerHeight ?? document.documentElement?.clientHeight ?? 0;
    const w = window.innerWidth ?? document.documentElement?.clientWidth ?? 0;
    return rect.top >= 0 && rect.left >= 0 && rect.bottom <= h && rect.right <= w;
}
