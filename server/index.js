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

const dataRoot = config.paths.dataRoot;
app.use('/data', express.static(dataRoot));

const publicPath = config.isPackaged 
  ? path.join(__dirname, 'public')
  : path.join(__dirname, 'public');
app.use(express.static(publicPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

async function start(options = {}) {
  const port = options.port ?? config.port;
  const autoOpenBrowser = options.autoOpenBrowser ?? config.autoOpenBrowser;

  console.log('正在初始化数据...');
  await dataService.init();

  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      const actualPort = server.address().port;

      console.log(`\n=================================`);
      console.log(`  抖珍藏视频管理服务已启动`);
      console.log(`  地址: http://localhost:${actualPort}`);
      console.log(`=================================\n`);

      if (autoOpenBrowser) {
        const { exec } = require('child_process');
        const url = `http://localhost:${actualPort}`;

        const platform = process.platform;
        if (platform === 'darwin') {
          exec(`open ${url}`);
        } else if (platform === 'win32') {
          exec(`start ${url}`);
        }
      }

      resolve({ app, server, port: actualPort });
    });

    server.once('error', (error) => {
      reject(error);
    });
  });
}

module.exports = { app, start };

if (require.main === module) {
  start().catch((error) => {
    console.error('启动失败:', error.message);
    process.exit(1);
  });
}
