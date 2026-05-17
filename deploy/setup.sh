#!/bin/bash
# ==========================================
# Ubuntu 服务器环境设置脚本
# ==========================================

set -e

echo "========================================"
echo "美团智能透视分析工具 - 环境设置"
echo "========================================"

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then 
    echo "请使用 sudo 或 root 用户运行此脚本"
    exit 1
fi

# 1. 更新系统
echo ""
echo "[1/7] 更新系统包..."
apt update && apt upgrade -y

# 2. 安装必要依赖
echo ""
echo "[2/7] 安装基础依赖..."
apt install -y curl wget git ca-certificates gnupg lsb-release

# 3. 安装 Node.js
echo ""
echo "[3/7] 安装 Node.js 18.x..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 验证 Node.js 安装
echo "Node.js 版本: $(node --version)"
echo "npm 版本: $(npm --version)"

# 4. 安装 PM2
echo ""
echo "[4/7] 安装 PM2 进程管理器..."
npm install -g pm2

# 5. 配置防火墙
echo ""
echo "[5/7] 配置防火墙..."
if command -v ufw &> /dev/null; then
    ufw allow 8080/tcp
    ufw allow 22/tcp
    echo "已开放端口 8080 和 22"
fi

# 6. 创建应用目录
echo ""
echo "[6/7] 创建应用目录..."
APP_DIR="/opt/meituan-data-viz"
mkdir -p $APP_DIR

# 7. 安装 Nginx (可选)
echo ""
read -p "是否安装 Nginx 作为反向代理? (y/n): " install_nginx
if [[ $install_nginx == "y" || $install_nginx == "Y" ]]; then
    echo "[7/7] 安装 Nginx..."
    apt install -y nginx
    
    # 启用 Nginx
    systemctl enable nginx
    systemctl start nginx
    echo "Nginx 已安装并启动"
fi

echo ""
echo "========================================"
echo "✅ 环境设置完成！"
echo ""
echo "下一步: "
echo "1. 将项目文件上传到 $APP_DIR"
echo "2. 运行 ./deploy/deploy.sh 进行部署"
echo "3. 访问 http://your-server-ip:8080"
echo "========================================"
