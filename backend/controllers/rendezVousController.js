const RendezVous = require('../models/RendezVous');
const Medecin = require('../models/Medecin');
const User = require('../models/User');
const Consultation = require('../models/Consultation');

// Chaîne de populate réutilisée partout : on remplace les ids par les vraies données
const POPULATE_PATIENT = { path: 'patient', select: 'nom email' };
const POPULATE_MEDECIN = { path: 'medecin', select: 'nom specialite' };

// Vérifie qu'un patient ne consulte que SES rendez-vous
const estProprietaire = (rdv, user) =>
  user.role === 'admin' || rdv.patient._id.toString() === user._id.toString();

// @desc    Liste des rendez-vous (admin : tous / patient : les siens)
// @route   GET /api/rendezvous?statut=confirme
// @access  Privé
const getRendezVous = async (req, res, next) => {
  try {
    const filtre = req.user.role === 'admin' ? {} : { patient: req.user._id };
    if (req.query.statut) filtre.statut = req.query.statut;

    const rdvs = await RendezVous.find(filtre)
      .populate(POPULATE_PATIENT)
      .populate(POPULATE_MEDECIN)
      .sort('-date');
    res.status(200).json(rdvs);
  } catch (error) {
    next(error);
  }
};

// @desc    Détail d'un rendez-vous
// @route   GET /api/rendezvous/:id
// @access  Privé
const getRendezVousById = async (req, res, next) => {
  try {
    const rdv = await RendezVous.findById(req.params.id).populate(POPULATE_PATIENT).populate(POPULATE_MEDECIN);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    if (!estProprietaire(rdv, req.user)) {
      return res.status(403).json({ message: 'Accès interdit' });
    }
    res.status(200).json(rdv);
  } catch (error) {
    next(error);
  }
};

// @desc    Prendre un rendez-vous
// @route   POST /api/rendezvous
// @access  Privé (patient pour lui-même, admin pour n'importe quel patient)
const createRendezVous = async (req, res, next) => {
  try {
    const { medecin, date, motif } = req.body;
    // Un patient réserve toujours pour lui-même ; l'admin choisit le patient
    const patient = req.user.role === 'admin' ? req.body.patient : req.user._id;

    if (!patient || !medecin || !date || !motif) {
      return res.status(400).json({ message: 'Patient, médecin, date et motif sont obligatoires' });
    }

    const medecinDoc = await Medecin.findById(medecin);
    if (!medecinDoc) {
      return res.status(404).json({ message: 'Médecin introuvable' });
    }
    if (!medecinDoc.disponible) {
      return res.status(400).json({ message: "Ce médecin n'est pas disponible actuellement" });
    }
    if (new Date(date) < new Date()) {
      return res.status(400).json({ message: 'La date doit être dans le futur' });
    }

    // Créneau déjà pris chez ce médecin ? ($ne = "not equal")
    const conflit = await RendezVous.findOne({
      medecin,
      date: new Date(date),
      statut: { $ne: 'annule' },
    });
    if (conflit) {
      return res.status(409).json({ message: 'Ce créneau est déjà réservé' }); // 409 = conflit
    }

    const rdv = await RendezVous.create({ patient, medecin, date, motif });

    // Mise à jour de la relation Many-to-Many des DEUX côtés
    await Medecin.findByIdAndUpdate(medecin, { $addToSet: { patients: patient } });
    await User.findByIdAndUpdate(patient, { $addToSet: { medecins: medecin } });

    const rdvComplet = await RendezVous.findById(rdv._id).populate(POPULATE_PATIENT).populate(POPULATE_MEDECIN);
    res.status(201).json(rdvComplet);
  } catch (error) {
    next(error);
  }
};

// @desc    Modifier un rendez-vous
// @route   PUT /api/rendezvous/:id
// @access  Admin : tout modifier / Patient : uniquement annuler le sien
const updateRendezVous = async (req, res, next) => {
  try {
    const rdv = await RendezVous.findById(req.params.id).populate(POPULATE_PATIENT);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    if (!estProprietaire(rdv, req.user)) {
      return res.status(403).json({ message: 'Accès interdit' });
    }

    if (req.user.role === 'patient') {
      // Le patient a seulement le droit d'annuler un rendez-vous non terminé
      if (req.body.statut !== 'annule' || rdv.statut === 'termine') {
        return res.status(403).json({ message: 'Vous pouvez seulement annuler un rendez-vous à venir' });
      }
      rdv.statut = 'annule';
    } else {
      const { statut, date, motif, medecin } = req.body;
      if (statut) rdv.statut = statut;
      if (date) rdv.date = date;
      if (motif) rdv.motif = motif;
      if (medecin) rdv.medecin = medecin;
    }

    await rdv.save(); // save() déclenche les validateurs (ex: enum du statut)
    const rdvComplet = await RendezVous.findById(rdv._id).populate(POPULATE_PATIENT).populate(POPULATE_MEDECIN);
    res.status(200).json(rdvComplet);
  } catch (error) {
    next(error);
  }
};

// @desc    Supprimer un rendez-vous
// @route   DELETE /api/rendezvous/:id
// @access  Admin
const deleteRendezVous = async (req, res, next) => {
  try {
    const rdv = await RendezVous.findById(req.params.id);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    await Consultation.deleteOne({ rendezVous: rdv._id });
    await rdv.deleteOne();
    res.status(200).json({ message: 'Rendez-vous supprimé' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRendezVous,
  getRendezVousById,
  createRendezVous,
  updateRendezVous,
  deleteRendezVous,
};
