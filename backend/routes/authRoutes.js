const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', register); // public
router.post('/login', login); // public
router.get('/me', protect, getMe); // privé : protect s'exécute AVANT getMe

module.exports = router;
