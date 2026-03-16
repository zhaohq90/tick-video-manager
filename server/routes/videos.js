const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');

/**
 * GET /api/videos
 * 获取视频列表
 */
router.get('/', (req, res) => {
  const { category = 'bookmarked', search, sortBy, sortOrder, includeDeleted } = req.query;

  const validCategories = ['following', 'bookmarked', 'likes'];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ error: '无效的分类' });
  }

  const options = {
    includeDeleted: includeDeleted === 'true',
    search: search || '',
    sortBy: sortBy || 'createTime',
    sortOrder: sortOrder || 'desc'
  };

  const videos = dataService.getVideos(category, options);
  res.json({ videos, total: videos.length });
});

/**
 * GET /api/videos/:id
 * 获取视频详情
 */
router.get('/:id', (req, res) => {
  const video = dataService.getVideo(req.params.id);

  if (!video) {
    return res.status(404).json({ error: '视频不存在' });
  }

  res.json(video);
});

/**
 * DELETE /api/videos/:id
 * 逻辑删除单个视频
 */
router.delete('/:id', async (req, res) => {
  try {
    await dataService.deleteVideo(req.params.id);
    res.json({ success: true, message: '视频已移入回收站' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * POST /api/videos/batch-delete
 * 批量逻辑删除
 */
router.post('/batch-delete', async (req, res) => {
  const { videoIds } = req.body;

  if (!Array.isArray(videoIds) || videoIds.length === 0) {
    return res.status(400).json({ error: '请提供要删除的视频ID列表' });
  }

  try {
    const count = await dataService.batchDeleteVideos(videoIds);
    res.json({ success: true, count, message: `已删除 ${count} 个视频` });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * POST /api/videos/:id/restore
 * 恢复视频
 */
router.post('/:id/restore', async (req, res) => {
  try {
    await dataService.restoreVideo(req.params.id);
    res.json({ success: true, message: '视频已恢复' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;