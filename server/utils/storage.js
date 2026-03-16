/**
 * 存储计算工具
 */

const fs = require('fs-extra');
const path = require('path');

/**
 * 计算目录大小
 */
async function calculateDirSize(dirPath) {
  let totalSize = 0;

  try {
    const exists = await fs.pathExists(dirPath);
    if (!exists) return 0;

    const stats = await fs.stat(dirPath);
    if (stats.isFile()) {
      return stats.size;
    }

    const entries = await fs.readdir(dirPath);

    for (const entry of entries) {
      const entryPath = path.join(dirPath, entry);
      const entryStats = await fs.stat(entryPath);

      if (entryStats.isDirectory()) {
        totalSize += await calculateDirSize(entryPath);
      } else {
        totalSize += entryStats.size;
      }
    }
  } catch (e) {
    // 目录不存在或无法访问
  }

  return totalSize;
}

/**
 * 格式化文件大小
 */
function formatSize(bytes) {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i];
}

/**
 * 计算文件数量
 */
async function countFiles(dirPath, ext = null) {
  let count = 0;

  try {
    const exists = await fs.pathExists(dirPath);
    if (!exists) return 0;

    const entries = await fs.readdir(dirPath);

    for (const entry of entries) {
      const entryPath = path.join(dirPath, entry);
      const entryStats = await fs.stat(entryPath);

      if (entryStats.isDirectory()) {
        count += await countFiles(entryPath, ext);
      } else if (!ext || entry.endsWith(ext)) {
        count++;
      }
    }
  } catch (e) {
    // 目录不存在或无法访问
  }

  return count;
}

module.exports = {
  calculateDirSize,
  formatSize,
  countFiles
};