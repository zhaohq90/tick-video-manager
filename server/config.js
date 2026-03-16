const path = require('path');
const fs = require('fs-extra');

function getConfig() {
  const isPackaged = process.env.TICK_DATA_PATH !== undefined;
  
  let dataPath, resourcePath;
  
  if (isPackaged) {
    dataPath = process.env.TICK_DATA_PATH;
    resourcePath = process.env.TICK_RESOURCE_PATH;
  } else {
    dataPath = path.join(__dirname, '..', '.server-data');
    resourcePath = path.join(__dirname, '..');
  }
  
  return {
    port: process.env.PORT || 3000,
    isPackaged,
    paths: {
      dataPath,
      sourceData: path.join(resourcePath, 'data', '.appdata'),
      serverData: dataPath,
      trash: path.join(dataPath, 'trash'),
      logs: path.join(dataPath, 'logs'),
      backup: path.join(dataPath, 'backup'),
      database: path.join(dataPath, 'database.db'),
      videos: {
        following: path.join(resourcePath, 'data', '关注'),
        bookmarked: path.join(resourcePath, 'data', '收藏'),
        likes: path.join(resourcePath, 'data', '点赞')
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