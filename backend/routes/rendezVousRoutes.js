const express = require('express');
const {
  getRendezVous,
  getRendezVousById,
  createRendezVous,
  updateRendezVous,
  deleteRendezVous,
} = require('../controllers/rendezVousController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getRendezVous).post(createRendezVous);
router
  .route('/:id')
  .get(getRendezVousById)
  .put(updateRendezVous) // le contrôleur vérifie lui-même le rôle
  .delete(authorize('admin'), deleteRendezVous);

module.exports = router;
