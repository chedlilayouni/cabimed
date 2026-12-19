const express = require('express');
const {
  getMedecins,
  getMedecinById,
  createMedecin,
  updateMedecin,
  deleteMedecin,
  addPatientToMedecin,
  removePatientFromMedecin,
} = require('../controllers/medecinController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // toutes les routes nécessitent d'être connecté

router.route('/').get(getMedecins).post(authorize('admin'), createMedecin);

router
  .route('/:id')
  .get(getMedecinById)
  .put(authorize('admin'), updateMedecin)
  .delete(authorize('admin'), deleteMedecin);

// Gestion manuelle de la relation Many-to-Many
router
  .route('/:id/patients/:patientId')
  .post(authorize('admin'), addPatientToMedecin)
  .delete(authorize('admin'), removePatientFromMedecin);

module.exports = router;
