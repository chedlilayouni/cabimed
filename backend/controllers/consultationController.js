const Consultation = require('../models/Consultation');
const RendezVous = require('../models/RendezVous');

// populate imbriqué : on charge le patient, le médecin ET le rendez-vous lié
const populateConsultation = (query) =>
  query
    .populate('patient', 'nom email')
    .populate('medecin', 'nom specialite')
    .populate('rendezVous', 'date motif statut');

// @desc    Liste des consultations (admin : toutes / patient : les siennes)
// @route   GET /api/consultations
// @access  Privé
const getConsultations = async (req, res, next) => {
  try {
    const filtre = req.user.role === 'admin' ? {} : { patient: req.user._id };
    const consultations = await populateConsultation(Consultation.find(filtre)).sort('-createdAt');
    res.status(200).json(consultations);
  } catch (error) {
    next(error);
  }
};

// @desc    Détail d'une consultation
// @route   GET /api/consultations/:id
// @access  Privé
const getConsultationById = async (req, res, next) => {
  try {
    const consultation = await populateConsultation(Consultation.findById(req.params.id));
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation introuvable' });
    }
    const estProprietaire = consultation.patient._id.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !estProprietaire) {
      return res.status(403).json({ message: 'Accès interdit' });
    }
    res.status(200).json(consultation);
  } catch (error) {
    next(error);
  }
};

// @desc    Créer la consultation d'un rendez-vous (compte-rendu + ordonnance)
// @route   POST /api/consultations
// @access  Admin
const createConsultation = async (req, res, next) => {
  try {
    const { rendezVous, symptomes, diagnostic, ordonnance, notes, tarif } = req.body;

    const rdv = await RendezVous.findById(rendezVous);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous introuvable' });
    }
    if (rdv.statut === 'annule') {
      return res.status(400).json({ message: 'Impossible : ce rendez-vous est annulé' });
    }
    const existe = await Consultation.findOne({ rendezVous });
    if (existe) {
      return res.status(400).json({ message: 'Une consultation existe déjà pour ce rendez-vous' });
    }

    // Le patient et le médecin sont recopiés depuis le rendez-vous (pas depuis req.body)
    const consultation = await Consultation.create({
      rendezVous,
      patient: rdv.patient,
      medecin: rdv.medecin,
      symptomes,
      diagnostic,
      ordonnance,
      notes,
      tarif,
    });

    // Le rendez-vous passe automatiquement au statut "terminé"
    rdv.statut = 'termine';
    await rdv.save();

    const complete = await populateConsultation(Consultation.findById(consultation._id));
    res.status(201).json(complete);
  } catch (error) {
    next(error);
  }
};

// @desc    Modifier une consultation
// @route   PUT /api/consultations/:id
// @access  Admin
const updateConsultation = async (req, res, next) => {
  try {
    const { symptomes, diagnostic, ordonnance, notes, tarif } = req.body;
    const consultation = await populateConsultation(
      Consultation.findByIdAndUpdate(
        req.params.id,
        { symptomes, diagnostic, ordonnance, notes, tarif },
        { new: true, runValidators: true }
      )
    );
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation introuvable' });
    }
    res.status(200).json(consultation);
  } catch (error) {
    next(error);
  }
};

// @desc    Supprimer une consultation
// @route   DELETE /api/consultations/:id
// @access  Admin
const deleteConsultation = async (req, res, next) => {
  try {
    const consultation = await Consultation.findByIdAndDelete(req.params.id);
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation introuvable' });
    }
    res.status(200).json({ message: 'Consultation supprimée' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConsultations,
  getConsultationById,
  createConsultation,
  updateConsultation,
  deleteConsultation,
};
