// LogFlow 前端状态管理器
class StateManager {
    constructor() {
        this.appState = {
            searchTerm: '',
            searchOptions: { 
                caseSensitive: false, 
                wholeWord: false, 
                regex: false 
            },
            levelFilter: 'all',
            showTimestamp: true,
            isRunning: false
        };
        
        this.appConfig = {
            maxLines: 1000,
            fontSize: 11,
            lineHeight: 1.2,
            encoding: 'utf8',
            levelRegex: {}
        };
    }

    /**
     * 更新应用状态
     */
    updateState(newState) {
        this.appState = { ...this.appState, ...newState };
        this.notifyStateChange();
    }

    /**
     * 更新配置
     */
    updateConfig(newConfig) {
        this.appConfig = { ...this.appConfig, ...newConfig };
        this.notifyConfigChange();
    }

    /**
     * 获取当前过滤条件
     */
    getFilters() {
        return {
            searchTerm: this.appState.searchTerm,
            searchOptions: this.appState.searchOptions,
            levelFilter: this.appState.levelFilter
        };
    }

    // 状态变化通知方法 (由外部注册)
    notifyStateChange() {}
    notifyConfigChange() {}
    notifyLogsReceived() {}

    /**
     * 注册状态变化监听器
     */
    on(event, callback) {
        switch (event) {
            case 'stateChange':
                this.notifyStateChange = callback;
                break;
            case 'configChange':
                this.notifyConfigChange = callback;
                break;
            case 'logsReceived':
                this.notifyLogsReceived = callback;
                break;
        }
    }
}