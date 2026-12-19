const express = require('express');
const {
  getMonDossier,
  updateMonDossier,
  getDossierByPatient,
  updateDossierByPatient,
} = require('../controllers/dossierController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

// ⚠️ "/me" doit être déclaré AVANT "/:patientId", sinon "me" serait pris pour un id
router.route('/me').get(getMonDossier).put(updateMonDossier);
router
  .route('/:patientId')
  .get(authorize('admin'), getDossierByPatient)
  .put(authorize('admin'), updateDossierByPatient);

module.exports = router;
