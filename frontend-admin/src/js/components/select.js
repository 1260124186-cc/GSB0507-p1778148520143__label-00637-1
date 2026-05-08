// Custom Select Component - 自定义下拉框组件（参考 Element Plus）
class CustomSelect {
    constructor(selectElement) {
        this.originalSelect = selectElement;
        this.isOpen = false;
        this.selectedValue = selectElement.value;
        this.selectedText = this.getSelectedText();
        this.init();
    }

    init() {
        // 隐藏原生select
        this.originalSelect.style.display = 'none';

        // 创建自定义select容器
        this.container = document.createElement('div');
        this.container.className = 'custom-select';

        // 创建显示区域（触发器）
        this.display = document.createElement('div');
        this.display.className = 'custom-select-trigger';
        const displayText = this.selectedText || this.originalSelect.getAttribute('placeholder') || '请选择';
        const textClass = this.selectedText ? '' : 'placeholder';
        this.display.innerHTML = `
            <span class="custom-select-text ${textClass}">${displayText}</span>
        `;

        // 创建下拉选项容器
        this.dropdown = document.createElement('div');
        this.dropdown.className = 'custom-select-dropdown';

        // 创建选项列表
        this.optionsList = document.createElement('ul');
        this.optionsList.className = 'custom-select-options';

        // 构建选项
        this.buildOptions();

        // 组装结构
        this.dropdown.appendChild(this.optionsList);
        this.container.appendChild(this.display);
        this.container.appendChild(this.dropdown);

        // 插入到DOM
        this.originalSelect.parentNode.insertBefore(this.container, this.originalSelect);

        // 绑定事件
        this.bindEvents();
    }

    buildOptions() {
        const options = this.originalSelect.querySelectorAll('option');
        options.forEach((option, index) => {
            if (option.value === '') return; // 跳过空选项

            const li = document.createElement('li');
            li.className = 'custom-select-option';
            li.textContent = option.textContent;
            li.dataset.value = option.value;

            if (option.value === this.selectedValue) {
                li.classList.add('selected');
            }

            this.optionsList.appendChild(li);
        });
    }

    getSelectedText() {
        if (!this.selectedValue || this.selectedValue === '') {
            return '';
        }
        const selectedOption = this.originalSelect.querySelector(`option[value="${this.selectedValue}"]`);
        return selectedOption ? selectedOption.textContent : '';
    }

    bindEvents() {
        // 点击显示区域切换下拉
        this.display.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });

        // 点击选项
        this.optionsList.addEventListener('click', (e) => {
            const option = e.target.closest('.custom-select-option');
            if (option) {
                this.selectOption(option.dataset.value);
            }
        });

        // 点击外部关闭
        document.addEventListener('click', (e) => {
            if (!this.container.contains(e.target)) {
                this.close();
            }
        });

        // 键盘支持
        this.container.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggle();
            } else if (e.key === 'Escape') {
                this.close();
            }
        });
    }

    toggle() {
        this.isOpen ? this.close() : this.open();
    }

    open() {
        if (this.isOpen) return;
        this.isOpen = true;
        this.container.classList.add('active');

        // 提高包含此下拉框的所有容器的 z-index，确保下拉框不被后面的元素遮盖
        const containers = [
            this.container.closest('.card'),
            this.container.closest('.form-group'),
            this.container.closest('.content-grid'),
            this.container.closest('.stats-grid'),
            this.container.closest('.apply-form-grid')
        ].filter(Boolean); // 过滤掉 null 值

        containers.forEach(container => {
            if (container) {
                container.classList.add('select-active');
            }
        });

        // 滚动到选中项
        const selectedOption = this.optionsList.querySelector('.selected');
        if (selectedOption) {
            selectedOption.scrollIntoView({ block: 'nearest' });
        }
    }

    close() {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.container.classList.remove('active');

        // 移除所有容器的 z-index 提升
        const containers = [
            this.container.closest('.card'),
            this.container.closest('.form-group'),
            this.container.closest('.content-grid'),
            this.container.closest('.stats-grid'),
            this.container.closest('.apply-form-grid')
        ].filter(Boolean); // 过滤掉 null 值

        containers.forEach(container => {
            if (container) {
                container.classList.remove('select-active');
            }
        });
    }

    selectOption(value) {
        this.selectedValue = value;
        this.selectedText = this.getSelectedText();

        // 更新显示文本
        const textElement = this.display.querySelector('.custom-select-text');
        textElement.textContent = this.selectedText || this.originalSelect.getAttribute('placeholder') || '请选择';
        if (this.selectedText) {
            textElement.classList.remove('placeholder');
        } else {
            textElement.classList.add('placeholder');
        }

        // 更新原生select
        this.originalSelect.value = value;
        this.originalSelect.dispatchEvent(new Event('change', { bubbles: true }));

        // 更新选项高亮
        this.optionsList.querySelectorAll('.custom-select-option').forEach(opt => {
            opt.classList.toggle('selected', opt.dataset.value === value);
        });

        this.close();
    }

    getValue() {
        return this.selectedValue;
    }

    setValue(value) {
        this.selectOption(value);
    }
}

// 初始化所有自定义select
export function initCustomSelects() {
    const selects = document.querySelectorAll('select.form-select, select.custom-select-target');
    selects.forEach(select => {
        // 跳过已经初始化的
        if (select.dataset.customSelectInitialized) return;
        select.dataset.customSelectInitialized = 'true';
        new CustomSelect(select);
    });
}

export { CustomSelect };
