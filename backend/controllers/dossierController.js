const DossierMedical = require('../models/DossierMedical');
const User = require('../models/User');

// Champs que l'on autorise à modifier (on ignore tout le reste, ex: "patient")
const CHAMPS_AUTORISES = [
  'dateNaissance', 'sexe', 'telephone', 'adresse', 'groupeSanguin',
  'poids', 'taille', 'allergies', 'antecedents',
];

const filtrerChamps = (body) => {
  const data = {};
  CHAMPS_AUTORISES.forEach((champ) => {
    if (body[champ] !== undefined) data[champ] = body[champ];
  });
  return data;
};

// Trouve le dossier d'un patient ou le crée s'il n'existe pas encore
const trouverOuCreer = async (patientId) => {
  let dossier = await DossierMedical.findOne({ patient: patientId }).populate('patient', 'nom email');
  if (!dossier) {
    await DossierMedical.create({ patient: patientId });
    dossier = await DossierMedical.findOne({ patient: patientId }).populate('patient', 'nom email');
  }
  return dossier;
};

// @desc    Mon dossier médical
// @route   GET /api/dossiers/me
// @access  Privé
const getMonDossier = async (req, res, next) => {
  try {
    const dossier = await trouverOuCreer(req.user._id);
    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

// @desc    Modifier mon dossier médical
// @route   PUT /api/dossiers/me
// @access  Privé
const updateMonDossier = async (req, res, next) => {
  try {
    const dossier = await DossierMedical.findOneAndUpdate(
      { patient: req.user._id },
      filtrerChamps(req.body),
      { new: true, upsert: true, runValidators: true } // upsert : crée s'il n'existe pas
    ).populate('patient', 'nom email');
    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

// @desc    Dossier d'un patient
// @route   GET /api/dossiers/:patientId
// @access  Admin
const getDossierByPatient = async (req, res, next) => {
  try {
    const patient = await User.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient introuvable' });
    }
    const dossier = await trouverOuCreer(patient._id);
    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

// @desc    Modifier le dossier d'un patient
// @route   PUT /api/dossiers/:patientId
// @access  Admin
const updateDossierByPatient = async (req, res, next) => {
  try {
    const patient = await User.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient introuvable' });
    }
    const dossier = await DossierMedical.findOneAndUpdate(
      { patient: patient._id },
      filtrerChamps(req.body),
      { new: true, upsert: true, runValidators: true }
    ).populate('patient', 'nom email');
    res.status(200).json(dossier);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMonDossier, updateMonDossier, getDossierByPatient, updateDossierByPatient };
