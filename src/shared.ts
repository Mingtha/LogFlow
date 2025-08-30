import * as vscode from 'vscode';

export interface LogEntry {
    message: string;
    level: LogLevelName;
    timestamp: string;
}

export interface AppState {
    searchTerm: string;
    searchOptions: {
        caseSensitive: boolean;
        wholeWord: boolean;
        regex: boolean;
    };
    levelFilter: string;
    showTimestamp: boolean;
}

export interface LogFlowConfig {
    maxLines: number;
    fontSize: number;
    lineHeight: number;
    encoding: string;
    levelRegex: Record<Exclude<LogLevelsKey, 'unknown' | 'system'>, string>;
}

export type MessageToExtension =
    | { type: 'executeCommand'; command: string }
    | { type: 'stopCommand' }
    | { type: 'clearLogs' }
    | { type: 'saveState'; state: AppState }
    | { type: 'filterLogs'; filters: LogFilters };

export interface LogFilters {
    searchTerm: string;
    searchOptions: {
        caseSensitive: boolean;
        wholeWord: boolean;
        regex: boolean;
    };
    levelFilter: string;
}

export type MessageToWebview =
    | { type: 'addLog'; log: LogEntry }
    | { type: 'updateStatus'; isRunning: boolean }
    | { type: 'restoreState'; state: Partial<AppState>; lastCommand?: string; config: LogFlowConfig }
    | { type: 'setFilteredLogs'; logs: LogEntry[] };

export const LOG_LEVELS = {
    debug: { name: 'debug', priority: 1 },
    info: { name: 'info', priority: 2 },
    warn: { name: 'warn', priority: 3 },
    error: { name: 'error', priority: 4 },
    fatal: { name: 'fatal', priority: 5 },
    unknown: { name: 'unknown', priority: 0 },
    system: { name: 'system', priority: 0 },
} as const;

// 类型别名
export type LogLevelsKey = keyof typeof LOG_LEVELS;
export type LogLevelName = typeof LOG_LEVELS[LogLevelsKey]['name'];

// 导出优先级映射供前端使用
export const LOG_LEVEL_PRIORITIES = Object.fromEntries(
    Object.entries(LOG_LEVELS).map(([key, value]) => [value.name, value.priority])
) as Record<LogLevelName, number>;

export const DEFAULT_STATE: AppState = {
    searchTerm: '',
    searchOptions: { caseSensitive: false, wholeWord: false, regex: false },
    levelFilter: 'all',
    showTimestamp: true,
};

const DEFAULT_LEVEL_REGEX = {
    debug: '\\b[Dd][Ee][Bb][Uu][Gg]\\b|\\s+D\\s+',
    info: '\\b[Ii][Nn][Ff][Oo]\\b|\\s+I\\s+',
    warn: '\\b[Ww][Aa][Rr][Nn]([Ii][Nn][Gg])?\\b|\\s+W\\s+',
    error: '\\b[Ee][Rr][Rr][Oo][Rr]?\\b|\\s+E\\s+',
    fatal: '\\b[Ff][Aa][Tt][Aa][Ll]\\b|\\s+F\\s+',
};

export function getConfig(): LogFlowConfig {
    const config = vscode.workspace.getConfiguration('logflow');

    return {
        maxLines: config.get('maxLines', 1000),
        fontSize: config.get('fontSize', 11),
        lineHeight: config.get('lineHeight', 1.2),
        encoding: config.get('encoding', 'utf8'),
        levelRegex: config.get('levelRegex', DEFAULT_LEVEL_REGEX),
    };
}
