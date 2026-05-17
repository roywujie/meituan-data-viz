# 服务器部署指南 - root@43.136.89.9

## 📋 部署前准备

### 需要的信息
- 服务器IP: `43.136.89.9`
- 用户名: `root`
- 密码: (你需要知道root密码)

---

## 🚀 方式一: 使用 PowerShell 部署 (推荐)

在本地 Windows 电脑上打开 PowerShell，按以下步骤操作：

### 步骤 1: 上传项目文件到服务器

```powershell
# 进入项目目录
cd c:\Users\Administrator\Documents\trae_projects\meituan

# 使用 scp 上传整个项目到服务器
# 注意: 需要输入 root 密码
scp -r ./* root@43.136.89.9:/tmp/meituan/
```

如果提示输入密码，输入 root 用户的密码即可。

### 步骤 2: 连接到服务器

```powershell
# SSH 连接到服务器
ssh root@43.136.89.9
```

### 步骤 3: 在服务器上执行部署

连接成功后，在服务器上执行：

```bash
# 进入项目目录
cd /tmp/meituan

# 给脚本执行权限
chmod +x deploy/*.sh

# 运行一键安装脚本
./deploy/quick-install.sh
```

等待安装完成即可！

---

## 🚀 方式二: 使用 WinSCP + PuTTY 部署

如果你更喜欢图形界面：

### 步骤 1: 使用 WinSCP 上传文件

1. 下载并安装 WinSCP: https://winscp.net/
2. 打开 WinSCP，新建站点：
   - 文件协议: SFTP
   - 主机名: `43.136.89.9`
   - 端口: `22`
   - 用户名: `root`
   - 密码: (输入root密码)
3. 连接成功后，将整个 `meituan` 文件夹拖到服务器的 `/tmp/` 目录

### 步骤 2: 使用 PuTTY 执行部署

1. 下载并安装 PuTTY: https://www.putty.org/
2. 打开 PuTTY，输入：
   - Host Name: `43.136.89.9`
   - Port: `22`
3. 点击 Open，输入用户名 `root` 和密码
4. 连接成功后执行：

```bash
cd /tmp/meituan
chmod +x deploy/*.sh
./deploy/quick-install.sh
```

---

## 🔧 部署完成后

### 访问应用

部署成功后，在浏览器中访问：
```
http://43.136.89.9:8080
```

### 常用管理命令

在服务器上执行以下命令管理应用：

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs meituan-data-viz

# 重启服务
pm2 restart meituan-data-viz

# 停止服务
pm2 stop meituan-data-viz

# 启动服务
pm2 start meituan-data-viz
```

---

## ⚠️ 可能遇到的问题

### 问题 1: SSH 连接被拒绝

```bash
# 检查服务器是否在线
ping 43.136.89.9

# 如果 ping 不通，检查:
# 1. 服务器是否启动
# 2. 安全组是否开放 22 端口
```

### 问题 2: 端口 8080 无法访问

```bash
# 在服务器上检查防火墙
ufw status

# 如果防火墙开启，开放端口
ufw allow 8080/tcp

# 检查服务是否运行
pm2 status

# 检查端口是否被监听
netstat -tlnp | grep 8080
```

### 问题 3: 权限问题

```bash
# 如果遇到权限错误，修复权限
chown -R root:root /opt/meituan-data-viz
chmod -R 755 /opt/meituan-data-viz
```

---

## 📞 需要帮助?

如果部署过程中遇到问题：

1. 查看安装日志输出
2. 查看服务日志: `pm2 logs meituan-data-viz`
3. 检查系统日志: `journalctl -xe`

---

## 🎯 快速命令总结

在本地 PowerShell 执行：

```powershell
# 1. 上传文件
cd c:\Users\Administrator\Documents\trae_projects\meituan
scp -r ./* root@43.136.89.9:/tmp/meituan/

# 2. 连接服务器
ssh root@43.136.89.9

# 3. 在服务器上执行
cd /tmp/meituan
chmod +x deploy/*.sh
./deploy/quick-install.sh
```

完成后访问: http://43.136.89.9:8080
