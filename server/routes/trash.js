const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');
const fileService = require('../services/fileService');
const logger = require('../utils/logger');

router.get('/', (req, res) => {
  const videos = dataService.getTrashVideos();
  res.json({ videos, total: videos.length });
});

router.post('/empty', async (req, res) => {
  try {
    const trashVideos = dataService.getTrashVideos();
    const toMove = trashVideos.filter(v => v.status === 'deleted');

    if (toMove.length === 0) {
      return res.json({ success: true, message: '没有需要清理的视频', count: 0 });
    }

    let movedCount = 0;
    const errors = [];

    for (const video of toMove) {
      try {
        const authorId = video.authorId;
        await fileService.moveToTrash(video.id, video.category, authorId);
        movedCount++;
      } catch (e) {
        errors.push({ videoId: video.id, error: e.message });
      }
    }

    await logger.logEmptyTrash(movedCount);

    res.json({
      success: true,
      message: `已移动 ${movedCount} 个视频到回收站目录`,
      count: movedCount,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:id/restore', async (req, res) => {
  try {
    const result = await dataService.restoreVideo(req.params.id);
    res.json({ success: true, message: '视频已恢复' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const stmt = dataService.db.prepare('DELETE FROM deleted_videos WHERE video_id = ?');
    stmt.run(req.params.id);
    await logger.logPermanentDelete(req.params.id);
    res.json({ success: true, message: '视频已彻底删除' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/batch-delete', async (req, res) => {
  const { videoIds } = req.body;

  if (!Array.isArray(videoIds) || videoIds.length === 0) {
    return res.status(400).json({ error: '请提供要删除的视频ID列表' });
  }

  try {
    const stmt = dataService.db.prepare('DELETE FROM deleted_videos WHERE video_id = ?');
    let deletedCount = 0;

    for (const videoId of videoIds) {
      const result = stmt.run(videoId);
      if (result.changes > 0) deletedCount++;
    }

    await logger.logOperation('BATCH_PERMANENT_DELETE', { count: deletedCount, videoIds: videoIds.slice(0, 10) });

    res.json({ success: true, count: deletedCount, message: `已彻底删除 ${deletedCount} 个视频` });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;