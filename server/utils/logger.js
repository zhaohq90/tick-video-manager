const fs = require('fs-extra');
const path = require('path');
const config = require('../config');

class Logger {
  constructor() {
    this.currentDate = null;
    this.currentStream = null;
  }

  async init() {
    await fs.ensureDir(config.paths.logs);
    await fs.ensureDir(path.join(config.paths.logs, 'sync'));
  }

  getOperationLogFile() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    return path.join(config.paths.logs, `operation_${dateStr}.log`);
  }

  formatTime(date = new Date()) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
  }

  async logOperation(action, details) {
    const logFile = this.getOperationLogFile();
    const timestamp = this.formatTime();
    const logLine = `[${timestamp}] ${action}: ${JSON.stringify(details)}\n`;
    
    await fs.appendFile(logFile, logLine, 'utf-8');
  }

  async logDelete(videoId, category, reason = 'user_delete') {
    await this.logOperation('DELETE', { videoId, category, reason });
  }

  async logBatchDelete(videoIds, category) {
    await this.logOperation('BATCH_DELETE', { count: videoIds.length, videoIds: videoIds.slice(0, 10), category });
  }

  async logRestore(videoId) {
    await this.logOperation('RESTORE', { videoId });
  }

  async logPermanentDelete(videoId) {
    await this.logOperation('PERMANENT_DELETE', { videoId });
  }

  async logEmptyTrash(count) {
    await this.logOperation('EMPTY_TRASH', { count });
  }

  getSyncLogFileName() {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `sync_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.log`;
  }

  async writeSyncLog(filename, content) {
    const logPath = path.join(config.paths.logs, 'sync', filename);
    await fs.writeFile(logPath, content, 'utf-8');
    return logPath;
  }

  async appendSyncLog(filename, content) {
    const logPath = path.join(config.paths.logs, 'sync', filename);
    await fs.appendFile(logPath, content + '\n', 'utf-8');
  }
}

const logger = new Logger();
module.exports = logger;