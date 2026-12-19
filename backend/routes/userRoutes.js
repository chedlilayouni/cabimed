const express = require('express');
const { getPatients, getPatientById, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// router.use applique ces middlewares à TOUTES les routes de ce fichier
router.use(protect, authorize('admin'));

router.get('/', getPatients);
router.route('/:id').get(getPatientById).put(updateUser).delete(deleteUser);

module.exports = router;
