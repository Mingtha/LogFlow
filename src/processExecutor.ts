import { spawn, ChildProcess } from 'child_process';
import { LogEntry, LOG_LEVELS, LogLevelName, getConfig } from './shared';

export class ProcessExecutor {
    private currentProcess: ChildProcess | null = null;
    private sortedLevelRegexes: [string, RegExp][] = [];

    constructor(private onLog: (log: LogEntry) => void, private onStatusChange: (isRunning: boolean) => void) {
        this.updateLevelRegexes();
    }

    private updateLevelRegexes(): void {
        const { levelRegex } = getConfig();

        // 直接构建排序后的数组，按优先级从高到低
        this.sortedLevelRegexes = Object.entries(levelRegex)
            .map(([level, pattern]) => [level, new RegExp(pattern, 'i')] as [string, RegExp])
            .sort(([a], [b]) => LOG_LEVELS[b as LogLevelName].priority - LOG_LEVELS[a as LogLevelName].priority);
    }

    async execute(command: string): Promise<void> {
        try {
            if (!command.trim()) {
                this.emitLog('Warning: Command cannot be empty', LOG_LEVELS.system.name);
                return;
            }

            this.emitLog(`Executing: ${command}`, LOG_LEVELS.system.name);
            this.stop();
            this.currentProcess = spawn(command, { shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
            this.onStatusChange(true);
            this.attachProcessHandlers();
        } catch (error) {
            this.emitLog(`Failed to execute: ${error}`, LOG_LEVELS.system.name);
            this.onStatusChange(false);
        }
    }

    private attachProcessHandlers(): void {
        if (!this.currentProcess) {
            return;
        }

        this.currentProcess.stdout?.on('data', (data: Buffer) => this.processOutput(data.toString()));

        this.currentProcess.stderr?.on('data', (data: Buffer) => this.processOutput(data.toString()));

        this.currentProcess.on('close', (code) => {
            this.currentProcess = null;
            this.onStatusChange(false);
            this.emitLog(`Process exited with code ${code}`, LOG_LEVELS.system.name);
        });

        this.currentProcess.on('error', (error) => {
            this.emitLog(`Process error: ${error.message}`, LOG_LEVELS.system.name);
            this.currentProcess = null;
            this.onStatusChange(false);
        });
    }

    private processOutput(output: string): void {
        const lines = output
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line);

        for (const line of lines) {
            const level = this.getLogLevel(line);
            this.emitLog(line, level);
        }
    }

    private getLogLevel(line: string): LogLevelName {
        for (const [level, regex] of this.sortedLevelRegexes) {
            if (regex.test(line)) {
                return level as LogLevelName;
            }
        }
        return LOG_LEVELS.unknown.name;
    }

    private emitLog(message: string, level: LogLevelName): void {
        const now = new Date();
        const timestamp = `${now.toLocaleTimeString()}.${now.getMilliseconds().toString().padStart(3, '0')}`;
        const log: LogEntry = { message, level, timestamp };
        this.onLog(log);
    }

    stop(): void {
        try {
            if (!this.currentProcess) {
                this.onStatusChange(false);
                return;
            }

            const pid = this.currentProcess.pid;

            if (process.platform === 'win32' && pid) {
                spawn('taskkill', ['/pid', pid.toString(), '/T', '/F'], { stdio: 'ignore' });
            } else {
                this.currentProcess.kill('SIGTERM');
                setTimeout(() => {
                    if (this.currentProcess?.pid) {
                        this.currentProcess.kill('SIGKILL');
                    }
                }, 1000);
            }

            this.currentProcess = null;
            this.onStatusChange(false);
        } catch (error) {
            this.emitLog(`Error stopping process: ${error}`, LOG_LEVELS.system.name);
            this.currentProcess = null;
            this.onStatusChange(false);
        }
    }

    isRunning(): boolean {
        return this.currentProcess !== null;
    }
}
