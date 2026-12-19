const express = require('express');
const { getStats } = require('../controllers/statsController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, authorize('admin'), getStats);

module.exports = router;
