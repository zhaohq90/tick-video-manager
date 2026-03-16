const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');
const storage = require('../utils/storage');

router.get('/status', async (req, res) => {
  try {
    const stats = dataService.getStats();
    res.json({
      synced: true,
      ...stats
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const result = await dataService.refreshData();
    res.json({
      success: true,
      message: '数据刷新成功',
      logFile: result.logFile,
      stats: result.stats
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/logs', async (req, res) => {
  try {
    const logs = dataService.getSyncLogs(20);
    res.json({ logs });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/logs/:filename', async (req, res) => {
  try {
    const content = dataService.getLogContent(req.params.filename);
    if (content) {
      res.type('text/plain').send(content);
    } else {
      res.status(404).json({ error: '日志文件不存在' });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/storage', async (req, res) => {
  try {
    const config = require('../config');

    const [followingSize, bookmarkedSize, likesSize, trashSize] = await Promise.all([
      storage.calculateDirSize(config.paths.videos.following),
      storage.calculateDirSize(config.paths.videos.bookmarked),
      storage.calculateDirSize(config.paths.videos.likes),
      storage.calculateDirSize(config.paths.trash)
    ]);

    const totalSize = followingSize + bookmarkedSize + likesSize + trashSize;

    res.json({
      total: {
        bytes: totalSize,
        formatted: storage.formatSize(totalSize)
      },
      categories: {
        following: { bytes: followingSize, formatted: storage.formatSize(followingSize) },
        bookmarked: { bytes: bookmarkedSize, formatted: storage.formatSize(bookmarkedSize) },
        likes: { bytes: likesSize, formatted: storage.formatSize(likesSize) }
      },
      trash: {
        bytes: trashSize,
        formatted: storage.formatSize(trashSize)
      }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;