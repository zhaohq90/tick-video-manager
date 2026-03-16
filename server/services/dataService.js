/**
 * 数据服务
 * 负责读取源数据、生成服务数据、管理数据状态
 */

const fs = require('fs-extra');
const path = require('path');
const parser = require('../utils/parser');
const config = require('../config');

class DataService {
  constructor() {
    this.videos = {};
    this.authors = {};
    this.likes = new Set();
    this.bookmarked = { downloaded: new Set() };
    this.following = {};
    this.facts = {};
    this.texts = {};

    this.categories = {
      following: [],
      bookmarked: [],
      likes: []
    };

    this.deletedVideos = {};
  }

  /**
   * 初始化：同步源数据
   */
  async init() {
    await this.ensureServerDataDir();
    await this.loadOrSyncData();
  }

  /**
   * 确保服务数据目录存在
   */
  async ensureServerDataDir() {
    await fs.ensureDir(config.paths.serverData);
    await fs.ensureDir(path.join(config.paths.trash, '.metadata'));
  }

  /**
   * 加载或同步数据
   */
  async loadOrSyncData() {
    const serverDataPath = path.join(config.paths.serverData, 'videos.json');
    const syncInfoPath = path.join(config.paths.serverData, 'sync-info.json');

    // 检查是否需要同步
    const needsSync = await this.checkNeedsSync();

    if (needsSync) {
      console.log('检测到源数据变化，正在同步...');
      await this.syncFromSource();
    } else if (await fs.pathExists(serverDataPath)) {
      console.log('加载已同步的数据...');
      await this.loadServerData();
    } else {
      console.log('首次运行，正在同步源数据...');
      await this.syncFromSource();
    }
  }

  /**
   * 检查是否需要同步
   */
  async checkNeedsSync() {
    const syncInfoPath = path.join(config.paths.serverData, 'sync-info.json');

    if (!await fs.pathExists(syncInfoPath)) {
      return true;
    }

    try {
      const syncInfo = await fs.readJson(syncInfoPath);
      const sourceDataPath = config.paths.sourceData;

      // 检查源数据文件的修改时间
      const dbFiles = ['db_videos.js', 'db_authors.js', 'db_likes.js', 'db_bookmarked.js', 'db_following.js'];

      for (const file of dbFiles) {
        const filePath = path.join(sourceDataPath, file);
        if (await fs.pathExists(filePath)) {
          const stats = await fs.stat(filePath);
          if (!syncInfo.lastSync || stats.mtimeMs > syncInfo.lastSync) {
            return true;
          }
        }
      }

      return false;
    } catch (e) {
      return true;
    }
  }

  /**
   * 从源数据同步
   */
  async syncFromSource() {
    const sourceDataPath = config.paths.sourceData;

    // 读取并解析源数据文件
    try {
      // 解析视频数据
const videosPath = path.join(sourceDataPath, 'db_videos.js');
      if (await fs.pathExists(videosPath)) {
        const content = await fs.readFile(videosPath, 'utf-8');
        this.videos = await parser.parseVideosFile(content);
      }

      const authorsPath = path.join(sourceDataPath, 'db_authors.js');
      if (await fs.pathExists(authorsPath)) {
        const content = await fs.readFile(authorsPath, 'utf-8');
        this.authors = await parser.parseAuthorsFile(content);
      }

      const likesPath = path.join(sourceDataPath, 'db_likes.js');
      if (await fs.pathExists(likesPath)) {
        const content = await fs.readFile(likesPath, 'utf-8');
        this.likes = await parser.parseLikesFile(content);
      }

      const bookmarkedPath = path.join(sourceDataPath, 'db_bookmarked.js');
      if (await fs.pathExists(bookmarkedPath)) {
        const content = await fs.readFile(bookmarkedPath, 'utf-8');
        this.bookmarked = await parser.parseBookmarkedFile(content);
      }

      const followingPath = path.join(sourceDataPath, 'db_following.js');
      if (await fs.pathExists(followingPath)) {
        const content = await fs.readFile(followingPath, 'utf-8');
        this.following = await parser.parseFollowingFile(content);
      }

      const textsPath = path.join(sourceDataPath, 'db_texts.js');
      if (await fs.pathExists(textsPath)) {
        const content = await fs.readFile(textsPath, 'utf-8');
        this.texts = await parser.parseTextsFile(content);
      }

      const factsPath = path.join(sourceDataPath, 'facts.json');
      if (await fs.pathExists(factsPath)) {
        const content = await fs.readFile(factsPath, 'utf-8');
        this.facts = parser.parseFactsFile(content);
      }

      // 构建分类索引
      this.buildCategoryIndex();

      // 加载已删除记录
      await this.loadDeletedRecords();

      // 保存服务数据
      await this.saveServerData();

      console.log('数据同步完成');
    } catch (e) {
      console.error('数据同步失败:', e.message);
      throw e;
    }
  }

