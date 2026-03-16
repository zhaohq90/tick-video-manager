const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs-extra');

let mainWindow = null;
let serverProcess = null;

function getAppDataPath() {
  const appName = 'tick-video-manager';
  let dataPath;
  
  if (process.platform === 'darwin') {
    dataPath = path.join(app.getPath('userData'), 'data');
  } else if (process.platform === 'win32') {
    dataPath = path.join(app.getPath('userData'), 'data');
  } else {
    dataPath = path.join(app.getPath('userData'), 'data');
  }
  
  return dataPath;
}

function getResourcePath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'server');
  }
  return path.join(__dirname, '..', 'server');
}

async function ensureDirectories() {
  const dataPath = getAppDataPath();
  const dirs = [
    dataPath,
    path.join(dataPath, 'backup'),
    path.join(dataPath, 'logs'),
    path.join(dataPath, 'logs', 'sync'),
    path.join(dataPath, 'trash'),
    path.join(dataPath, 'trash', '.metadata')
  ];
  
  for (const dir of dirs) {
    await fs.ensureDir(dir);
  }
  
  return dataPath;
}

function startServer(dataPath) {
  return new Promise((resolve, reject) => {
    const serverPath = getResourcePath();
    const resourcePath = path.dirname(serverPath);
    
    process.env.TICK_DATA_PATH = dataPath;
    process.env.TICK_RESOURCE_PATH = resourcePath;
    
    const indexPath = path.join(serverPath, 'index.js');
    
    try {
      require(indexPath);
      setTimeout(() => resolve(3000), 1000);
    } catch (err) {
      reject(err);
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: '抖珍藏视频管理',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(getResourcePath(), 'public', 'icon.png')
  });

  mainWindow.loadURL('http://localhost:3000');

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const menuTemplate = [
    {
      label: '文件',
      submenu: [
        { role: 'quit', label: '退出' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '刷新' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '重置缩放' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '数据目录',
          click: () => {
            shell.openPath(getAppDataPath());
          }
        },
        { type: 'separator' },
        {
          label: '关于',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于',
              message: '抖珍藏视频管理',
              detail: '版本: 1.0.0\n\n本地视频管理工具'
            });
          }
        }
      ]
    }
  ];

  if (process.platform === 'darwin') {
    menuTemplate.unshift({
      label: app.getName(),
      submenu: [
        { role: 'about', label: '关于' },
        { type: 'separator' },
        { role: 'services', label: '服务' },
        { type: 'separator' },
        { role: 'hide', label: '隐藏' },
        { role: 'hideOthers', label: '隐藏其他' },
        { role: 'unhide', label: '显示全部' },
        { type: 'separator' },
        { role: 'quit', label: '退出' }
      ]
    });
  }

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(async () => {
  try {
    const dataPath = await ensureDirectories();
    await startServer(dataPath);
    createWindow();
  } catch (err) {
    console.error('启动失败:', err);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (mainWindow) {
    mainWindow.removeAllListeners('close');
    mainWindow.close();
  }
});