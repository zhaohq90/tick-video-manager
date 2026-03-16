/**
 * 文件服务
 * 处理视频文件的物理操作（移动、删除等）
 */

const fs = require('fs-extra');
const path = require('path');
const config = require('../config');

class FileService {
  /**
   * 获取视频文件路径
   */
  getVideoPaths(videoId, category, authorId = null) {
    const categoryPaths = {
      following: config.paths.videos.following,
      bookmarked: config.paths.videos.bookmarked,
      likes: config.paths.videos.likes
    };

    const basePath = categoryPaths[category];
    if (!basePath) return null;

    if (category === 'following' && authorId) {
      return {
        video: path.join(basePath, authorId, '视频', `${videoId}.mp4`),
        cover: path.join(basePath, authorId, '封面', `${videoId}.jpg`)
      };
    }

    return {
      video: path.join(basePath, '视频', `${videoId}.mp4`),
      cover: path.join(basePath, '封面', `${videoId}.jpg`)
    };
  }

  /**
   * 检查文件是否存在
   */
  async checkFilesExist(videoId, category, authorId = null) {
    const paths = this.getVideoPaths(videoId, category, authorId);
    if (!paths) return { video: false, cover: false };

    return {
      video: await fs.pathExists(paths.video),
      cover: await fs.pathExists(paths.cover)
    };
  }

  /**
   * 移动文件到回收站
   */
  async moveToTrash(videoId, category, authorId = null) {
    const sourcePaths = this.getVideoPaths(videoId, category, authorId);
    if (!sourcePaths) {
      throw new Error('无法确定文件路径');
    }

    const trashPath = config.paths.trash;
    let targetPaths;

    if (category === 'following' && authorId) {
      targetPaths = {
        video: path.join(trashPath, '关注', authorId, '视频', `${videoId}.mp4`),
        cover: path.join(trashPath, '关注', authorId, '封面', `${videoId}.jpg`)
      };
    } else {
      const categoryName = category === 'bookmarked' ? '收藏' : '点赞';
      targetPaths = {
        video: path.join(trashPath, categoryName, '视频', `${videoId}.mp4`),
        cover: path.join(trashPath, categoryName, '封面', `${videoId}.jpg`)
      };
    }

    // 确保目标目录存在
    await fs.ensureDir(path.dirname(targetPaths.video));
    await fs.ensureDir(path.dirname(targetPaths.cover));

    // 移动文件
    const moved = { video: false, cover: false };

    if (await fs.pathExists(sourcePaths.video)) {
      await fs.move(sourcePaths.video, targetPaths.video, { overwrite: true });
      moved.video = true;
    }

    if (await fs.pathExists(sourcePaths.cover)) {
      await fs.move(sourcePaths.cover, targetPaths.cover, { overwrite: true });
      moved.cover = true;
    }

    return {
      moved,
      sourcePaths,
      targetPaths
    };
  }

  /**
   * 从回收站恢复文件
   */
  async restoreFromTrash(videoId, category, authorId = null) {
    const trashPath = config.paths.trash;
    let sourcePaths;

    if (category === 'following' && authorId) {
      sourcePaths = {
        video: path.join(trashPath, '关注', authorId, '视频', `${videoId}.mp4`),
        cover: path.join(trashPath, '关注', authorId, '封面', `${videoId}.jpg`)
      };
    } else {
      const categoryName = category === 'bookmarked' ? '收藏' : '点赞';
      sourcePaths = {
        video: path.join(trashPath, categoryName, '视频', `${videoId}.mp4`),
        cover: path.join(trashPath, categoryName, '封面', `${videoId}.jpg`)
      };
    }

    const targetPaths = this.getVideoPaths(videoId, category, authorId);
    if (!targetPaths) {
      throw new Error('无法确定目标路径');
    }

    // 确保目标目录存在
    await fs.ensureDir(path.dirname(targetPaths.video));
    await fs.ensureDir(path.dirname(targetPaths.cover));

    // 移动文件
    const restored = { video: false, cover: false };

    if (await fs.pathExists(sourcePaths.video)) {
      await fs.move(sourcePaths.video, targetPaths.video, { overwrite: true });
      restored.video = true;
    }

    if (await fs.pathExists(sourcePaths.cover)) {
      await fs.move(sourcePaths.cover, targetPaths.cover, { overwrite: true });
      restored.cover = true;
    }

    return {
      restored,
      sourcePaths,
      targetPaths
    };
  }

  /**
   * 彻底删除文件
   */
  async permanentDelete(videoId, category, authorId = null) {
    const trashPath = config.paths.trash;
    let paths;

    if (category === 'following' && authorId) {
      paths = {
        video: path.join(trashPath, '关注', authorId, '视频', `${videoId}.mp4`),
        cover: path.join(trashPath, '关注', authorId, '封面', `${videoId}.jpg`)
      };
    } else {
      const categoryName = category === 'bookmarked' ? '收藏' : '点赞';
      paths = {
        video: path.join(trashPath, categoryName, '视频', `${videoId}.mp4`),
        cover: path.join(trashPath, categoryName, '封面', `${videoId}.jpg`)
      };
    }

    const deleted = { video: false, cover: false };

    if (await fs.pathExists(paths.video)) {
      await fs.unlink(paths.video);
      deleted.video = true;
    }

    if (await fs.pathExists(paths.cover)) {
      await fs.unlink(paths.cover);
      deleted.cover = true;
    }

    return deleted;
  }
}

const fileService = new FileService();

module.exports = fileService;