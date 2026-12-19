const User = require('../models/User');
const Medecin = require('../models/Medecin');
const RendezVous = require('../models/RendezVous');
const Consultation = require('../models/Consultation');

// @desc    Statistiques du tableau de bord admin
// @route   GET /api/stats
// @access  Admin
const getStats = async (req, res, next) => {
  try {
    const debutJour = new Date();
    debutJour.setHours(0, 0, 0, 0);
    const finJour = new Date();
    finJour.setHours(23, 59, 59, 999);

    const il_y_a_6_mois = new Date();
    il_y_a_6_mois.setMonth(il_y_a_6_mois.getMonth() - 5);
    il_y_a_6_mois.setDate(1);
    il_y_a_6_mois.setHours(0, 0, 0, 0);

    // Promise.all lance toutes les requêtes EN PARALLÈLE et attend qu'elles finissent toutes
    const [
      totalPatients,
      totalMedecins,
      totalRendezVous,
      totalConsultations,
      rdvAujourdhui,
      parStatut,
      parMois,
      parSpecialite,
      revenus,
      prochainsRdv,
    ] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Medecin.countDocuments(),
      RendezVous.countDocuments(),
      Consultation.countDocuments(),
      RendezVous.countDocuments({ date: { $gte: debutJour, $lte: finJour }, statut: { $ne: 'annule' } }),

      // Agrégation : nombre de rendez-vous groupés par statut
      RendezVous.aggregate([{ $group: { _id: '$statut', total: { $sum: 1 } } }]),

      // Rendez-vous par mois sur les 6 derniers mois
      RendezVous.aggregate([
        { $match: { date: { $gte: il_y_a_6_mois } } },
        {
          $group: {
            _id: { annee: { $year: '$date' }, mois: { $month: '$date' } },
            total: { $sum: 1 },
          },
        },
        { $sort: { '_id.annee': 1, '_id.mois': 1 } },
      ]),

      // Nombre de médecins par spécialité
      Medecin.aggregate([
        { $group: { _id: '$specialite', total: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),

      // Somme des tarifs de toutes les consultations
      Consultation.aggregate([{ $group: { _id: null, total: { $sum: '$tarif' } } }]),

      // Les 5 prochains rendez-vous à venir
      RendezVous.find({ date: { $gte: new Date() }, statut: { $in: ['en_attente', 'confirme'] } })
        .populate('patient', 'nom')
        .populate('medecin', 'nom specialite')
        .sort('date')
        .limit(5),
    ]);

    res.status(200).json({
      totalPatients,
      totalMedecins,
      totalRendezVous,
      totalConsultations,
      rdvAujourdhui,
      revenus: revenus[0]?.total || 0,
      parStatut,
      parMois,
      parSpecialite,
      prochainsRdv,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
