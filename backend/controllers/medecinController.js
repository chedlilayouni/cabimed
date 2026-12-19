const Medecin = require('../models/Medecin');
const User = require('../models/User');
const RendezVous = require('../models/RendezVous');
const Consultation = require('../models/Consultation');

// @desc    Liste des médecins
// @route   GET /api/medecins
// @access  Privé (admin : avec la liste des patients / patient : sans)
const getMedecins = async (req, res, next) => {
  try {
    let query = Medecin.find().sort('nom');
    if (req.user.role === 'admin') {
      query = query.populate('patients', 'nom email'); // N:N
    } else {
      query = query.select('-patients'); // confidentialité : un patient ne voit pas les autres
    }
    const medecins = await query;
    res.status(200).json(medecins);
  } catch (error) {
    next(error);
  }
};

// @desc    Détail d'un médecin
// @route   GET /api/medecins/:id
// @access  Privé
const getMedecinById = async (req, res, next) => {
  try {
    let query = Medecin.findById(req.params.id);
    query = req.user.role === 'admin' ? query.populate('patients', 'nom email') : query.select('-patients');
    const medecin = await query;
    if (!medecin) {
      return res.status(404).json({ message: 'Médecin introuvable' });
    }
    res.status(200).json(medecin);
  } catch (error) {
    next(error);
  }
};

// @desc    Ajouter un médecin
// @route   POST /api/medecins
// @access  Admin
const createMedecin = async (req, res, next) => {
  try {
    const { nom, specialite, email, telephone, experience, bio, disponible } = req.body;
    const medecin = await Medecin.create({ nom, specialite, email, telephone, experience, bio, disponible });
    res.status(201).json(medecin); // 201 = ressource créée
  } catch (error) {
    next(error);
  }
};

// @desc    Modifier un médecin
// @route   PUT /api/medecins/:id
// @access  Admin
const updateMedecin = async (req, res, next) => {
  try {
    const { nom, specialite, email, telephone, experience, bio, disponible } = req.body;
    const medecin = await Medecin.findByIdAndUpdate(
      req.params.id,
      { nom, specialite, email, telephone, experience, bio, disponible },
      { new: true, runValidators: true }
    ).populate('patients', 'nom email');
    if (!medecin) {
      return res.status(404).json({ message: 'Médecin introuvable' });
    }
    res.status(200).json(medecin);
  } catch (error) {
    next(error);
  }
};

// @desc    Supprimer un médecin (et ses rendez-vous / consultations)
// @route   DELETE /api/medecins/:id
// @access  Admin
const deleteMedecin = async (req, res, next) => {
  try {
    const medecin = await Medecin.findById(req.params.id);
    if (!medecin) {
      return res.status(404).json({ message: 'Médecin introuvable' });
    }
    await RendezVous.deleteMany({ medecin: medecin._id });
    await Consultation.deleteMany({ medecin: medecin._id });
    // On retire ce médecin du tableau "medecins" de tous les patients (N:N)
    await User.updateMany({}, { $pull: { medecins: medecin._id } });
    await medecin.deleteOne();
    res.status(200).json({ message: 'Médecin supprimé avec succès' });
  } catch (error) {
    next(error);
  }
};

// @desc    Associer un patient à un médecin (N:N, des deux côtés)
// @route   POST /api/medecins/:id/patients/:patientId
// @access  Admin
const addPatientToMedecin = async (req, res, next) => {
  try {
    const { id, patientId } = req.params;
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Patient introuvable' });
    }
    // $addToSet : ajoute dans le tableau SANS créer de doublon
    const medecin = await Medecin.findByIdAndUpdate(
      id,
      { $addToSet: { patients: patientId } },
      { new: true }
    ).populate('patients', 'nom email');
    if (!medecin) {
      return res.status(404).json({ message: 'Médecin introuvable' });
    }
    await User.findByIdAndUpdate(patientId, { $addToSet: { medecins: id } });
    res.status(200).json(medecin);
  } catch (error) {
    next(error);
  }
};

// @desc    Dissocier un patient d'un médecin
// @route   DELETE /api/medecins/:id/patients/:patientId
// @access  Admin
const removePatientFromMedecin = async (req, res, next) => {
  try {
    const { id, patientId } = req.params;
    // $pull : retire l'élément du tableau
    const medecin = await Medecin.findByIdAndUpdate(
      id,
      { $pull: { patients: patientId } },
      { new: true }
    ).populate('patients', 'nom email');
    if (!medecin) {
      return res.status(404).json({ message: 'Médecin introuvable' });
    }
    await User.findByIdAndUpdate(patientId, { $pull: { medecins: id } });
    res.status(200).json(medecin);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMedecins,
  getMedecinById,
  createMedecin,
  updateMedecin,
  deleteMedecin,
  addPatientToMedecin,
  removePatientFromMedecin,
};
