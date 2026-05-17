#!/bin/bash
# ==========================================
# 应用部署脚本
# ==========================================

set -e

APP_DIR="/opt/meituan-data-viz"
SERVICE_NAME="meituan-data-viz"

echo "========================================"
echo "美团智能透视分析工具 - 部署脚本"
echo "========================================"

# 检查目录是否存在
if [ ! -d "$APP_DIR" ]; then
    echo "错误: 应用目录 $APP_DIR 不存在"
    echo "请先运行 setup.sh 或手动创建目录"
    exit 1
fi

# 检查当前目录是否有项目文件
if [ ! -f "package.json" ]; then
    echo "错误: 请在项目根目录运行此脚本"
    exit 1
fi

# 1. 复制文件
echo ""
echo "[1/6] 复制项目文件..."
cp -r ./* $APP_DIR/
cd $APP_DIR

# 2. 安装后端依赖
echo ""
echo "[2/6] 安装后端依赖..."
cd backend
npm install --production

# 3. 初始化数据库目录
echo ""
echo "[3/6] 初始化数据目录..."
mkdir -p uploads
touch db.json
chmod 755 uploads
chmod 644 db.json

# 4. 停止旧服务
echo ""
echo "[4/6] 停止旧服务..."
pm2 delete $SERVICE_NAME 2>/dev/null || true

# 5. 启动服务
echo ""
echo "[5/6] 启动应用服务..."
cd $APP_DIR
pm2 start "npm start" --name $SERVICE_NAME

# 6. 保存 PM2 配置
echo ""
echo "[6/6] 保存 PM2 配置..."
pm2 save
pm2 startup 2>/dev/null || true

echo ""
echo "========================================"
echo "✅ 部署成功！"
echo ""
echo "服务信息:"
echo "  - 应用名称: $SERVICE_NAME"
echo "  - 服务状态: $(pm2 describe $SERVICE_NAME | grep status || echo "running")"
echo "  - 访问地址: http://localhost:8080"
echo ""
echo "常用命令:"
echo "  - 查看日志: pm2 logs $SERVICE_NAME"
echo "  - 重启服务: pm2 restart $SERVICE_NAME"
echo "  - 停止服务: pm2 stop $SERVICE_NAME"
echo "  - 查看状态: pm2 status"
echo "========================================"
