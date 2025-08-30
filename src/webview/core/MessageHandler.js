// LogFlow 前端消息处理器
class MessageHandler {
    constructor(vscode) {
        this.vscode = vscode;
    }

    sendMessage(message) {
        this.vscode.postMessage(message);
    }

    executeCommand(command) {
        this.sendMessage({ type: 'executeCommand', command });
    }

    stopCommand() {
        this.sendMessage({ type: 'stopCommand' });
    }

    clearLogs() {
        this.sendMessage({ type: 'clearLogs' });
    }

    filterLogs(filters) {
        this.sendMessage({ type: 'filterLogs', filters });
    }

    saveState(state) {
        this.sendMessage({ type: 'saveState', state });
    }

    debouncedSaveState = this.debounce((state) => {
        this.saveState(state);
    }, 300);

    handleExtensionMessage(message, stateManager, logRenderer) {
        switch (message.type) {
            case 'addLog':
                const shouldAutoScroll = logRenderer.isScrolledToBottom();
                logRenderer.appendLogElement(message.log);
                if (shouldAutoScroll) {
                    logRenderer.forceScrollToBottom();
                }
                break;
                
            case 'updateStatus':
                stateManager.updateState({ isRunning: message.isRunning });
                break;
                
            case 'restoreState':
                if (message.state) {
                    stateManager.updateState(message.state);
                }
                if (message.config) {
                    stateManager.updateConfig(message.config);
                }
                if (message.lastCommand && window.elements?.commandInput) {
                    window.elements.commandInput.value = message.lastCommand;
                }
                this.filterLogs(stateManager.getFilters());
                break;
                
            case 'setFilteredLogs':
                const wasAtBottom = logRenderer.isScrolledToBottom();
                logRenderer.updateLogDisplay(message.logs);
                if (wasAtBottom) {
                    logRenderer.scrollToBottom();
                }
                break;
                
            default:
                console.warn('Unknown message type:', message.type);
        }
    }

    debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    formatTimestamp() {
        const now = new Date();
        return now.toLocaleTimeString() + '.' + String(now.getMilliseconds()).padStart(3, '0');
    }
}