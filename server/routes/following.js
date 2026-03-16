const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');

router.get('/authors', (req, res) => {
  const authors = dataService.getFollowingAuthors();
  res.json({ authors, total: authors.length });
});

router.get('/authors/:id/videos', (req, res) => {
  const videos = dataService.getAuthorVideos(req.params.id);
  res.json({ videos, total: videos.length });
});

module.exports = router;