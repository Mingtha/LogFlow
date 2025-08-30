import * as vscode from 'vscode';
import * as fs from 'fs';
import { ProcessExecutor } from './processExecutor';
import {
    MessageToExtension,
    MessageToWebview,
    AppState,
    DEFAULT_STATE,
    LogEntry,
    LogFilters,
    LOG_LEVELS,
    getConfig
} from './shared';

export class LogPanel implements vscode.WebviewViewProvider {
    public static readonly viewId = 'logflow';

    private webview?: vscode.Webview;
    private processExecutor: ProcessExecutor;
    private logs: LogEntry[] = [];

    constructor(private readonly extensionUri: vscode.Uri, private readonly context: vscode.ExtensionContext) {
        this.processExecutor = new ProcessExecutor(
            (log) => this.handleNewLog(log),
            (isRunning) => this.webview?.postMessage({ type: 'updateStatus', isRunning })
        );
    }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        token: vscode.CancellationToken
    ): void {
        this.webview = webviewView.webview;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, 'out', 'webview')],
        };

        webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);
        webviewView.webview.onDidReceiveMessage(this.handleMessage);

        this.webview?.postMessage({ type: 'updateStatus', isRunning: false });
        this.restoreState();
    }

    private getHtmlForWebview(webview: vscode.Webview): string {
        const htmlPath = vscode.Uri.joinPath(this.extensionUri, 'out', 'webview', 'index.html');
        let html = fs.readFileSync(htmlPath.fsPath, 'utf8');

        const getWebviewUriString = (path: string) =>
            webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'out', 'webview', path)).toString();

        return html
            .replace(/{{scriptUri}}/g, getWebviewUriString('app.js'))
            .replace(/{{styleUri}}/g, getWebviewUriString('styles.css'))
            .replace(/{{coreStateManagerUri}}/g, getWebviewUriString('core/StateManager.js'))
            .replace(/{{coreMessageHandlerUri}}/g, getWebviewUriString('core/MessageHandler.js'))
            .replace(/{{uiLogRendererUri}}/g, getWebviewUriString('ui/LogRenderer.js'))
            .replace(/{{uiContextMenuUri}}/g, getWebviewUriString('ui/ContextMenu.js'))
            .replace(/{{uiSearchFilterUri}}/g, getWebviewUriString('ui/SearchFilter.js'))
            .replace(/{{cspSource}}/g, webview.cspSource);
    }

    private handleMessage = async (message: MessageToExtension): Promise<void> => {
        switch (message.type) {
            case 'executeCommand':
                await this.context.globalState.update('logflow.lastCommand', message.command);
                await this.processExecutor.execute(message.command);
                break;
            case 'stopCommand':
                this.processExecutor.stop();
                break;
            case 'clearLogs':
                this.clearLogs();
                break;
            case 'saveState':
                await this.context.globalState.update('logflow.appState', message.state);
                break;
            case 'filterLogs':
                this.sendFilteredLogs(message.filters);
                break;
        }
    };

    private restoreState(): void {
        this.webview?.postMessage({
            type: 'restoreState',
            state: this.getAppState(),
            lastCommand: this.context.globalState.get<string>('logflow.lastCommand'),
            config: getConfig(),
        });
    }

    private getAppState(): AppState {
        const saved = this.context.globalState.get<any>('logflow.appState');
        if (!saved) {
            return DEFAULT_STATE;
        }

        const { isRunning, logs, ...cleanState } = saved;
        return { ...DEFAULT_STATE, ...cleanState };
    }

    private handleNewLog(log: LogEntry): void {
        this.logs.push(log);

        // 限制日志数量
        const config = getConfig();
        if (this.logs.length > config.maxLines) {
            this.logs = this.logs.slice(-config.maxLines);
        }

        // 直接发送新日志到前端（无论是否符合过滤条件）
        // 前端会处理显示逻辑，保持实时性
        this.webview?.postMessage({ type: 'addLog', log });
    }

    private clearLogs(): void {
        this.logs = [];
        // 前端会监听此消息并清空显示
        this.webview?.postMessage({ type: 'setFilteredLogs', logs: [] });
    }

    private sendFilteredLogs(filters: LogFilters): void {
        const filteredLogs = this.filterLogs(filters);
        this.webview?.postMessage({ type: 'setFilteredLogs', logs: filteredLogs });
    }

    private filterLogs(filters: LogFilters): LogEntry[] {
        let filtered = [...this.logs];

        // 级别过滤
        if (filters.levelFilter !== 'all') {
            const filterLevel = filters.levelFilter.replace('+', '');
            const minPriority = LOG_LEVELS[filterLevel as keyof typeof LOG_LEVELS]?.priority || 0;
            const isPlus = filters.levelFilter.includes('+');

            filtered = filtered.filter(log => {
                const logPriority = LOG_LEVELS[Object.keys(LOG_LEVELS).find(key => 
                    LOG_LEVELS[key as keyof typeof LOG_LEVELS].name === log.level
                ) as keyof typeof LOG_LEVELS]?.priority || 0;

                if (isPlus) {
                    // Debug+模式：过滤掉unknown级别
                    return logPriority >= minPriority && log.level !== 'unknown';
                } else {
                    return logPriority >= minPriority;
                }
            });
        }

        // 搜索过滤
        if (filters.searchTerm) {
            filtered = filtered.filter(log => 
                this.matchesSearch(log.message, filters.searchTerm, filters.searchOptions)
            );
        }

        return filtered;
    }

    private matchesSearch(message: string, searchTerm: string, options: LogFilters['searchOptions']): boolean {
        let term = searchTerm;
        let text = message;

        if (!options.caseSensitive) {
            term = term.toLowerCase();
            text = text.toLowerCase();
        }

        if (options.regex) {
            try {
                const flags = options.caseSensitive ? 'g' : 'gi';
                const regex = new RegExp(term, flags);
                return regex.test(text);
            } catch {
                return false;
            }
        }

        if (options.wholeWord) {
            const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 
                options.caseSensitive ? 'g' : 'gi');
            return regex.test(text);
        }

        return text.includes(term);
    }
}
