const { app, BrowserWindow, shell, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let userSelectedDataPath = null;

function findDataDirectory() {
  if (userSelectedDataPath) {
    return userSelectedDataPath;
  }

  const possiblePaths = [
    path.join(path.dirname(app.getPath('exe')), 'data'),
    path.join(path.dirname(app.getPath('exe')), '..', 'data'),
  ];

  if (app.isPackaged) {
    possiblePaths.push(
      path.join(process.resourcesPath, 'data')
    );
  } else {
    possiblePaths.push(
      path.join(__dirname, '..', 'data')
    );
  }

  for (const dataPath of possiblePaths) {
    const appDataPath = path.join(dataPath, '.appdata');
    if (fs.existsSync(appDataPath)) {
      return dataPath;
    }
  }

  return null;
}

function getAppDataPath() {
  return path.join(app.getPath('userData'), 'app-data');
}

function getResourcePath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'server');
  }
  return path.join(__dirname, '..', 'server');
}

function ensureDirSync(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

async function ensureAppDirectories(appDataPath) {
  const dirs = [
    appDataPath,
    path.join(appDataPath, 'backup'),
    path.join(appDataPath, 'logs'),
    path.join(appDataPath, 'logs', 'sync'),
    path.join(appDataPath, 'trash'),
    path.join(appDataPath, 'trash', '.metadata')
  ];
  
  for (const dir of dirs) {
    ensureDirSync(dir);
  }
}

async function selectDataDirectory() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择数据目录',
    message: '请选择包含视频数据的 data 目录',
    properties: ['openDirectory']
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const selectedPath = result.filePaths[0];
  const appDataPath = path.join(selectedPath, '.appdata');
  
  if (!fs.existsSync(appDataPath)) {
    dialog.showErrorBox('错误', '所选目录不是有效的数据目录\n请选择包含 .appdata 文件夹的 data 目录');
    return null;
  }

  return selectedPath;
}

function startServer(dataPath, appDataPath) {
  return new Promise((resolve, reject) => {
    const serverPath = getResourcePath();
    
    process.env.TICK_DATA_PATH = appDataPath;
    process.env.TICK_RESOURCE_PATH = dataPath;
    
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
    }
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
        {
          label: '选择数据目录',
          click: async () => {
            const dataPath = await selectDataDirectory();
            if (dataPath) {
              userSelectedDataPath = dataPath;
              dialog.showMessageBox(mainWindow, {
                type: 'info',
                message: '数据目录已更新',
                detail: '请重启应用以应用新的数据目录'
              });
            }
          }
        },
        { type: 'separator' },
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
          label: '打开应用数据目录',
          click: () => {
            shell.openPath(getAppDataPath());
          }
        },
        { type: 'separator' },
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于',
              message: '抖珍藏视频管理',
              detail: '版本: 1.0.0\n\n本地视频管理工具\n\n数据目录: ' + (findDataDirectory() || '未选择')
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
  createWindow();

  let dataPath = findDataDirectory();
  
  if (!dataPath) {
    const result = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: ['选择目录', '退出'],
      defaultId: 0,
      title: '数据目录未找到',
      message: '未找到视频数据目录',
      detail: '请选择包含 .appdata 文件夹的 data 目录\n\n通常该目录位于抖珍藏插件下载位置'
    });

    if (result.response === 0) {
      dataPath = await selectDataDirectory();
      if (dataPath) {
        userSelectedDataPath = dataPath;
      }
    }

    if (!dataPath) {
      app.quit();
      return;
    }
  }

  try {
    const appDataPath = getAppDataPath();
    await ensureAppDirectories(appDataPath);
    await startServer(dataPath, appDataPath);
  } catch (err) {
    console.error('启动失败:', err);
    dialog.showErrorBox('启动失败', err.message);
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