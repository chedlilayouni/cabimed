const User = require('../models/User');
const DossierMedical = require('../models/DossierMedical');
const Medecin = require('../models/Medecin');
const RendezVous = require('../models/RendezVous');
const Consultation = require('../models/Consultation');

// @desc    Liste des patients (avec leurs médecins grâce à populate)
// @route   GET /api/users
// @access  Admin
const getPatients = async (req, res, next) => {
  try {
    const patients = await User.find({ role: 'patient' })
      .populate('medecins', 'nom specialite') // N:N -> on remplace les ids par les docs
      .sort('-createdAt');
    res.status(200).json(patients);
  } catch (error) {
    next(error);
  }
};

// @desc    Détail d'un patient + son dossier médical
// @route   GET /api/users/:id
// @access  Admin
const getPatientById = async (req, res, next) => {
  try {
    const patient = await User.findById(req.params.id).populate('medecins', 'nom specialite');
    if (!patient) {
      return res.status(404).json({ message: 'Patient introuvable' });
    }
    const dossier = await DossierMedical.findOne({ patient: patient._id });
    res.status(200).json({ patient, dossier });
  } catch (error) {
    next(error);
  }
};

// @desc    Modifier un utilisateur (nom, email, rôle)
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res, next) => {
  try {
    const { nom, email, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { nom, email, role },
      { new: true, runValidators: true } // new: renvoie le document APRÈS modification
    );
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Supprimer un patient et toutes ses données liées
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    if (user._id.equals(req.user._id)) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
    }

    // Suppression "en cascade" des documents liés
    await DossierMedical.deleteOne({ patient: user._id });
    await RendezVous.deleteMany({ patient: user._id });
    await Consultation.deleteMany({ patient: user._id });
    // On retire le patient du tableau "patients" de tous les médecins (N:N)
    await Medecin.updateMany({}, { $pull: { patients: user._id } });
    await user.deleteOne();

    res.status(200).json({ message: 'Patient supprimé avec succès' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPatients, getPatientById, updateUser, deleteUser };
