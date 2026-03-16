const path = require('path');

module.exports = {
  port: process.env.PORT || 3000,

  paths: {
    sourceData: path.join(__dirname, '../data/.appdata'),
    serverData: path.join(__dirname, '../.server-data'),
    trash: path.join(__dirname, '../.trash'),
    logs: path.join(__dirname, '../logs'),
    videos: {
      following: path.join(__dirname, '../data/关注'),
      bookmarked: path.join(__dirname, '../data/收藏'),
      likes: path.join(__dirname, '../data/点赞')
    }
  },

  categories: {
    following: '关注',
    bookmarked: '收藏',
    likes: '点赞'
  },

  autoOpenBrowser: true
};