// LogFlow 日志渲染器
class LogRenderer {
    constructor(elements, stateManager) {
        this.elements = elements;
        this.stateManager = stateManager;
    }

    updateLogDisplay(logs = []) {
        if (!this.elements.logOutput) return;

        const logHtml = logs.map(log => this.createLogHtml(log)).join('');
        this.elements.logOutput.innerHTML = logHtml;
        this.applyFontConfig();
    }

    refreshDisplay() {
        if (window.searchFilter) {
            window.searchFilter.requestFilter();
        }
    }

    appendLogElement(log) {
        if (!this.elements.logOutput) return null;

        const logElement = this.createLogElement(log);
        this.elements.logOutput.appendChild(logElement);
        
        const children = this.elements.logOutput.children;
        if (children.length > this.stateManager.appConfig.maxLines) {
            while (children.length > this.stateManager.appConfig.maxLines) {
                this.elements.logOutput.removeChild(children[0]);
            }
        }
        
        return logElement;
    }

    createLogHtml(log) {
        const timestamp = this.stateManager.appState.showTimestamp 
            ? `<span class="log-timestamp">${log.timestamp}</span>` 
            : '';
        const levelClass = `log-${log.level.toUpperCase()}`;
        
        return `<div class="log-line ${levelClass}">${timestamp}<span class="log-content">${this.escapeHtml(log.message)}</span></div>`;
    }

    createLogElement(log) {
        const div = document.createElement('div');
        div.className = `log-line log-${log.level.toUpperCase()}`;
        
        if (this.stateManager.appState.showTimestamp) {
            const timeSpan = document.createElement('span');
            timeSpan.className = 'log-timestamp';
            timeSpan.textContent = log.timestamp;
            div.appendChild(timeSpan);
        }
        
        const messageSpan = document.createElement('span');
        messageSpan.className = 'log-content';
        messageSpan.textContent = log.message;
        div.appendChild(messageSpan);
        
        return div;
    }

    applyFontConfig() {
        if (!this.elements.logOutput) return;
        
        const { fontSize, lineHeight } = this.stateManager.appConfig;
        if (fontSize) {
            this.elements.logOutput.style.fontSize = fontSize + 'px';
        }
        if (lineHeight) {
            this.elements.logOutput.style.lineHeight = lineHeight;
        }
    }

    /**
     * 智能滚动到底部
     */
    scrollToBottom() {
        if (this.elements.logOutput && this.isScrolledToBottom()) {
            this.elements.logOutput.scrollTop = this.elements.logOutput.scrollHeight;
        }
    }

    /**
     * 检查是否已滚动到底部
     */
    isScrolledToBottom() {
        if (!this.elements.logOutput) return false;
        
        const { scrollTop, scrollHeight, clientHeight } = this.elements.logOutput;
        return scrollTop + clientHeight >= scrollHeight - 5; // 5px 容错
    }

    /**
     * 强制滚动到底部
     */
    forceScrollToBottom() {
        if (this.elements.logOutput) {
            this.elements.logOutput.scrollTop = this.elements.logOutput.scrollHeight;
        }
    }

    /**
     * 复制所有日志到剪贴板
     */
    copyAllLogs() {
        const filteredLogs = this.stateManager.getFilteredLogs();
        const allText = filteredLogs.map(log => {
            const timestamp = this.stateManager.appState.showTimestamp ? `${log.timestamp} ` : '';
            return `${timestamp}${log.message}`;
        }).join('\n');
        
        return navigator.clipboard.writeText(allText);
    }

    /**
     * 选择所有日志文本
     */
    selectAllLogs() {
        if (!this.elements.logOutput) return;
        
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(this.elements.logOutput);
        selection.removeAllRanges();
        selection.addRange(range);
    }

    /**
     * HTML转义
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}