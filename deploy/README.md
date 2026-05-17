# 部署指南 - Ubuntu 服务器 (无Docker)

## 🚀 快速开始 - 一键安装 (推荐)

这是最简单的部署方式，一条命令完成所有配置！

```bash
# 1. 上传项目到服务器
# 在本地电脑执行:
scp -r ./ user@your-server-ip:/tmp/meituan

# 2. SSH 登录服务器
ssh user@your-server-ip

# 3. 运行一键安装脚本
cd /tmp/meituan
sudo chmod +x deploy/*.sh
sudo ./deploy/quick-install.sh
```

就这么简单！安装完成后，访问 `http://your-server-ip:8080` 即可使用！

---

## 📋 详细部署步骤

### 前置要求
- Ubuntu 18.04 或更高版本
- 至少 1GB 内存
- 具有 sudo 权限

### 方式一: 一键安装 (最推荐)

```bash
# 进入项目目录
cd /path/to/meituan

# 运行一键安装
sudo chmod +x deploy/quick-install.sh
sudo ./deploy/quick-install.sh
```

### 方式二: 分步手动安装

如果你想了解每个步骤：

```bash
# 1. 更新系统
sudo apt update && sudo apt upgrade -y

# 2. 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -
sudo apt install -y nodejs

# 3. 安装 PM2
sudo npm install -g pm2

# 4. 创建应用目录
sudo mkdir -p /opt/meituan-data-viz
sudo chown -R $USER:$USER /opt/meituan-data-viz

# 5. 复制项目文件
cp -r ./ /opt/meituan-data-viz/
cd /opt/meituan-data-viz

# 6. 安装依赖
cd backend
npm install --production

# 7. 初始化数据目录
mkdir -p uploads
touch db.json

# 8. 启动服务
cd /opt/meituan-data-viz
pm2 start "npm start" --name meituan-data-viz
pm2 save
pm2 startup
```

---

## 🔧 日常管理

### PM2 服务管理

```bash
# 查看所有服务状态
pm2 status

# 查看应用日志
pm2 logs meituan-data-viz

# 实时监控
pm2 monit

# 重启服务
pm2 restart meituan-data-viz

# 停止服务
pm2 stop meituan-data-viz

# 启动服务
pm2 start meituan-data-viz

# 删除服务
pm2 delete meituan-data-viz
```

### 应用更新

```bash
# 1. 停止服务
pm2 stop meituan-data-viz

# 2. 备份数据 (可选但推荐)
cp /opt/meituan-data-viz/backend/db.json ~/db_backup_$(date +%Y%m%d).json

# 3. 更新代码
cd /opt/meituan-data-viz
git pull  # 或重新上传文件

# 4. 重新安装依赖 (如有变化)
cd backend
npm install --production

# 5. 启动服务
pm2 start meituan-data-viz
```

---

## 🌐 配置 Nginx 反向代理 (可选但推荐)

如果需要用域名访问或配置 HTTPS：

```bash
# 1. 安装 Nginx
sudo apt install -y nginx

# 2. 复制配置文件
sudo cp deploy/nginx.conf /etc/nginx/sites-available/meituan-data-viz

# 3. 编辑配置，修改域名
sudo nano /etc/nginx/sites-available/meituan-data-viz
# 把 server_name 改为你的域名或IP

# 4. 启用配置
sudo ln -s /etc/nginx/sites-available/meituan-data-viz /etc/nginx/sites-enabled/

# 5. 测试配置
sudo nginx -t

# 6. 重启 Nginx
sudo systemctl restart nginx
```

### 配置 HTTPS (Let's Encrypt)

```bash
# 1. 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 2. 获取证书 (替换为你的域名)
sudo certbot --nginx -d your-domain.com

# 3. 按提示操作即可，Certbot 会自动配置 HTTPS

# 4. 测试自动续期
sudo certbot renew --dry-run
```

---

## 💾 数据备份

### 自动备份脚本

创建定期备份脚本：

