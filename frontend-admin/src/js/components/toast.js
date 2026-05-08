// Toast Notification System - 原生 JS 实现
class ToastSystem {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // 检查是否已存在容器
        this.container = document.getElementById('toast-container');
        if (this.container) {
            return;
        }

        // 创建 Toast 容器
        this.container = document.createElement('div');
        this.container.id = 'toast-container';
        this.container.className = 'toast-container';
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', duration = 3000) {
        if (!this.container) {
            this.init();
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        // 根据类型设置图标
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';
        if (type === 'warning') icon = '⚠️';

        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${icon}</span>
                <span class="toast-message">${this.escapeHtml(message)}</span>
            </div>
            <button class="toast-close" aria-label="关闭">×</button>
        `;

        this.container.appendChild(toast);

        // 关闭逻辑
        const closeBtn = toast.querySelector('.toast-close');
        const close = () => {
            toast.classList.add('fade-out');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        };

        closeBtn.addEventListener('click', close);

        // 自动关闭
        if (duration > 0) {
            const timer = setTimeout(close, duration);
            // 鼠标悬停时暂停自动关闭
            toast.addEventListener('mouseenter', () => clearTimeout(timer));
        }

        return toast;
    }

    success(message, duration = 3000) {
        return this.show(message, 'success', duration);
    }

    error(message, duration = 4000) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration = 3000) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration = 3000) {
        return this.show(message, 'info', duration);
    }

    // XSS 防护：转义 HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 导出单例
export const Toast = new ToastSystem();
