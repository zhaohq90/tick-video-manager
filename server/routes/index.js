const express = require('express');

const videosRouter = require('./videos');
const trashRouter = require('./trash');
const syncRouter = require('./sync');
const followingRouter = require('./following');

const router = express.Router();

router.use('/videos', videosRouter);
router.use('/trash', trashRouter);
router.use('/sync', syncRouter);
router.use('/following', followingRouter);

module.exports = router;