  /**
   * 构建分类索引
   */
  buildCategoryIndex() {
    // 点赞视频
    this.categories.likes = [...this.likes];

    // 收藏视频
    this.categories.bookmarked = [...(this.bookmarked.downloaded || [])];

    // 关注视频（从 following 数据中提取）
    this.categories.following = [];
    if (this.following && this.following.authorItems) {
      for (const authorId in this.following.authorItems) {
        const authorData = this.following.authorItems[authorId];
        if (authorData && authorData.inFolder) {
          this.categories.following.push(...authorData.inFolder);
        }
      }
    }
  }

  /**
   * 加载已删除记录
   */
  async loadDeletedRecords() {
    const deletedPath = path.join(config.paths.serverData, 'deleted.json');
    if (await fs.pathExists(deletedPath)) {
      this.deletedVideos = await fs.readJson(deletedPath);
    } else {
      this.deletedVideos = {};
    }
  }

  /**
   * 保存服务数据
   */
  async saveServerData() {
    const serverDataPath = config.paths.serverData;

    await fs.writeJson(path.join(serverDataPath, 'videos.json'), this.videos, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'authors.json'), this.authors, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'categories.json'), this.categories, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'texts.json'), this.texts, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'deleted.json'), this.deletedVideos, { spaces: 2 });

    await fs.writeJson(path.join(serverDataPath, 'following.json'), this.following, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'likes.json'), [...this.likes], { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'bookmarked.json'), {
      downloaded: [...(this.bookmarked.downloaded || [])],
      masterList: [...(this.bookmarked.masterList || [])]
    }, { spaces: 2 });

    await fs.writeJson(path.join(serverDataPath, 'sync-info.json'), { lastSync: Date.now(), version: '1.0.0' }, { spaces: 2 });
  }

  async loadServerData() {
    const serverDataPath = config.paths.serverData;

    this.videos = await fs.readJson(path.join(serverDataPath, 'videos.json')).catch(() => ({}));
    this.authors = await fs.readJson(path.join(serverDataPath, 'authors.json')).catch(() => ({}));
    this.texts = await fs.readJson(path.join(serverDataPath, 'texts.json')).catch(() => ({}));
    this.categories = await fs.readJson(path.join(serverDataPath, 'categories.json')).catch(() => ({
      following: [],
      bookmarked: [],
      likes: []
    }));
    this.deletedVideos = await fs.readJson(path.join(serverDataPath, 'deleted.json')).catch(() => ({}));

    const followingData = await fs.readJson(path.join(serverDataPath, 'following.json')).catch(() => ({}));
    this.following = followingData;

    const likesData = await fs.readJson(path.join(serverDataPath, 'likes.json')).catch(() => []);
    this.likes = new Set(likesData);

    const bookmarkedData = await fs.readJson(path.join(serverDataPath, 'bookmarked.json')).catch(() => ({ downloaded: [] }));
    this.bookmarked = {
      downloaded: new Set(bookmarkedData.downloaded || []),
      masterList: new Set(bookmarkedData.masterList || [])
    };
  }

  /**
   * 获取视频列表
   * @param {string} category - 分类：following, bookmarked, likes
   * @param {object} options - 选项：includeDeleted, search, sortBy, sortOrder
   */
  getVideos(category, options = {}) {
    const { includeDeleted = false, search = '', sortBy = 'createTime', sortOrder = 'desc' } = options;

    // 获取该分类的视频 ID
    let videoIds = this.categories[category] || [];

    // 过滤已删除的（如果不包含）
    if (!includeDeleted) {
      videoIds = videoIds.filter(id => !this.deletedVideos[id]);
    }

    // 构建视频列表
    let videos = videoIds.map(id => {
      const video = this.videos[id];
      if (!video) return null;

      const author = this.authors[video.authorId] || {};
      const deletedInfo = this.deletedVideos[id];
      const desc = this.texts[id] || video.desc || '';

      return {
        id,
        ...video,
        desc,
        authorName: author.nicknames ? author.nicknames[0] : '未知',
        authorNames: author.nicknames || [],
        status: deletedInfo ? deletedInfo.status : 'normal',
        deletedAt: deletedInfo ? deletedInfo.deletedAt : null,
        category
      };
    }).filter(v => v !== null);

    // 搜索过滤
    if (search) {
      const searchLower = search.toLowerCase();
      videos = videos.filter(v => {
        const desc = (v.desc || '').toLowerCase();
        const authorName = (v.authorName || '').toLowerCase();
        return desc.includes(searchLower) || authorName.includes(searchLower);
      });
    }

    // 排序
    videos.sort((a, b) => {
      let valA, valB;

      switch (sortBy) {
        case 'createTime':
          valA = a.createTime || 0;
          valB = b.createTime || 0;
          break;
        case 'diggCount':
          valA = a.diggCount || 0;
          valB = b.diggCount || 0;
          break;
        case 'authorName':
          valA = (a.authorName || '').toLowerCase();
          valB = (b.authorName || '').toLowerCase();
          return sortOrder === 'asc'
            ? valA.localeCompare(valB, 'zh')
            : valB.localeCompare(valA, 'zh');
        default:
          valA = a.createTime || 0;
          valB = b.createTime || 0;
      }

      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    return videos;
  }

  /**
   * 获取单个视频详情
   */
  getVideo(videoId) {
    const video = this.videos[videoId];
    if (!video) return null;

    const author = this.authors[video.authorId] || {};
    const deletedInfo = this.deletedVideos[videoId];

    // 确定分类
    let category = null;
    if (this.categories.likes.includes(videoId)) category = 'likes';
    else if (this.categories.bookmarked.includes(videoId)) category = 'bookmarked';
    else if (this.categories.following.includes(videoId)) category = 'following';

    return {
      id: videoId,
      ...video,
      authorName: author.nicknames ? author.nicknames[0] : '未知',
      authorNames: author.nicknames || [],
      status: deletedInfo ? deletedInfo.status : 'normal',
      deletedAt: deletedInfo ? deletedInfo.deletedAt : null,
      category
    };
  }

  /**
   * 逻辑删除视频
   */
  async deleteVideo(videoId) {
    const video = this.videos[videoId];
    if (!video) {
      throw new Error('视频不存在');
    }

    // 标记为已删除
    this.deletedVideos[videoId] = {
      status: 'deleted',
      deletedAt: new Date().toISOString(),
      videoId,
      category: this.getVideoCategory(videoId)
    };

    await this.saveServerData();
    return true;
  }

  /**
   * 批量逻辑删除
   */
  async batchDeleteVideos(videoIds) {
    for (const videoId of videoIds) {
      await this.deleteVideo(videoId);
    }
    return videoIds.length;
  }

  /**
   * 恢复视频
   */
  async restoreVideo(videoId) {
    if (!this.deletedVideos[videoId]) {
      throw new Error('视频未被删除');
    }

    delete this.deletedVideos[videoId];
    await this.saveServerData();
    return true;
  }

  /**
   * 获取回收站列表
   */
  getTrashVideos() {
    const videos = [];

    for (const videoId in this.deletedVideos) {
      const deletedInfo = this.deletedVideos[videoId];
      const video = this.videos[videoId];

      if (!video) continue;

      const author = this.authors[video.authorId] || {};

      videos.push({
        id: videoId,
        ...video,
        authorName: author.nicknames ? author.nicknames[0] : '未知',
        status: deletedInfo.status,
        deletedAt: deletedInfo.deletedAt,
        trashedAt: deletedInfo.trashedAt,
        category: deletedInfo.category
      });
    }

    // 按删除时间排序
    videos.sort((a, b) => {
      const timeA = new Date(a.deletedAt).getTime();
      const timeB = new Date(b.deletedAt).getTime();
      return timeB - timeA;
    });

    return videos;
  }

  /**
   * 获取视频所属分类
   */
  getVideoCategory(videoId) {
    if (this.categories.likes.includes(videoId)) return 'likes';
    if (this.categories.bookmarked.includes(videoId)) return 'bookmarked';
    if (this.categories.following.includes(videoId)) return 'following';
    return null;
  }

  getFollowingAuthors() {
    const authorItems = this.following?.authorItems || {};
    const authors = [];

    for (const authorId in authorItems) {
      const authorData = authorItems[authorId];
      const author = this.authors[authorId];

      if (!author) continue;

      const videoIds = authorData?.inFolder || [];
      authors.push({
        id: authorId,
        nickname: author.nicknames?.[0] || '未知',
        nicknames: author.nicknames || [],
        videoCount: videoIds.length,
        followerCount: author.followerCount || 0,
        signature: author.signature || ''
      });
    }

    authors.sort((a, b) => a.nickname.localeCompare(b.nickname, 'zh'));
    return authors;
  }

  getAuthorVideos(authorId) {
    const authorItems = this.following?.authorItems || {};
    const authorData = authorItems[authorId];

    if (!authorData) return [];

    const videoIds = authorData.inFolder || [];
    const author = this.authors[authorId] || {};

    const videos = videoIds.map(id => {
      const video = this.videos[id];
      if (!video) return null;

      const deletedInfo = this.deletedVideos[id];
      const desc = this.texts[id] || video.desc || '';

      return {
        id,
        ...video,
        desc,
        authorName: author.nicknames?.[0] || '未知',
        authorNames: author.nicknames || [],
        status: deletedInfo ? deletedInfo.status : 'normal',
        deletedAt: deletedInfo ? deletedInfo.deletedAt : null,
        category: 'following'
      };
    }).filter(v => v !== null && !this.deletedVideos[v.id]);

    videos.sort((a, b) => (b.createTime || 0) - (a.createTime || 0));
    return videos;
  }

  getStats() {
    const totalVideos = Object.keys(this.videos).length;
    const totalAuthors = Object.keys(this.authors).length;
    const deletedCount = Object.keys(this.deletedVideos).length;

    return {
      totalVideos,
      totalAuthors,
      categories: {
        following: this.categories.following.length,
        bookmarked: this.categories.bookmarked.length,
        likes: this.categories.likes.length
      },
      deletedCount
    };
  }
}

// 单例
const dataService = new DataService();

module.exports = dataService;