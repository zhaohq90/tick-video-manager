# 抖珍藏 - 本地视频库

一个用于浏览本地已下载抖音视频的桌面应用，支持视频管理、数据备份和应用打包。

## 项目简介

本项目是「抖珍藏」浏览器插件的本地数据浏览页面，用于离线查看已下载的抖音视频内容。所有数据均存储在本地，无需联网即可使用。

## 项目总结

- 架构：`Electron(桌面壳) + Express(内置服务) + React(Vite) + SQLite`
- 运行方式：启动桌面应用时自动拉起内置 `server`，不需要手动启动服务
- 数据策略：源视频/图片资源在 `data/`，应用数据库和日志写入 `data/.appdata/app-data/`（便携模式）
- 可调试性：支持菜单打开 DevTools，也支持 `--debug` / `TICK_DEVTOOLS=1` 自动打开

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
- **桌面应用**：打包成 Mac/Windows 可执行文件

## 目录结构

```
tick/
├── electron/           # Electron 主进程
│   ├── main.js         # 主进程入口，数据目录选择逻辑
│   └── preload.js      # 预加载脚本
├── server/             # 后端服务
│   ├── config.js       # 配置文件，支持环境变量
│   ├── services/       # 业务逻辑
│   │   └── dataService.js  # SQLite 集成、备份恢复
│   ├── routes/         # API 路由
│   │   └── backup.js   # 备份 API
│   └── utils/          # 工具类
│       └── logger.js   # 日志工具
├── client/             # 前端代码
├── data/               # 源数据目录（只读）
│   ├── .appdata/       # 应用初始数据
│   ├── 关注/           # 关注作者的视频和封面
│   ├── 收藏/           # 收藏视频和封面
│   └── 点赞/           # 点赞视频和封面
├── logs/               # 日志文件目录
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

说明：打包后的应用已内置 `server`，正常使用时不需要额外手动启动 `server/index.js`。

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
# 打包 Mac 版本（arm64）
npm run build:mac

# 打包 Windows 版本（x64）
npm run build:win

# 打包所有平台
npm run build:all
```

说明：打包命令会先自动重建 `server` 里的 `better-sqlite3` 原生模块到当前 Electron 版本，避免出现 `NODE_MODULE_VERSION` 不匹配导致应用启动失败。

### 打包产物路径

打包完成后，输出文件位于 `dist/`：

- macOS 安装包：`dist/抖珍藏视频管理-x.x.x-arm64.dmg`
- macOS 应用目录：`dist/mac-arm64/抖珍藏视频管理.app`
- Windows 安装包：`dist/抖珍藏视频管理 Setup x.x.x.exe`

说明：

- `.dmg` 用于分发安装
- `.app` 可直接双击运行（不必先安装 dmg）

## 数据存储

### 打包后的应用数据存储位置

- **便携模式（推荐）**：当 `xxx.app` 与 `data/` 同级时，数据库与运行数据存到 `data/.appdata/app-data/`
- **兜底模式**：若未找到可用 `data` 目录，才使用系统用户目录（如 `~/Library/Application Support/tick-video-manager/`）

### 便携版目录结构（推荐）

将 `.app` 与 `data` 放在同一目录，可整体复制到任意位置运行：

```text
你的目录/
├── 抖珍藏视频管理.app
└── data/
    ├── 关注/
    ├── 收藏/
    ├── 点赞/
    └── .appdata/
        ├── db_videos.js ...
        └── app-data/
            ├── database.db
            ├── backup/
            └── logs/
```

### 数据目录结构

```text
data/
└── .appdata/
    ├── db_videos.js ...        # 原始数据
    └── app-data/
        ├── database.db         # SQLite 数据库（删除记录、备份记录等）
        ├── backup/             # 数据库备份目录
        └── logs/               # 日志目录
```

### 数据备份与恢复

开发模式下可通过 API 进行数据库备份：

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
- **桌面应用**: Electron + electron-builder

## 开发记录

### 项目目标

为抖珍藏本地视频库添加完整的视频管理功能，并打包成可执行应用：
1. 视频播放和管理功能
2. SQLite 数据库集成，支持删除记录和备份恢复
3. Electron 打包支持 Mac 和 Windows
4. 数据库独立存储，应用与数据分离

### 开发约束

- 不修改源文件和页面，全部在新服务中写代码
- 源数据只读，新服务维护独立数据副本
- 删除采用逻辑删除，数据存 SQLite
- 日志文件放在项目根目录 logs/ 下
- 打包时视频数据不打包，启动时让用户选择数据目录

### 已解决问题

1. **Electron 打包原生模块问题**
   - 问题：`better-sqlite3` 是原生模块，不能打包进 `app.asar`
   - 解决：将 server 目录放到 `extraResources` 中，打包到 `Resources/server/`

2. **fs-extra 打包问题**
   - 问题：`fs-extra` 在 electron/main.js 中使用会报错
   - 解决：使用原生 `fs` 模块替代

3. **FollowingView 刷新问题**
   - 问题：使用 `key` 属性会导致组件完全重新挂载
   - 解决：使用 `refreshKey` prop 配合 useEffect 监听变化触发刷新

4. **回收站缩略图问题**
   - 问题：封面路径需要根据视频分类动态生成
   - 解决：根据 category 字段动态构建路径
     - following → `/data/关注/${authorId}/封面/${id}.jpg`
     - bookmarked → `/data/收藏/封面/${id}.jpg`
     - likes → `/data/点赞/封面/${id}.jpg`

### 已完成功能

- ✅ 视频播放弹窗组件
- ✅ 键盘导航（上/下键切换，Esc 关闭）
- ✅ 管理模式切换
- ✅ SQLite 数据库集成
- ✅ 删除视频时保存元数据
- ✅ 刷新数据跳过已删除视频
- ✅ 日志系统（刷新日志、操作日志）
- ✅ FollowingView 删除后刷新
- ✅ 回收站缩略图显示
- ✅ Electron 打包支持
- ✅ 数据库备份和恢复 API
- ✅ 启动时选择数据目录
- ✅ Mac arm64 打包成功（112MB）

### 待完成任务

1. **Windows 打包测试** - 需要在 Windows 环境测试 `npm run build:win`
2. **应用图标** - 当前使用默认 Electron 图标
3. **代码签名** - Mac 需要开发者证书签名

### 关键代码说明

**Electron 主进程路径处理** (`electron/main.js`):
```javascript
function getResourcePath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'server');
  }
  return path.join(__dirname, '..', 'server');
}
```

**打包配置** (`package.json`):
```json
"extraResources": [
  { "from": "server", "to": "server", "filter": ["**/*"] },
  { "from": "data/.appdata", "to": "data/.appdata", "filter": ["**/*"] }
]
```

## 注意事项

- 请勿将本项目放置于优盘、云盘同步文件夹或 iCloud 同步目录
- macOS 用户请勿放置于"桌面"或"文稿"文件夹（可能触发 iCloud 同步）
- 建议定期备份数据库文件
- 打包时视频数据不会打包进应用，首次启动需要选择数据目录
- 打包后的应用会自动选择一个可用的本地端口启动内置服务，避免与机器上已占用的 `3000` 端口冲突
- 如需调试打包应用，可通过菜单 `视图 -> 开发者工具`（快捷键 `CmdOrCtrl+Alt+I`）打开控制台和网络面板；也可用 `TICK_DEVTOOLS=1` 或 `--debug` 启动时自动打开 DevTools

## 许可证

本项目仅供个人学习和使用。