```bash
sudo nano /opt/meituan-data-viz/backup.sh
```

写入以下内容：

```bash
#!/bin/bash
BACKUP_DIR="/opt/meituan-data-viz/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份数据库
cp /opt/meituan-data-viz/backend/db.json $BACKUP_DIR/db_$DATE.json

# 保留最近 7 天的备份
find $BACKUP_DIR -name "db_*.json" -mtime +7 -delete

echo "备份完成: db_$DATE.json"
```

设置定时任务：

```bash
# 给脚本执行权限
sudo chmod +x /opt/meituan-data-viz/backup.sh

# 编辑 crontab
sudo crontab -e

# 添加以下行 (每天凌晨 2 点备份)
0 2 * * * /opt/meituan-data-viz/backup.sh >> /var/log/meituan-backup.log 2>&1
```

---

## 🛠️ 故障排查

### 服务无法启动

```bash
# 1. 查看详细日志
pm2 logs meituan-data-viz --lines 100

# 2. 检查端口是否被占用
sudo netstat -tlnp | grep 8080
# 或
sudo ss -tlnp | grep 8080

# 3. 检查 Node.js 是否正常
node --version
npm --version

# 4. 手动测试启动
cd /opt/meituan-data-viz/backend
npm start
```

### 权限问题

```bash
# 修复目录权限
sudo chown -R $USER:$USER /opt/meituan-data-viz
sudo chmod -R 755 /opt/meituan-data-viz

# 如果用 www-data 用户
sudo chown -R www-data:www-data /opt/meituan-data-viz
```

### 防火墙问题

```bash
# 检查防火墙状态
sudo ufw status

# 开放端口
sudo ufw allow 8080/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
```

---

## 📁 目录结构

```
/opt/meituan-data-viz/
├── backend/
│   ├── server.js          # 服务入口
│   ├── db.json            # 数据库文件 (LowDB)
│   ├── uploads/           # 上传文件目录
│   ├── package.json
│   └── ...
├── frontend/
│   ├── index.html         # 主页面
│   ├── libs/              # 第三方库
│   └── ...
├── deploy/                # 部署文件
│   ├── quick-install.sh   # 一键安装脚本
│   ├── nginx.conf         # Nginx 配置
│   └── README.md
└── backups/               # 备份目录 (自动创建)
```

---

## 📊 服务器资源建议

| 用户规模 | CPU | 内存 | 存储 |
|---------|-----|------|------|
| 个人/小团队 | 1核 | 1GB | 10GB |
| 中型团队 | 2核 | 2GB | 20GB |
| 企业级 | 4核+ | 4GB+ | 50GB+ |

---

## 🔐 安全建议

1. **更新系统**: 定期运行 `sudo apt update && sudo apt upgrade -y`
2. **防火墙**: 确保只开放必要端口 (22, 80, 443, 8080)
3. **HTTPS**: 生产环境务必使用 HTTPS
4. **备份**: 配置定期数据备份
5. **日志**: 定期检查访问和错误日志
6. **SSH**: 使用 SSH Key 登录，禁用密码登录

---

## 🆘 获取帮助

如遇到问题：
1. 查看 PM2 日志: `pm2 logs meituan-data-viz`
2. 检查系统日志: `sudo journalctl -u nginx -n 50`
3. 查看 Nginx 日志: `sudo tail -f /var/log/nginx/error.log`

---

## 📞 快速命令速查

| 操作 | 命令 |
|-----|------|
| 查看状态 | `pm2 status` |
| 查看日志 | `pm2 logs meituan-data-viz` |
| 重启服务 | `pm2 restart meituan-data-viz` |
| 停止服务 | `pm2 stop meituan-data-viz` |
| 启动服务 | `pm2 start meituan-data-viz` |
| 监控面板 | `pm2 monit` |
| Nginx 状态 | `sudo systemctl status nginx` |
| Nginx 重启 | `sudo systemctl restart nginx` |
| 防火墙状态 | `sudo ufw status` |
