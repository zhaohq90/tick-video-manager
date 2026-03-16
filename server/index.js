const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const dataService = require('./services/dataService');
const apiRoutes = require('./routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

const dataPath = config.isPackaged 
  ? config.paths.sourceData.replace('/.appdata', '')
  : path.join(__dirname, '../data');
app.use('/data', express.static(dataPath));

const publicPath = config.isPackaged 
  ? path.join(__dirname, 'public')
  : path.join(__dirname, 'public');
app.use(express.static(publicPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

const PORT = config.port;

async function start() {
  try {
    console.log('正在初始化数据...');
    await dataService.init();

    app.listen(PORT, () => {
      console.log(`\n=================================`);
      console.log(`  抖珍藏视频管理服务已启动`);
      console.log(`  地址: http://localhost:${PORT}`);
      console.log(`=================================\n`);

      if (config.autoOpenBrowser) {
        const { exec } = require('child_process');
        const url = `http://localhost:${PORT}`;

        const platform = process.platform;
        if (platform === 'darwin') {
          exec(`open ${url}`);
        } else if (platform === 'win32') {
          exec(`start ${url}`);
        }
      }
    });
  } catch (e) {
    console.error('启动失败:', e.message);
    process.exit(1);
  }
}

start();