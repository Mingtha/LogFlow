# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

LogFlow 是一个 VSCode 扩展，专为开发者设计，提供实时命令输出监控和智能日志分析功能。该扩展允许用户在 VSCode 中执行任意命令（如 `adb logcat`、`tail -f`、`docker logs -f` 等），并实时显示带有颜色编码的日志输出。

**项目已完成全面优化和重构：**
- 代码量从 1435 行减少到 817 行，减少约 43%
- UI 界面完全重新设计，采用 VSCode 原生控件样式
- 实现智能滚动和增量日志更新
- 添加右键菜单功能，提供清空、复制、选择等操作
- 支持毫秒级时间戳显示
- 配置系统优化，删除不必要的配置项

## 常用开发命令

### 构建与编译
```bash
# 编译 TypeScript 代码并复制 webview 文件
npm run compile

# 监视模式编译（开发时使用）
npm run watch

# 准备发布版本
npm run vscode:prepublish
```

### 代码质量
```bash
# 运行 ESLint 检查
npm run lint

# 运行测试前的预处理
npm run pretest

# 运行测试
npm run test
```

### 打包发布
```bash
# 打包扩展为 .vsix 文件
npm run package
```

## 核心架构（重构后）

### 主要组件

1. **extension.ts** - 扩展入口点（15 行）
   - 简化的扩展激活逻辑
   - 注册 LogPanel WebviewViewProvider

2. **logPanel.ts** - 日志面板管理器（135 行）
   - 实现 `vscode.WebviewViewProvider` 接口
   - 专注 webview 生命周期和消息路由
   - 统一状态管理和命令处理

3. **processExecutor.ts** - 进程执行器（122 行）
   - 专注进程执行和输出处理
   - 跨平台进程管理（Windows/Unix）
   - 智能日志级别检测

4. **shared/** - 共享模块
   - **types.ts** (42 行) - 统一类型定义和消息协议
   - **config.ts** (25 行) - 集中配置管理
   - **constants.ts** (33 行) - 常量定义

5. **webview/** - 前端界面（全面优化）
   - **app.js** (470+ 行) - 主应用逻辑，增加右键菜单和智能滚动
   - **styles.css** (283 行) - VSCode 原生样式，完全重新设计
   - **index.html** (72 行) - 优化后的 HTML 结构，包含右键菜单

### 消息通信架构

**前端 → 后端消息类型：**
- `executeCommand` - 执行命令请求
- `stopCommand` - 停止命令请求
- `clearLogs` - 清除日志请求
- `saveState` - 保存界面状态

**后端 → 前端消息类型：**
- `addLog` - 添加新日志条目
- `updateStatus` - 更新运行状态
- `restoreState` - 恢复保存的状态和配置

### 配置系统（优化后）

扩展通过 VSCode 设置系统提供以下配置选项：
- `logflow.maxLines` - 最大日志行数（默认 1000）
- `logflow.fontSize` - 日志字体大小（默认 11px）
- `logflow.lineHeight` - 日志行距（默认 1.2）
- `logflow.levelRegex` - 自定义日志级别正则表达式
- `logflow.encoding` - 命令输出编码（默认 utf8）

**已删除的配置项：**
- ~~`logflow.defaultCommand`~~ - 默认命令为空，用户手动输入更合理
- ~~`logflow.autoScroll`~~ - 改为智能滚动，用户在底部时自动滚动

### 状态管理

使用 VSCode 的 `ExtensionContext.globalState` 持久化：
- `logflow.lastCommand` - 最后执行的命令
- `logflow.appState` - 应用状态（搜索条件、级别过滤、时间戳显示等）

### UI 界面设计

**顶部控制栏（从左到右）：**
1. **TIME 复选框** - 控制时间戳显示（支持毫秒级）
2. **命令输入框** - 集成运行按钮（▶/⏹），支持禁用状态指示
3. **级别选择框** - All, Debug+, Info+, Warn+, Error+, Fatal
4. **搜索框** - 集成三个搜索选项按钮（Aa, W, .*）

**日志显示区域：**
- 智能滚动：用户在底部时自动滚动，在上方时保持位置
- 增量更新：新日志通过 DOM 追加，不重建整个列表
- 右键菜单：Clear Logs, Copy All, Select All

**样式特点：**
- 完全采用 VSCode 原生控件样式和颜色变量
- 所有按钮统一 22px 高度，搜索选项按钮 20×20px 方形
- 支持 2px 轻微圆角，符合 VSCode 设计规范

## 开发注意事项

### TypeScript 配置
- 目标：ES2022，模块：CommonJS
- 源码位于 `src/` 目录，编译输出到 `out/` 目录
- webview 资源（HTML/CSS/JS）需要手动复制到 `out/webview/`

### 进程管理
- Windows 和 Unix 系统的进程终止方式不同
- Windows 使用 `taskkill /T /F` 杀死进程树
- Unix 系统先发送 SIGTERM，1秒后发送 SIGKILL

### 安全考虑
- webview 使用严格的 CSP（Content Security Policy）
- 所有资源通过 `webview.asWebviewUri()` 安全加载
- 命令执行通过 shell，需注意命令注入风险

### 测试建议
- 测试时建议使用 `ping google.com -t`（Windows）或 `ping google.com`（Unix）
- 验证进程终止功能是否正常工作
- 测试日志级别检测和颜色编码
- 测试智能滚动：在底部时新日志自动滚动，在上方时保持位置
- 测试右键菜单功能：清空、复制、选择
- 测试搜索功能：大小写敏感、全字匹配、正则表达式
- 每次修改代码后需要执行 `npm run compile` 命令，免得我手动执行

### 核心技术特性

**智能滚动系统：**
- 检测用户滚动位置，只在底部时自动滚动新日志
- 保护用户的文本选择状态，避免 DOM 重建破坏选择
- 使用 `isScrolledToBottom()` 函数判断滚动位置（5px 误差容忍）

**增量日志更新：**
- 新日志使用 `appendLogElement()` 追加到 DOM
- 只有超过 `maxLines` 限制时才重新渲染整个列表
- 支持过滤条件检查，确保新日志符合当前过滤设置

**右键菜单系统：**
- VSCode 原生样式的上下文菜单
- 智能定位，避免超出窗口边界
- 点击菜单项后自动隐藏菜单

**日志级别系统：**
- 支持 7 种日志级别：DEBUG, INFO, WARN, ERROR, FATAL, UNKNOWN, SYSTEM
- SYSTEM 级别用于插件内部日志（如"Executing: ping..."）
- 通过正则表达式智能检测日志级别