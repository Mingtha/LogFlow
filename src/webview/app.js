// LogFlow 主应用 - 模块协调器
(function() {
    'use strict';

    // 全局变量
    const vscode = acquireVsCodeApi();
    let stateManager, messageHandler, logRenderer, contextMenu, searchFilter;
    
    // DOM 元素缓存
    window.elements = {
        commandInput: null,
        toggleBtn: null,
        searchInput: null,
        caseSensitiveBtn: null,
        wholeWordBtn: null,
        regexBtn: null,
        levelSelect: null,
        timestampCheck: null,
        logOutput: null,
        contextMenu: null,
        clearLogsItem: null,
        copyAllItem: null,
        selectAllItem: null
    };

    function init() {
        cacheElements();
        initializeModules();
        bindMainEvents();
        
        window.addEventListener('message', handleExtensionMessage);
    }

    function cacheElements() {
        const elements = window.elements;
        elements.commandInput = document.getElementById('commandInput');
        elements.toggleBtn = document.getElementById('toggleBtn');
        elements.searchInput = document.getElementById('searchInput');
        elements.caseSensitiveBtn = document.getElementById('caseSensitiveBtn');
        elements.wholeWordBtn = document.getElementById('wholeWordBtn');
        elements.regexBtn = document.getElementById('regexBtn');
        elements.levelSelect = document.getElementById('levelSelect');
        elements.timestampCheck = document.getElementById('timestampCheck');
        elements.logOutput = document.getElementById('logOutput');
        elements.contextMenu = document.getElementById('contextMenu');
        elements.clearLogsItem = document.getElementById('clearLogsItem');
        elements.copyAllItem = document.getElementById('copyAllItem');
        elements.selectAllItem = document.getElementById('selectAllItem');
    }

    function initializeModules() {
        stateManager = new StateManager();
        messageHandler = new MessageHandler(vscode);
        logRenderer = new LogRenderer(window.elements, stateManager);
        contextMenu = new ContextMenu(window.elements, logRenderer, stateManager, messageHandler);
        searchFilter = new SearchFilter(window.elements, stateManager, logRenderer, messageHandler);
        
        window.searchFilter = searchFilter;
        setupModuleEventListeners();
    }

    function setupModuleEventListeners() {
        stateManager.on('stateChange', () => {
            searchFilter.updateUI();
        });

        stateManager.on('configChange', () => {
            logRenderer.applyFontConfig();
        });

        stateManager.on('logsReceived', (logs) => {
            logRenderer.updateLogDisplay(logs);
            logRenderer.scrollToBottom();
        });
    }

    function bindMainEvents() {
        if (window.elements.commandInput) {
            window.elements.commandInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !stateManager.appState.isRunning) {
                    executeCommand();
                }
            });
        }

        if (window.elements.toggleBtn) {
            window.elements.toggleBtn.addEventListener('click', () => {
                if (stateManager.appState.isRunning) {
                    messageHandler.stopCommand();
                } else {
                    executeCommand();
                }
            });
        }
    }

    function executeCommand() {
        const command = window.elements.commandInput?.value || '';
        messageHandler.executeCommand(command);
    }

    function handleExtensionMessage(event) {
        messageHandler.handleExtensionMessage(event.data, stateManager, logRenderer);
    }

    // 启动应用
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();