# 美团智能透视分析工具 - Windows 部署脚本
# 用于从 Windows 电脑部署到 Ubuntu 服务器

param(
    [string]$ServerIP = "43.136.89.9",
    [string]$User = "root",
    [string]$RemotePath = "/tmp/meituan"
)

Write-Host "========================================" -ForegroundColor Blue
Write-Host "  美团智能透视分析工具 - 远程部署" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

# 检查项目目录
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Split-Path -Parent $ProjectDir

Write-Host "[信息] 项目目录: $ProjectDir" -ForegroundColor Cyan

# 检查必要文件
if (-not (Test-Path "$ProjectDir\backend\server.js")) {
    Write-Host "[错误] 未找到项目文件，请确认在正确的目录运行此脚本" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[步骤 1/3] 上传项目文件到服务器..." -ForegroundColor Yellow
Write-Host "服务器: $User@$ServerIP" -ForegroundColor Cyan
Write-Host "目标路径: $RemotePath" -ForegroundColor Cyan
Write-Host ""

# 创建远程目录
Write-Host "创建远程目录..." -ForegroundColor Gray
ssh ${User}@${ServerIP} "mkdir -p $RemotePath"

# 上传文件
Write-Host "上传文件中... (这可能需要几分钟)" -ForegroundColor Gray
scp -r "$ProjectDir\*" "${User}@${ServerIP}:${RemotePath}/"

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[错误] 文件上传失败，请检查:" -ForegroundColor Red
    Write-Host "  1. 服务器地址是否正确" -ForegroundColor Red
    Write-Host "  2. 用户名和密码是否正确" -ForegroundColor Red
    Write-Host "  3. 网络连接是否正常" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[步骤 2/3] 在服务器上执行部署脚本..." -ForegroundColor Yellow
Write-Host ""

# 执行远程部署
$DeployScript = @"
cd $RemotePath &&
chmod +x deploy/*.sh &&
./deploy/quick-install.sh
"@

ssh ${User}@${ServerIP} $DeployScript

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[错误] 部署脚本执行失败" -ForegroundColor Red
    Write-Host "请查看上方错误信息" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✅ 部署成功！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "访问地址:" -ForegroundColor Cyan
Write-Host "  http://${ServerIP}:8080" -ForegroundColor White
Write-Host ""
Write-Host "管理命令 (SSH到服务器后执行):" -ForegroundColor Cyan
Write-Host "  查看状态: pm2 status" -ForegroundColor White
Write-Host "  查看日志: pm2 logs meituan-data-viz" -ForegroundColor White
Write-Host "  重启服务: pm2 restart meituan-data-viz" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Blue
