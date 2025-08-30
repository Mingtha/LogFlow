// LogFlow 搜索过滤组件
class SearchFilter {
    constructor(elements, stateManager, logRenderer, messageHandler) {
        this.elements = elements;
        this.stateManager = stateManager;
        this.logRenderer = logRenderer;
        this.messageHandler = messageHandler;
        
        this.bindEvents();
    }

    bindEvents() {
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', () => {
                this.stateManager.updateState({ searchTerm: this.elements.searchInput.value });
                this.requestFilter();
                this.saveState();
            });
        }

        if (this.elements.caseSensitiveBtn) {
            this.elements.caseSensitiveBtn.addEventListener('click', () => {
                this.toggleSearchOption('caseSensitive');
            });
        }

        if (this.elements.wholeWordBtn) {
            this.elements.wholeWordBtn.addEventListener('click', () => {
                this.toggleSearchOption('wholeWord');
            });
        }

        if (this.elements.regexBtn) {
            this.elements.regexBtn.addEventListener('click', () => {
                this.toggleSearchOption('regex');
            });
        }

        if (this.elements.levelSelect) {
            this.elements.levelSelect.addEventListener('change', () => {
                this.stateManager.updateState({ levelFilter: this.elements.levelSelect.value });
                this.requestFilter();
                this.saveState();
            });
        }

        if (this.elements.timestampCheck) {
            this.elements.timestampCheck.addEventListener('change', () => {
                this.stateManager.updateState({ showTimestamp: this.elements.timestampCheck.checked });
                this.requestFilter();
                this.saveState();
            });
        }
    }

    toggleSearchOption(option) {
        const currentOptions = this.stateManager.appState.searchOptions;
        const newOptions = {
            ...currentOptions,
            [option]: !currentOptions[option]
        };
        
        this.stateManager.updateState({ searchOptions: newOptions });
        this.updateSearchButtonStates();
        this.requestFilter();
        this.saveState();
    }

    requestFilter() {
        this.messageHandler.filterLogs(this.stateManager.getFilters());
    }

    updateSearchButtonStates() {
        const { searchOptions } = this.stateManager.appState;
        
        if (this.elements.caseSensitiveBtn) {
            this.elements.caseSensitiveBtn.classList.toggle('active', searchOptions.caseSensitive);
        }
        
        if (this.elements.wholeWordBtn) {
            this.elements.wholeWordBtn.classList.toggle('active', searchOptions.wholeWord);
        }
        
        if (this.elements.regexBtn) {
            this.elements.regexBtn.classList.toggle('active', searchOptions.regex);
        }
    }

    updateUI() {
        const state = this.stateManager.appState;
        
        if (this.elements.searchInput) {
            this.elements.searchInput.value = state.searchTerm;
        }
        
        this.updateSearchButtonStates();
        
        if (this.elements.levelSelect) {
            this.elements.levelSelect.value = state.levelFilter;
        }
        
        if (this.elements.timestampCheck) {
            this.elements.timestampCheck.checked = state.showTimestamp;
        }
        
        this.updateToggleButton();
    }

    updateToggleButton() {
        if (!this.elements.toggleBtn || !this.elements.commandInput) return;
        
        const { isRunning } = this.stateManager.appState;
        
        this.elements.toggleBtn.textContent = isRunning ? '⏹' : '▶';
        this.elements.toggleBtn.disabled = false;
        this.elements.commandInput.disabled = isRunning;
        
        if (isRunning) {
            this.elements.toggleBtn.classList.add('running');
        } else {
            this.elements.toggleBtn.classList.remove('running');
        }
        
        this.elements.commandInput.style.cursor = isRunning ? 'not-allowed' : '';
    }

    saveState() {
        const { isRunning, logs, ...stateToPersist } = this.stateManager.appState;
        this.messageHandler.debouncedSaveState(stateToPersist);
    }
}