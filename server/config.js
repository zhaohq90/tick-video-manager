/**
 * 服务配置
 */
const path = require('path');

module.exports = {
  // 服务端口
  port: process.env.PORT || 3000,

  // 数据目录（相对于 server 目录）
  paths: {
    // 源数据目录（只读）
    sourceData: path.join(__dirname, '../data/.appdata'),
    // 服务数据目录
    serverData: path.join(__dirname, '../.server-data'),
    // 回收站目录
    trash: path.join(__dirname, '../.trash'),
    // 视频文件目录
    videos: {
      following: path.join(__dirname, '../data/关注'),
      bookmarked: path.join(__dirname, '../data/收藏'),
      likes: path.join(__dirname, '../data/点赞')
    }
  },

  // 分类映射
  categories: {
    following: '关注',
    bookmarked: '收藏',
    likes: '点赞'
  },

  // 是否自动打开浏览器
  autoOpenBrowser: true
};