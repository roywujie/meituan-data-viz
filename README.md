# 美团智能透视分析工具

基于 Web 的数据透视分析平台，支持 Excel/CSV 数据导入、可视化分析和图表生成。

## ✨ 功能特性

- 📊 **数据透视表** - 拖拽式字段配置
- 📈 **多维度图表** - 折线图、柱状图、面积图、散点图、饼图
- 🎨 **曲线颜色配置** - 自定义每条曲线的颜色
- 💾 **方案保存** - 保存和管理分析方案
- 🔍 **多条件筛选** - 支持多个筛选条件叠加
- 📋 **数据矩阵** - 可视化展示数据矩阵
- ⏳ **导入进度条** - 清晰显示数据导入进度
- 🎯 **浅色主题** - 清爽专业的界面设计
- 🚀 **一键部署** - 提供 Ubuntu 完整部署方案

---

## 🚀 快速开始

### 本地开发

```bash
# 安装后端依赖
cd backend
npm install

# 启动服务
npm start

# 访问应用
# 打开浏览器访问 http://localhost:8080
```

### 服务器部署 (Ubuntu)

**⚠️ 重要: 此项目不需要 Docker!**

```bash
# 1. 上传项目到服务器
scp -r ./ user@your-server:/tmp/meituan

# 2. SSH 登录并运行一键安装
ssh user@your-server
cd /tmp/meituan
sudo chmod +x deploy/*.sh
sudo ./deploy/quick-install.sh
```

就这么简单！部署完成后访问 `http://your-server-ip:8080`

详细部署文档请查看: [deploy/README.md](./deploy/README.md)

---

## 📁 项目结构

```
meituan/
├── backend/              # 后端服务
│   ├── server.js        # 主服务文件
│   ├── package.json     # 依赖配置
│   ├── db.json          # 数据库文件 (自动生成)
│   └── uploads/         # 上传文件目录
├── frontend/            # 前端应用
│   ├── index.html       # 主页面
│   └── libs/            # 第三方库 (ECharts, XLSX, VTable)
├── deploy/              # 部署文件
│   ├── quick-install.sh # 一键安装脚本
│   ├── nginx.conf       # Nginx 配置
│   └── README.md        # 部署文档
├── test_data.csv        # 测试数据
└── README.md            # 本文件
```

---

## 🛠️ 技术栈

| 组件 | 技术 |
|-----|------|
| 前端 | HTML5, CSS3, JavaScript ES6+ |
| 图表 | ECharts 5.x |
| 表格 | VTable (VisActor) |
| Excel解析 | SheetJS (xlsx) |
| 后端 | Node.js, Express.js |
| 数据库 | LowDB (JSON文件存储) |
| 进程管理 | PM2 |
| 部署环境 | Ubuntu 18.04+ |

---

## 📊 服务器资源建议

| 用户规模 | CPU | 内存 | 存储 |
|---------|-----|------|------|
| 个人/小团队 | 1核 | 1GB | 10GB |
| 中型团队 | 2核 | 2GB | 20GB |
| 企业级 | 4核+ | 4GB+ | 50GB+ |

---

## 🔧 API 接口

| 接口 | 方法 | 说明 |
|-----|------|------|
| `/` | GET | 首页 |
| `/api/task` | POST | 创建任务 |
| `/api/task/:taskId` | GET | 获取任务详情 |
| `/api/data/:taskId` | GET | 获取分页数据 |
| `/api/schemes` | GET | 获取方案列表 |
| `/api/schemes` | POST | 保存方案 |
| `/api/schemes/:id` | DELETE | 删除方案 |

---

## 📝 使用说明

1. **导入数据** - 点击"📂 导入Excel"按钮，上传 Excel 或 CSV 文件
2. **配置字段** - 将左侧字段拖拽到筛选、行、列、值区域
3. **查看数据** - 数据透视表自动生成
4. **生成图表** - 点击"📈 生成图表"按钮查看可视化效果
5. **配置样式** - 在图表配置区自定义颜色、类型等
6. **保存方案** - 保存当前配置以便后续复用

---

## 🔐 安全建议

1. **HTTPS**: 生产环境务必配置 HTTPS
2. **防火墙**: 只开放必要端口 (22, 80, 443, 8080)
3. **备份**: 配置定期数据备份
4. **更新**: 保持系统和依赖包更新
5. **日志**: 定期检查访问和错误日志

---

## 🐛 问题反馈

如遇到问题，请查看：
1. 部署文档: [deploy/README.md](./deploy/README.md)
2. PM2 日志: `pm2 logs meituan-data-viz`
3. 应用日志: 查看浏览器控制台

---

## 📄 许可证

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
