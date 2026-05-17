#!/bin/bash
# ==========================================
# 美团智能透视分析工具 - 一键安装脚本
# 适用于: Ubuntu 18.04+ / Debian 10+
# 无Docker依赖
# ==========================================

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

APP_DIR="/opt/meituan-data-viz"
SERVICE_NAME="meituan-data-viz"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  美团智能透视分析工具 - 一键安装${NC}"
echo -e "${BLUE}========================================${NC}"

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}错误: 请使用 sudo 或 root 用户运行此脚本${NC}"
    echo "命令示例: sudo $0"
    exit 1
fi

# 检查当前目录是否是项目根目录
if [ ! -f "backend/server.js" ]; then
    echo -e "${RED}错误: 请在项目根目录运行此脚本${NC}"
    echo "当前目录: $(pwd)"
    exit 1
fi

# 1. 更新系统
echo ""
echo -e "${YELLOW}[1/8] 更新系统包...${NC}"
apt update -y

# 2. 安装基础依赖
echo ""
echo -e "${YELLOW}[2/8] 安装基础工具...${NC}"
apt install -y curl wget git ca-certificates gnupg lsb-release

# 3. 安装 Node.js
echo ""
echo -e "${YELLOW}[3/8] 安装 Node.js 18.x...${NC}"
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
else
    NODE_VER=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VER" -lt 16 ]; then
        echo "当前 Node.js 版本过旧，正在更新..."
        curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
        apt install -y nodejs
    else
        echo "Node.js 已安装: $(node --version)"
    fi
fi

# 4. 安装 PM2
echo ""
echo -e "${YELLOW}[4/8] 安装 PM2 进程管理器...${NC}"
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
else
    echo "PM2 已安装"
fi

# 5. 配置应用目录
echo ""
echo -e "${YELLOW}[5/8] 设置应用目录...${NC}"
mkdir -p $APP_DIR
cp -r ./* $APP_DIR/

# 6. 安装项目依赖
echo ""
echo -e "${YELLOW}[6/8] 安装项目依赖...${NC}"
cd $APP_DIR/backend
npm install --production

# 7. 初始化数据目录
echo ""
echo -e "${YELLOW}[7/8] 初始化数据文件...${NC}"
mkdir -p $APP_DIR/backend/uploads
touch $APP_DIR/backend/db.json

# 设置权限
echo "设置文件权限..."
chown -R $SUDO_USER:$SUDO_USER $APP_DIR 2>/dev/null || chown -R www-data:www-data $APP_DIR
chmod -R 755 $APP_DIR
chmod 644 $APP_DIR/backend/db.json 2>/dev/null || true

# 8. 启动服务
echo ""
echo -e "${YELLOW}[8/8] 启动应用服务...${NC}"
cd $APP_DIR

# 停止旧服务
pm2 delete $SERVICE_NAME 2>/dev/null || true

# 启动新服务
pm2 start "npm start" --name $SERVICE_NAME

# 保存 PM2 配置
pm2 save
pm2 startup 2>/dev/null || true

# 配置防火墙
echo ""
echo -e "${YELLOW}配置防火墙...${NC}"
if command -v ufw &> /dev/null; then
    if ufw status | grep -q "active"; then
        ufw allow 8080/tcp comment 'meituan-data-viz' 2>/dev/null || true
        ufw allow 80/tcp comment 'HTTP' 2>/dev/null || true
        ufw allow 443/tcp comment 'HTTPS' 2>/dev/null || true
        ufw allow 22/tcp comment 'SSH' 2>/dev/null || true
        echo "防火墙已更新"
    fi
fi

# 获取服务器IP
SERVER_IP=$(hostname -I | awk '{print $1}')

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✅ 安装成功！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}访问地址:${NC}"
echo "  http://localhost:8080"
echo "  http://${SERVER_IP}:8080"
echo ""
echo -e "${BLUE}常用管理命令:${NC}"
echo "  查看状态  : pm2 status"
echo "  查看日志  : pm2 logs $SERVICE_NAME"
echo "  重启服务  : pm2 restart $SERVICE_NAME"
echo "  停止服务  : pm2 stop $SERVICE_NAME"
echo "  启动服务  : pm2 start $SERVICE_NAME"
echo ""
echo -e "${BLUE}应用目录:${NC}"
echo "  $APP_DIR"
echo ""
echo -e "${YELLOW}提示: 如需配置域名和 HTTPS，请参考 deploy/README.md${NC}"
echo -e "${GREEN}========================================${NC}"
