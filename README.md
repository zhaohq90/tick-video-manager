# 抖珍藏 - 本地视频库

一个用于浏览本地已下载抖音视频的网页应用。

## 项目简介

本项目是「抖珍藏」浏览器插件的本地数据浏览页面，用于离线查看已下载的抖音视频内容。所有数据均存储在本地，无需联网即可使用。

## 功能特性

- **视频浏览**：查看已下载的视频列表，支持缩略图预览
- **视频播放**：点击缩略图弹窗播放，支持键盘上下键切换
- **收藏管理**：浏览收藏的视频作品
- **点赞记录**：查看已点赞的视频
- **关注列表**：按作者分类浏览关注的账号视频
- **搜索功能**：支持关键词搜索视频和作者
- **排序功能**：按点赞数、发布日期、作者等维度排序
- **管理模式**：批量删除、恢复视频
- **数据刷新**：从源数据重新构建，自动跳过已删除视频
- **数据备份**：支持数据库备份和恢复

## 目录结构

```
tick/
├── electron/           # Electron 主进程
├── server/             # 后端服务
├── client/             # 前端代码
├── data/               # 源数据目录
│   ├── .appdata/       # 应用数据
│   ├── 关注/           # 关注作者的视频和封面
│   ├── 收藏/           # 收藏视频和封面
│   └── 点赞/           # 点赞视频和封面
└── dist/               # 打包输出目录
```

## 开发运行

```bash
# 安装依赖
npm install

# 启动开发服务
cd server && npm start

# 或使用 Electron 启动
npm start
```

## 打包应用

### 准备工作

1. 准备应用图标（可选）：
   - Mac: `electron/icons/icon.icns` (1024x1024)
   - Windows: `electron/icons/icon.ico` (256x256)

2. 安装依赖并构建前端：
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install && npm run build
   ```

### 打包命令

```bash
# 打包 Mac 版本
npm run build:mac

# 打包 Windows 版本
npm run build:win

# 打包所有平台
npm run build:all
```

打包完成后，输出文件位于 `dist/` 目录：
- Mac: `抖珍藏视频管理-x.x.x.dmg` 和 `.zip`
- Windows: `抖珍藏视频管理 Setup x.x.x.exe` 和便携版

## 数据存储

打包后的应用数据存储位置：

- **macOS**: `~/Library/Application Support/tick-video-manager/data/`
- **Windows**: `%APPDATA%/tick-video-manager/data/`

数据目录结构：
```
data/
├── database.db        # SQLite 数据库（删除记录、备份记录等）
├── backup/            # 数据库备份目录
├── logs/              # 日志文件
└── trash/             # 回收站数据
```

### 数据备份与恢复

通过 API 进行数据库备份：

```bash
# 创建备份
curl -X POST http://localhost:3000/api/backup -H "Content-Type: application/json" -d '{"description":"备份说明"}'

# 查看备份列表
curl http://localhost:3000/api/backup

# 恢复备份
curl -X POST http://localhost:3000/api/backup/backup_xxx.db/restore
```

也可以直接复制 `database.db` 文件进行备份，需要恢复时覆盖即可。

## 技术栈

- **前端**: React + Vite
- **后端**: Express + Node.js
- **数据库**: SQLite (better-sqlite3)
- **桌面应用**: Electron

## 注意事项

- 请勿将本项目放置于优盘、云盘同步文件夹或 iCloud 同步目录
- macOS 用户请勿放置于"桌面"或"文稿"文件夹（可能触发 iCloud 同步）
- 建议定期备份数据库文件

## 许可证

本项目仅供个人学习和使用。