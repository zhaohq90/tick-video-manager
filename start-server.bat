@echo off
chcp 65001 >nul
cd /d %~dp0

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo 错误：未检测到 Node.js
    echo 请访问 https://nodejs.org 下载安装 Node.js
    echo.
    pause
    exit /b 1
)

if not exist "server\node_modules" (
    echo.
    echo 首次运行，正在安装服务端依赖...
    cd server
    call npm install
    cd ..
)

if not exist "client\node_modules" (
    echo.
    echo 首次运行，正在安装前端依赖...
    cd client
    call npm install
    cd ..
)

if not exist "server\public\index.html" (
    echo.
    echo 正在构建前端...
    cd client
    call npm run build
    cd ..
)

echo.
echo 正在启动服务器...
cd server
node index.js

pause