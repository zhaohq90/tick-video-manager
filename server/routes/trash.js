const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');
const fileService = require('../services/fileService');

/**
 * GET /api/trash
 * 获取回收站列表
 */
router.get('/', (req, res) => {
  const videos = dataService.getTrashVideos();
  res.json({ videos, total: videos.length });
});

/**
 * POST /api/trash/empty
 * 清理回收站（物理移动文件）
 */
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
        const authorId = dataService.videos[video.id]?.authorId;
        await fileService.moveToTrash(video.id, video.category, authorId);

        // 更新状态为已清理
        dataService.deletedVideos[video.id].status = 'trashed';
        dataService.deletedVideos[video.id].trashedAt = new Date().toISOString();
        movedCount++;
      } catch (e) {
        errors.push({ videoId: video.id, error: e.message });
      }
    }

    await dataService.saveServerData();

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

/**
 * POST /api/trash/:id/restore
 * 从回收站恢复文件
 */
router.post('/:id/restore', async (req, res) => {
  try {
    const video = dataService.getVideo(req.params.id);
    if (!video) {
      return res.status(404).json({ error: '视频不存在' });
    }

    const deletedInfo = dataService.deletedVideos[req.params.id];
    if (!deletedInfo) {
      return res.status(400).json({ error: '视频不在回收站中' });
    }

    // 如果文件已移动到回收站目录，需要物理恢复
    if (deletedInfo.status === 'trashed') {
      const authorId = dataService.videos[req.params.id]?.authorId;
      await fileService.restoreFromTrash(req.params.id, deletedInfo.category, authorId);
    }

    // 清除删除标记
    delete dataService.deletedVideos[req.params.id];
    await dataService.saveServerData();

    res.json({ success: true, message: '视频已恢复' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * DELETE /api/trash/:id
 * 彻底删除单个视频
 */
router.delete('/:id', async (req, res) => {
  try {
    const deletedInfo = dataService.deletedVideos[req.params.id];
    if (!deletedInfo) {
      return res.status(404).json({ error: '视频不在回收站中' });
    }

    // 如果文件已移动到回收站，删除物理文件
    if (deletedInfo.status === 'trashed') {
      const authorId = dataService.videos[req.params.id]?.authorId;
      await fileService.permanentDelete(req.params.id, deletedInfo.category, authorId);
    }

    // 从数据中移除
    delete dataService.deletedVideos[req.params.id];
    await dataService.saveServerData();

    res.json({ success: true, message: '视频已彻底删除' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/**
 * POST /api/trash/batch-delete
 * 批量彻底删除
 */
router.post('/batch-delete', async (req, res) => {
  const { videoIds } = req.body;

  if (!Array.isArray(videoIds) || videoIds.length === 0) {
    return res.status(400).json({ error: '请提供要删除的视频ID列表' });
  }

  try {
    let deletedCount = 0;

    for (const videoId of videoIds) {
      const deletedInfo = dataService.deletedVideos[videoId];
      if (!deletedInfo) continue;

      if (deletedInfo.status === 'trashed') {
        const authorId = dataService.videos[videoId]?.authorId;
        await fileService.permanentDelete(videoId, deletedInfo.category, authorId);
      }

      delete dataService.deletedVideos[videoId];
      deletedCount++;
    }

    await dataService.saveServerData();

    res.json({ success: true, count: deletedCount, message: `已彻底删除 ${deletedCount} 个视频` });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;