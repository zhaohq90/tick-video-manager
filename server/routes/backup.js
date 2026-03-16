const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');

router.get('/', (req, res) => {
  try {
    const backups = dataService.getBackups();
    res.json({ backups });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { description } = req.body;
    const backup = await dataService.createBackup(description || '');
    res.json({ 
      success: true, 
      message: '备份创建成功',
      backup 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:filename/restore', async (req, res) => {
  try {
    await dataService.restoreBackup(req.params.filename);
    res.json({ 
      success: true, 
      message: '备份恢复成功，数据已重新加载' 
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/:filename', async (req, res) => {
  try {
    await dataService.deleteBackup(req.params.filename);
    res.json({ success: true, message: '备份已删除' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;