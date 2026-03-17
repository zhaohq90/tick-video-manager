const path = require('path');
const fs = require('fs-extra');

function getConfig() {
  const isPackaged = process.env.TICK_DATA_PATH !== undefined;
  
  let appDataPath;
  let projectPath;
  let dataRoot;
  
  if (isPackaged) {
    appDataPath = process.env.TICK_DATA_PATH;
    const resourcePath = process.env.TICK_RESOURCE_PATH;
    projectPath = resourcePath;

    const directDataRoot = resourcePath;
    const nestedDataRoot = path.join(resourcePath, 'data');
    if (fs.existsSync(path.join(directDataRoot, '.appdata'))) {
      dataRoot = directDataRoot;
    } else {
      dataRoot = nestedDataRoot;
    }
  } else {
    appDataPath = path.join(__dirname, '..', '.server-data');
    projectPath = path.join(__dirname, '..');
    dataRoot = path.join(projectPath, 'data');
  }
  
  return {
    port: process.env.PORT || 3000,
    isPackaged,
    paths: {
      appDataPath,
      projectPath,
      dataPath: projectPath,
      dataRoot,
      sourceData: path.join(dataRoot, '.appdata'),
      serverData: appDataPath,
      trash: path.join(appDataPath, 'trash'),
      logs: path.join(appDataPath, 'logs'),
      backup: path.join(appDataPath, 'backup'),
      database: path.join(appDataPath, 'database.db'),
      videos: {
        following: path.join(dataRoot, '关注'),
        bookmarked: path.join(dataRoot, '收藏'),
        likes: path.join(dataRoot, '点赞')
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
