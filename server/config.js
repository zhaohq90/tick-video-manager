const path = require('path');
const fs = require('fs-extra');

function getConfig() {
  const isPackaged = process.env.TICK_DATA_PATH !== undefined;
  
  let appDataPath, dataPath;
  
  if (isPackaged) {
    appDataPath = process.env.TICK_DATA_PATH;
    dataPath = process.env.TICK_RESOURCE_PATH;
  } else {
    appDataPath = path.join(__dirname, '..', '.server-data');
    dataPath = path.join(__dirname, '..');
  }
  
  return {
    port: process.env.PORT || 3000,
    isPackaged,
    paths: {
      appDataPath,
      dataPath,
      sourceData: path.join(dataPath, 'data', '.appdata'),
      serverData: appDataPath,
      trash: path.join(appDataPath, 'trash'),
      logs: path.join(appDataPath, 'logs'),
      backup: path.join(appDataPath, 'backup'),
      database: path.join(appDataPath, 'database.db'),
      videos: {
        following: path.join(dataPath, 'data', '关注'),
        bookmarked: path.join(dataPath, 'data', '收藏'),
        likes: path.join(dataPath, 'data', '点赞')
      }
    },
    categories: {
      following: '关注',
      bookmarked: '收藏',
      likes: '点赞'
    },
    autoOpenBrowser: !isPackaged
  };
}

module.exports = getConfig();