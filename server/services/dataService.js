const fs = require('fs-extra');
const path = require('path');
const Database = require('better-sqlite3');
const parser = require('../utils/parser');
const config = require('../config');
const logger = require('../utils/logger');

class DataService {
  constructor() {
    this.db = null;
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
  }

  async init() {
    await this.ensureDirs();
    await logger.init();
    await this.initDatabase();
    await this.loadData();
  }

  async ensureDirs() {
    await fs.ensureDir(config.paths.serverData);
    await fs.ensureDir(config.paths.logs);
    await fs.ensureDir(path.join(config.paths.logs, 'sync'));
    await fs.ensureDir(config.paths.backup);
    if (config.paths.trash) {
      await fs.ensureDir(path.join(config.paths.trash, '.metadata'));
    }
  }

  async initDatabase() {
    const dbPath = config.paths.database;
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS deleted_videos (
        video_id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        deleted_at TEXT NOT NULL,
        category TEXT,
        reason TEXT,
        video_data TEXT
      );

      CREATE TABLE IF NOT EXISTS sync_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        log_file TEXT NOT NULL,
        sync_time TEXT NOT NULL,
        total_read INTEGER DEFAULT 0,
        total_written INTEGER DEFAULT 0,
        total_skipped INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        created_at TEXT NOT NULL,
        size INTEGER DEFAULT 0,
        description TEXT
      );
    `);
  }

  async loadData() {
    const serverDataPath = config.paths.serverData;

    this.videos = await fs.readJson(path.join(serverDataPath, 'videos.json')).catch(() => ({}));
    this.authors = await fs.readJson(path.join(serverDataPath, 'authors.json')).catch(() => ({}));
    this.texts = await fs.readJson(path.join(serverDataPath, 'texts.json')).catch(() => ({}));
    this.categories = await fs.readJson(path.join(serverDataPath, 'categories.json')).catch(() => ({
      following: [],
      bookmarked: [],
      likes: []
    }));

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

  getDeletedVideoIds() {
    const stmt = this.db.prepare('SELECT video_id FROM deleted_videos');
    const rows = stmt.all();
    return new Set(rows.map(r => r.video_id));
  }

  async refreshData() {
    const logFileName = logger.getSyncLogFileName();
    const log = [];

    log.push(`=== 数据刷新开始 ${new Date().toISOString()} ===`);
    log.push('');

    const deletedIds = this.getDeletedVideoIds();
    log.push(`已删除视频数: ${deletedIds.size}`);
    log.push('');

    const sourceDataPath = config.paths.sourceData;
    const stats = {
      videosRead: 0,
      videosWritten: 0,
      videosSkipped: 0,
      authorsRead: 0,
      authorsWritten: 0,
      likesRead: 0,
      likesWritten: 0,
      likesSkipped: 0,
      bookmarkedRead: 0,
      bookmarkedWritten: 0,
      bookmarkedSkipped: 0,
      followingRead: 0,
      followingWritten: 0,
      followingSkipped: 0,
      textsRead: 0
    };

    try {
      const videosPath = path.join(sourceDataPath, 'db_videos.js');
      if (await fs.pathExists(videosPath)) {
        const content = await fs.readFile(videosPath, 'utf-8');
        const sourceVideos = await parser.parseVideosFile(content);
        stats.videosRead = Object.keys(sourceVideos).length;

        const newVideos = {};
        const skippedVideos = [];

        for (const id in sourceVideos) {
          if (deletedIds.has(id)) {
            skippedVideos.push(id);
            stats.videosSkipped++;
          } else {
            newVideos[id] = sourceVideos[id];
            stats.videosWritten++;
          }
        }

        this.videos = newVideos;
        log.push(`视频: 读取 ${stats.videosRead}, 写入 ${stats.videosWritten}, 跳过 ${stats.videosSkipped}`);
        if (skippedVideos.length > 0) {
          log.push(`  跳过的视频ID: ${skippedVideos.slice(0, 10).join(', ')}${skippedVideos.length > 10 ? '...' : ''}`);
        }
      }

      const authorsPath = path.join(sourceDataPath, 'db_authors.js');
      if (await fs.pathExists(authorsPath)) {
        const content = await fs.readFile(authorsPath, 'utf-8');
        this.authors = await parser.parseAuthorsFile(content);
        stats.authorsRead = Object.keys(this.authors).length;
        stats.authorsWritten = stats.authorsRead;
        log.push(`作者: 读取 ${stats.authorsRead}`);
      }

      const likesPath = path.join(sourceDataPath, 'db_likes.js');
      if (await fs.pathExists(likesPath)) {
        const content = await fs.readFile(likesPath, 'utf-8');
        const sourceLikes = await parser.parseLikesFile(content);
        stats.likesRead = sourceLikes.size;

        this.likes = new Set();
        for (const id of sourceLikes) {
          if (deletedIds.has(id)) {
            stats.likesSkipped++;
          } else {
            this.likes.add(id);
            stats.likesWritten++;
          }
        }
        log.push(`喜欢: 读取 ${stats.likesRead}, 写入 ${stats.likesWritten}, 跳过 ${stats.likesSkipped}`);
      }

      const bookmarkedPath = path.join(sourceDataPath, 'db_bookmarked.js');
      if (await fs.pathExists(bookmarkedPath)) {
        const content = await fs.readFile(bookmarkedPath, 'utf-8');
        const sourceBookmarked = await parser.parseBookmarkedFile(content);
        const sourceIds = [...(sourceBookmarked.downloaded || [])];
        stats.bookmarkedRead = sourceIds.length;

        const newDownloaded = new Set();
        for (const id of sourceIds) {
          if (deletedIds.has(id)) {
            stats.bookmarkedSkipped++;
          } else {
            newDownloaded.add(id);
            stats.bookmarkedWritten++;
          }
        }
        this.bookmarked = {
          downloaded: newDownloaded,
          masterList: new Set(sourceBookmarked.masterList || [])
        };
        log.push(`收藏: 读取 ${stats.bookmarkedRead}, 写入 ${stats.bookmarkedWritten}, 跳过 ${stats.bookmarkedSkipped}`);
      }

      const followingPath = path.join(sourceDataPath, 'db_following.js');
      if (await fs.pathExists(followingPath)) {
        const content = await fs.readFile(followingPath, 'utf-8');
        this.following = await parser.parseFollowingFile(content);
        stats.followingRead = Object.keys(this.following.authorItems || {}).length;
        stats.followingWritten = stats.followingRead;
        log.push(`关注作者: 读取 ${stats.followingRead}`);
      }

      const textsPath = path.join(sourceDataPath, 'db_texts.js');
      if (await fs.pathExists(textsPath)) {
        const content = await fs.readFile(textsPath, 'utf-8');
        this.texts = await parser.parseTextsFile(content);
        stats.textsRead = Object.keys(this.texts).length;
        log.push(`视频描述: 读取 ${stats.textsRead}`);
      }

      const factsPath = path.join(sourceDataPath, 'facts.json');
      if (await fs.pathExists(factsPath)) {
        const content = await fs.readFile(factsPath, 'utf-8');
        this.facts = parser.parseFactsFile(content);
      }

      this.buildCategoryIndex(deletedIds);
      await this.saveServerData();

      const totalWritten = stats.videosWritten + stats.likesWritten + stats.bookmarkedWritten;
      const totalSkipped = stats.videosSkipped + stats.likesSkipped + stats.bookmarkedSkipped;

      const insertLog = this.db.prepare(`
        INSERT INTO sync_logs (log_file, sync_time, total_read, total_written, total_skipped)
        VALUES (?, ?, ?, ?, ?)
      `);
      insertLog.run(logFileName, new Date().toISOString(), stats.videosRead, totalWritten, totalSkipped);

      log.push('');
      log.push(`=== 数据刷新完成 ===`);
      log.push(`总计写入: ${totalWritten}, 总计跳过(已删除): ${totalSkipped}`);

      await logger.writeSyncLog(logFileName, log.join('\n'));
      console.log(`数据刷新完成，日志: logs/sync/${logFileName}`);

      return {
        success: true,
        logFile: logFileName,
        stats: {
          totalWritten,
          totalSkipped
        }
      };
    } catch (e) {
      log.push('');
      log.push(`错误: ${e.message}`);
      await logger.writeSyncLog(logFileName, log.join('\n'));
      throw e;
    }
  }

  buildCategoryIndex(deletedIds = new Set()) {
    this.categories.likes = [...this.likes].filter(id => !deletedIds.has(id));
    this.categories.bookmarked = [...(this.bookmarked.downloaded || [])].filter(id => !deletedIds.has(id));

    this.categories.following = [];
    if (this.following && this.following.authorItems) {
      for (const authorId in this.following.authorItems) {
        const authorData = this.following.authorItems[authorId];
        if (authorData && authorData.inFolder) {
          for (const id of authorData.inFolder) {
            if (!deletedIds.has(id)) {
              this.categories.following.push(id);
            }
          }
        }
      }
    }
  }

  async saveServerData() {
    const serverDataPath = config.paths.serverData;

    await fs.writeJson(path.join(serverDataPath, 'videos.json'), this.videos, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'authors.json'), this.authors, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'categories.json'), this.categories, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'texts.json'), this.texts, { spaces: 2 });

    await fs.writeJson(path.join(serverDataPath, 'following.json'), this.following, { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'likes.json'), [...this.likes], { spaces: 2 });
    await fs.writeJson(path.join(serverDataPath, 'bookmarked.json'), {
      downloaded: [...(this.bookmarked.downloaded || [])],
      masterList: [...(this.bookmarked.masterList || [])]
    }, { spaces: 2 });

    await fs.writeJson(path.join(serverDataPath, 'sync-info.json'), { lastSync: Date.now(), version: '2.0.0' }, { spaces: 2 });
  }

  formatDateTime(date) {
    const pad = n => n.toString().padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  }

  async deleteVideo(videoId) {
    const video = this.videos[videoId];
    if (!video) {
      throw new Error('视频不存在');
    }

    const author = this.authors[video.authorId] || {};
    const desc = this.texts[videoId] || video.desc || '';
    const videoData = JSON.stringify({
      ...video,
      desc,
      authorName: author.nicknames?.[0] || '未知'
    });

    const category = this.getVideoCategory(videoId);

    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO deleted_videos (video_id, status, deleted_at, category, reason, video_data)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      videoId,
      'deleted',
      new Date().toISOString(),
      category,
      'user_delete',
      videoData
    );

    await logger.logDelete(videoId, category);

    return true;
  }

  async batchDeleteVideos(videoIds) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO deleted_videos (video_id, status, deleted_at, category, reason, video_data)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    let deletedCount = 0;

    const insertMany = this.db.transaction((ids) => {
      for (const videoId of ids) {
        const video = this.videos[videoId];
        if (video) {
          const author = this.authors[video.authorId] || {};
          const desc = this.texts[videoId] || video.desc || '';
          const videoData = JSON.stringify({
            ...video,
            desc,
            authorName: author.nicknames?.[0] || '未知'
          });
          const category = this.getVideoCategory(videoId);
          stmt.run(
            videoId,
            'deleted',
            new Date().toISOString(),
            category,
            'user_delete',
            videoData
          );
          deletedCount++;
        }
      }
    });

    insertMany(videoIds);

    await logger.logBatchDelete(videoIds, this.getVideoCategory(videoIds[0]));

    return deletedCount;
  }

  async restoreVideo(videoId) {
    const stmt = this.db.prepare('DELETE FROM deleted_videos WHERE video_id = ?');
    const result = stmt.run(videoId);

    if (result.changes === 0) {
      throw new Error('视频未被删除');
    }

    await logger.logRestore(videoId);

    return true;
  }

  getDeletedVideoIds() {
    const stmt = this.db.prepare('SELECT video_id FROM deleted_videos');
    const rows = stmt.all();
    return new Set(rows.map(r => r.video_id));
  }

  getVideos(category, options = {}) {
    const { search = '', sortBy = 'createTime', sortOrder = 'desc' } = options;
    const deletedIds = this.getDeletedVideoIds();

    let videoIds = this.categories[category] || [];
    videoIds = videoIds.filter(id => !deletedIds.has(id));

    let videos = videoIds.map(id => {
      const video = this.videos[id];
      if (!video) return null;

      const author = this.authors[video.authorId] || {};
      const desc = this.texts[id] || video.desc || '';

      return {
        id,
        ...video,
        desc,
        authorName: author.nicknames ? author.nicknames[0] : '未知',
        authorNames: author.nicknames || [],
        status: 'normal',
        deletedAt: null,
        category
      };
    }).filter(v => v !== null);

    if (search) {
      const searchLower = search.toLowerCase();
      videos = videos.filter(v => {
        const desc = (v.desc || '').toLowerCase();
        const authorName = (v.authorName || '').toLowerCase();
        return desc.includes(searchLower) || authorName.includes(searchLower);
      });
    }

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

  getVideo(videoId) {
    const video = this.videos[videoId];
    if (!video) return null;

    const author = this.authors[video.authorId] || {};
    const deletedIds = this.getDeletedVideoIds();

    let category = null;
    if (this.categories.likes.includes(videoId)) category = 'likes';
    else if (this.categories.bookmarked.includes(videoId)) category = 'bookmarked';
    else if (this.categories.following.includes(videoId)) category = 'following';

    return {
      id: videoId,
      ...video,
      authorName: author.nicknames ? author.nicknames[0] : '未知',
      authorNames: author.nicknames || [],
      status: deletedIds.has(videoId) ? 'deleted' : 'normal',
      deletedAt: null,
      category
    };
  }

  getTrashVideos() {
    const stmt = this.db.prepare('SELECT * FROM deleted_videos ORDER BY deleted_at DESC');
    const deletedRows = stmt.all();
    const videos = [];

    for (const row of deletedRows) {
      let videoInfo = null;
      
      if (row.video_data) {
        try {
          videoInfo = JSON.parse(row.video_data);
        } catch (e) {}
      }
      
      if (!videoInfo) {
        const video = this.videos[row.video_id];
        if (video) {
          const author = this.authors[video.authorId] || {};
          videoInfo = {
            ...video,
            desc: this.texts[row.video_id] || video.desc || '',
            authorName: author.nicknames?.[0] || '未知'
          };
        }
      }

      if (videoInfo) {
        videos.push({
          id: row.video_id,
          ...videoInfo,
          status: row.status,
          deletedAt: row.deleted_at,
          category: row.category
        });
      }
    }

    return videos;
  }

  getVideoCategory(videoId) {
    if (this.categories.likes.includes(videoId)) return 'likes';
    if (this.categories.bookmarked.includes(videoId)) return 'bookmarked';
    if (this.categories.following.includes(videoId)) return 'following';
    return null;
  }

  getFollowingAuthors() {
    const deletedIds = this.getDeletedVideoIds();
    const authorItems = this.following?.authorItems || {};
    const authors = [];

    for (const authorId in authorItems) {
      const authorData = authorItems[authorId];
      const author = this.authors[authorId];

      if (!author) continue;

      const videoIds = (authorData?.inFolder || []).filter(id => !deletedIds.has(id));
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

    const deletedIds = this.getDeletedVideoIds();
    const videoIds = (authorData.inFolder || []).filter(id => !deletedIds.has(id));
    const author = this.authors[authorId] || {};

    const videos = videoIds.map(id => {
      const video = this.videos[id];
      if (!video) return null;

      return {
        id,
        ...video,
        desc: this.texts[id] || video.desc || '',
        authorName: author.nicknames?.[0] || '未知',
        authorNames: author.nicknames || [],
        status: 'normal',
        deletedAt: null,
        category: 'following'
      };
    }).filter(v => v !== null);

    videos.sort((a, b) => (b.createTime || 0) - (a.createTime || 0));
    return videos;
  }

  getStats() {
    const deletedIds = this.getDeletedVideoIds();

    return {
      totalVideos: Object.keys(this.videos).length,
      totalAuthors: Object.keys(this.authors).length,
      categories: {
        following: this.categories.following.filter(id => !deletedIds.has(id)).length,
        bookmarked: this.categories.bookmarked.filter(id => !deletedIds.has(id)).length,
        likes: this.categories.likes.filter(id => !deletedIds.has(id)).length
      },
      deletedCount: deletedIds.size
    };
  }

  getSyncLogs(limit = 10) {
    const stmt = this.db.prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT ?');
    return stmt.all(limit);
  }

  getLogContent(logFile) {
    const logPath = path.join(config.paths.logs, 'sync', logFile);
    if (fs.existsSync(logPath)) {
      return fs.readFileSync(logPath, 'utf-8');
    }
    return null;
  }

  async createBackup(description = '') {
    const timestamp = new Date();
    const pad = n => String(n).padStart(2, '0');
    const filename = `backup_${timestamp.getFullYear()}${pad(timestamp.getMonth() + 1)}${pad(timestamp.getDate())}_${pad(timestamp.getHours())}${pad(timestamp.getMinutes())}${pad(timestamp.getSeconds())}.db`;
    
    const backupPath = path.join(config.paths.backup, filename);
    
    await this.db.backup(backupPath);
    
    const stats = await fs.stat(backupPath);
    
    const stmt = this.db.prepare(`
      INSERT INTO backups (filename, created_at, size, description)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(filename, timestamp.toISOString(), stats.size, description);
    
    return {
      filename,
      path: backupPath,
      size: stats.size,
      createdAt: timestamp.toISOString()
    };
  }

  getBackups() {
    const stmt = this.db.prepare('SELECT * FROM backups ORDER BY id DESC');
    return stmt.all();
  }

  async restoreBackup(filename) {
    const backupPath = path.join(config.paths.backup, filename);
    
    if (!await fs.pathExists(backupPath)) {
      throw new Error('备份文件不存在');
    }
    
    const currentDbPath = config.paths.database;
    
    this.db.close();
    
    await fs.copy(backupPath, currentDbPath, { overwrite: true });
    
    this.db = new Database(currentDbPath);
    this.db.pragma('journal_mode = WAL');
    
    await this.loadData();
    
    return true;
  }

  async deleteBackup(filename) {
    const backupPath = path.join(config.paths.backup, filename);
    
    if (await fs.pathExists(backupPath)) {
      await fs.unlink(backupPath);
    }
    
    const stmt = this.db.prepare('DELETE FROM backups WHERE filename = ?');
    stmt.run(filename);
    
    return true;
  }

  close() {
    if (this.db) {
      this.db.close();
    }
  }
}

const dataService = new DataService();

module.exports = dataService;