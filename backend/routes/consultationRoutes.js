const express = require('express');
const {
  getConsultations,
  getConsultationById,
  createConsultation,
  updateConsultation,
  deleteConsultation,
} = require('../controllers/consultationController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getConsultations).post(authorize('admin'), createConsultation);
router
  .route('/:id')
  .get(getConsultationById)
  .put(authorize('admin'), updateConsultation)
  .delete(authorize('admin'), deleteConsultation);

module.exports = router;
