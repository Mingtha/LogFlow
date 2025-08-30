#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
日志生成器 - 用于测试 LogFlow VSCode 扩展
随机生成各种级别的日志信息，模拟真实应用的日志输出
"""

import random
import time
import sys
from datetime import datetime

# 日志级别和对应的消息模板
LOG_LEVELS = {
    'DEBUG': [
        'Processing user request with ID: {id}',
        'Database query executed: SELECT * FROM users WHERE id = {id}',
        'Cache hit for key: user_{id}',
        'Loading configuration from file: config.json',
        'Initializing connection pool with {id} connections',
        'Memory usage: {memory}MB'
    ],
    'INFO': [
        'User {user} logged in successfully',
        'Server started on port {port}',
        'Processing batch job {id} with {count} items',
        'API request completed in {time}ms',
        'File uploaded: {filename}',
        'Email sent to {email}',
        'Backup completed successfully',
        'Service health check passed'
    ],
    'WARN': [
        'High memory usage detected: {memory}MB',
        'Slow query detected: {time}ms',
        'Connection pool running low: {count} connections remaining',
        'Deprecated API endpoint accessed: /api/v1/users',
        'Rate limit approaching for user: {user}',
        'Disk space running low: {space}GB remaining',
        'Failed login attempt from IP: {ip}',
        'SSL certificate expires in {days} days'
    ],
    'ERROR': [
        'Database connection failed: Connection timeout',
        'Failed to process payment for order {id}',
        'Authentication failed for user: {user}',
        'Unable to send email to {email}: SMTP server unreachable',
        'File not found: {filename}',
        'API rate limit exceeded for key: {key}',
        'Invalid JSON format in request body',
        'Permission denied: User {user} cannot access resource {resource}'
    ],
    'FATAL': [
        'Database server is unreachable',
        'Out of memory error - application shutting down',
        'Critical security breach detected',
        'System disk full - unable to write logs',
        'Primary cache server down - switching to backup',
        'SSL certificate validation failed',
        'Unable to start essential service: {service}',
        'Configuration file corrupted - cannot start application'
    ]
}

# 用于替换模板变量的数据
SAMPLE_DATA = {
    'id': lambda: random.randint(1000, 9999),
    'user': lambda: random.choice(['alice', 'bob', 'charlie', 'diana', 'evan', 'frank', 'grace']),
    'email': lambda: f"{random.choice(['john', 'jane', 'mike', 'sarah', 'alex'])}{random.randint(1, 99)}@{random.choice(['gmail.com', 'yahoo.com', 'company.com', 'example.org'])}",
    'filename': lambda: f"{random.choice(['document', 'image', 'report', 'backup', 'config'])}{random.randint(1, 999)}.{random.choice(['txt', 'jpg', 'pdf', 'zip', 'json'])}",
    'port': lambda: random.choice([3000, 8080, 9000, 5432, 27017]),
    'time': lambda: random.randint(50, 2000),
    'memory': lambda: random.randint(512, 4096),
    'count': lambda: random.randint(1, 100),
    'space': lambda: random.randint(1, 50),
    'days': lambda: random.randint(1, 30),
    'ip': lambda: f"{random.randint(1, 255)}.{random.randint(1, 255)}.{random.randint(1, 255)}.{random.randint(1, 255)}",
    'key': lambda: f"key_{random.randint(1000, 9999)}",
    'resource': lambda: random.choice(['/admin', '/users', '/orders', '/reports', '/settings']),
    'service': lambda: random.choice(['database', 'cache', 'queue', 'scheduler', 'monitor'])
}

def generate_log_message():
    """生成一条随机日志消息"""
    # 随机选择日志级别（ERROR和FATAL出现频率较低）
    level_weights = {
        'DEBUG': 30,
        'INFO': 40, 
        'WARN': 20,
        'ERROR': 8,
        'FATAL': 2
    }
    
    level = random.choices(
        list(level_weights.keys()),
        weights=list(level_weights.values()),
        k=1
    )[0]
    
    # 随机选择该级别的消息模板
    template = random.choice(LOG_LEVELS[level])
    
    # 替换模板中的变量
    try:
        message = template.format(**{
            key: value() for key, value in SAMPLE_DATA.items()
        })
    except KeyError:
        # 如果模板中没有变量需要替换，直接使用原模板
        message = template
    
    # 生成时间戳
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S.%f')[:-3]
    
    return f"[{timestamp}] {level}: {message}"

def main():
    """主函数 - 持续生成日志"""
    # 设置标准输出编码为UTF-8
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
    
    print("日志生成器启动 - 按 Ctrl+C 停止", flush=True)
    print("=" * 60, flush=True)
    
    try:
        while True:
            # 生成并输出日志
            log_message = generate_log_message()
            print(log_message, flush=True)
            
            # 随机等待时间 (0.1-2.0秒)
            wait_time = random.uniform(0.1, 2.0)
            time.sleep(wait_time)
            
    except KeyboardInterrupt:
        print("\n日志生成器已停止", flush=True)
        sys.exit(0)
    except Exception as e:
        print(f"\nFATAL: 日志生成器发生错误: {e}", flush=True)
        sys.exit(1)

if __name__ == "__main__":
    main()