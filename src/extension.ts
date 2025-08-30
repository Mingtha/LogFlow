import * as vscode from 'vscode';
import { LogPanel } from './logPanel';

export function activate(context: vscode.ExtensionContext) {
    const provider = new LogPanel(context.extensionUri, context);
    
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(LogPanel.viewId, provider, {
            webviewOptions: {
                retainContextWhenHidden: true
            }
        })
    );
}

export function deactivate() {}