#!/bin/bash

cd "$(dirname "$0")"

if ! command -v node &> /dev/null; then
    echo ""
    echo "错误：未检测到 Node.js"
    echo "请访问 https://nodejs.org 下载安装 Node.js"
    echo ""
    read -p "按回车键退出..."
    exit 1
fi

if [ ! -d "server/node_modules" ]; then
    echo ""
    echo "首次运行，正在安装服务端依赖..."
    cd server && npm install
    cd ..
fi

if [ ! -d "client/node_modules" ]; then
    echo ""
    echo "首次运行，正在安装前端依赖..."
    cd client && npm install
    cd ..
fi

if [ ! -d "server/public" ] || [ ! -f "server/public/index.html" ]; then
    echo ""
    echo "正在构建前端..."
    cd client && npm run build
    cd ..
fi

echo ""
echo "正在启动服务器..."
cd server && node index.js