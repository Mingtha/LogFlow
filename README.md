# LogFlow - VSCode 日志流监控器

专为开发者设计的 VSCode 扩展，提供强大的实时命令输出监控和智能日志分析功能。大部分代码均为 ClaudeCode 生成

## ✨ 核心特性

### 🎯 实时命令监控

-   **自定义命令执行**：支持任意命令的实时输出捕获（如 `adb logcat`、`tail -f`、`docker logs -f` 等）
-   **跨平台兼容**：Windows、macOS、Linux 全平台支持
-   **进程管理**：一键启动/停止命令，智能进程终止
-   **输出缓冲控制**：可配置最大日志行数，自动管理内存使用

### 🔍 智能搜索与过滤

-   **多模式搜索**：
    -   普通文本搜索
    -   区分大小写搜索
    -   全词匹配
    -   正则表达式搜索
-   **日志等级过滤**：按等级层次过滤（Debug+ → Info+ → Warn+ → Error+ → Fatal）
-   **自定义等级识别**：支持配置正则表达式识别各种日志格式
-   **实时过滤**：输入即时响应，无延迟搜索体验

### 🎨 可视化增强

-   **等级颜色编码**：ERROR(红色)、WARN(黄色)、INFO(蓝色)、DEBUG(灰色)、FATAL(深红色)
-   **时间戳显示**：可切换显示/隐藏时间戳
-   **自动滚动**：智能检测用户浏览位置，自动跟随最新日志
-   **可调整布局**：拖拽分隔器自定义控制区域布局

### ⚙️ 个性化配置

-   **字体自定义**：可调节字体大小和行高
-   **状态持久化**：所有搜索条件、布局设置自动保存
-   **快速访问**：独立面板标签，与 VSCode 原生面板完美集成

## 📦 安装

### 从 VSCode 商店安装

1. 打开 VSCode
2. 按 `Ctrl+Shift+X` 打开扩展面板
3. 搜索 "LogFlow"
4. 点击安装

### 从源码安装

```bash
git clone https://github.com/yourusername/logflow
cd logflow
npm install
npm run compile
```

## 🎯 使用方法

### 快速开始

1. 安装并启用扩展
2. 扩展会自动在底部面板添加 **LogFlow** 标签页
3. 默认执行 `ping google.com -t` 命令进行测试
4. 可在设置中配置自定义命令

## 💼 应用场景

### 移动开发

-   **Android 开发**：`adb logcat` 实时查看应用日志
-   **iOS 开发**：`idevicesyslog` 监控设备日志
-   **React Native**：`npx react-native log-android/log-ios`

### 服务端开发

-   **Docker 容器**：`docker logs -f container_name` 监控容器输出
-   **系统服务**：`tail -f /var/log/nginx/error.log` 查看服务日志
-   **Node.js 应用**：`npm run dev` 开发环境实时输出

### 运维监控

-   **日志文件监控**：`tail -f /var/log/system.log`
-   **网络诊断**：`ping -t google.com` 网络连接测试
-   **进程监控**：`ps aux | grep node` 进程状态查看

## ⚙️ 配置选项

```jsonc
{
    "logflow.maxLines": 1000, // 最大日志行数，超出自动裁剪
    "logflow.fontSize": 11, // 日志区字体大小 (8-20px)
    "logflow.lineHeight": 1.2, // 日志区行高 (1-2)
    "logflow.encoding": "utf8", // 日志输出编码
    "logflow.levelRegex": {
        // 自定义日志等级正则
        "debug": "\\b[Dd][Ee][Bb][Uu][Gg]\\b|\\s+D\\s+",
        "info": "\\b[Ii][Nn][Ff][Oo]\\b|\\s+I\\s+",
        "warn": "\\b[Ww][Aa][Rr][Nn]([Ii][Nn][Gg])?\\b|\\s+W\\s+",
        "error": "\\b[Ee][Rr][Rr][Oo][Rr]?\\b|\\s+E\\s+",
        "fatal": "\\b[Ff][Aa][Tt][Aa][Ll]\\b|\\s+F\\s+"
    }
}
```

## 🔧 快速上手

### 基本使用

1. 安装扩展后，VSCode 底部面板会出现 **LogFlow** 标签页
2. 在命令输入框输入你想要执行的命令，按 Enter 或点击 ▶ 执行
3. 使用顶部搜索框和过滤选项查找特定日志

### 快捷键

-   `Ctrl/Cmd + F`：聚焦到搜索框
-   `Ctrl/Cmd + L`：清空日志
-   `Ctrl/Cmd + Enter`：执行命令（需聚焦命令输入框）
-   `Escape`：清空搜索

---

**🌟 如果这个扩展对你有帮助，欢迎 Star 支持！**
