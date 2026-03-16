const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');
const storage = require('../utils/storage');

/**
 * GET /api/sync/status
 * 获取同步状态
 */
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

/**
 * POST /api/sync
 * 手动同步源数据
 */
router.post('/', async (req, res) => {
  try {
    await dataService.syncFromSource();
    const stats = dataService.getStats();
    res.json({
      success: true,
      message: '数据同步成功',
      ...stats
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * GET /api/storage/stats
 * 获取存储统计
 */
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