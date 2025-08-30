// LogFlow 右键菜单组件
class ContextMenu {
    constructor(elements, logRenderer, stateManager, messageHandler) {
        this.elements = elements;
        this.logRenderer = logRenderer;
        this.stateManager = stateManager;
        this.messageHandler = messageHandler;
        
        this.bindEvents();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 日志输出区域右键事件
        if (this.elements.logOutput) {
            this.elements.logOutput.addEventListener('contextmenu', (e) => {
                this.showContextMenu(e);
            });
        }

        // 点击其他区域隐藏菜单
        document.addEventListener('click', (e) => {
            this.hideContextMenu(e);
        });

        // 菜单项点击事件
        if (this.elements.clearLogsItem) {
            this.elements.clearLogsItem.addEventListener('click', () => {
                this.clearLogs();
            });
        }

        if (this.elements.copyAllItem) {
            this.elements.copyAllItem.addEventListener('click', () => {
                this.copyAllLogs();
            });
        }

        if (this.elements.selectAllItem) {
            this.elements.selectAllItem.addEventListener('click', () => {
                this.selectAllLogs();
            });
        }
    }

    /**
     * 显示右键菜单
     */
    showContextMenu(event) {
        event.preventDefault();
        event.stopPropagation();
        
        const menu = this.elements.contextMenu;
        if (!menu) return;
        
        // 显示菜单
        menu.style.display = 'block';
        menu.style.left = event.pageX + 'px';
        menu.style.top = event.pageY + 'px';
        
        // 确保菜单不超出窗口边界
        this.adjustMenuPosition(menu, event);
    }

    /**
     * 调整菜单位置，避免超出边界
     */
    adjustMenuPosition(menu, event) {
        const rect = menu.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        if (rect.right > windowWidth) {
            menu.style.left = (event.pageX - rect.width) + 'px';
        }
        if (rect.bottom > windowHeight) {
            menu.style.top = (event.pageY - rect.height) + 'px';
        }
    }

    /**
     * 隐藏右键菜单
     */
    hideContextMenu(event) {
        const menu = this.elements.contextMenu;
        if (!menu) return;
        
        // 如果点击的不是菜单项，则隐藏菜单
        if (!event || !event.target || !event.target.closest('.context-menu')) {
            menu.style.display = 'none';
        }
    }

    /**
     * 清空日志
     */
    clearLogs() {
        this.stateManager.clearLogs();
        this.logRenderer.updateLogDisplay();
        this.hideContextMenu();
        
        // 通知后端
        this.messageHandler.clearLogs();
    }

    /**
     * 复制所有日志
     */
    async copyAllLogs() {
        try {
            await this.logRenderer.copyAllLogs();
        } catch (err) {
            console.error('Failed to copy logs:', err);
        }
        this.hideContextMenu();
    }

    /**
     * 选择所有日志
     */
    selectAllLogs() {
        this.logRenderer.selectAllLogs();
        this.hideContextMenu();
    }
}