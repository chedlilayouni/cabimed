// =============================================================
//  Modèle 5 : Consultation — l'interaction (compte-rendu médical)
//  Créée par l'admin après un rendez-vous : diagnostic + ordonnance.
// =============================================================
const mongoose = require('mongoose');

// Sous-schéma : une ligne de l'ordonnance (pas de collection séparée)
const medicamentSchema = new mongoose.Schema(
  {
    medicament: { type: String, required: true, trim: true },
    posologie: { type: String, default: '' }, // ex: "1 comprimé matin et soir"
    duree: { type: String, default: '' }, // ex: "7 jours"
  },
  { _id: false }
);

const consultationSchema = new mongoose.Schema(
  {
    // unique : un rendez-vous ne donne qu'une seule consultation
    rendezVous: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RendezVous',
      required: true,
      unique: true,
    },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medecin: { type: mongoose.Schema.Types.ObjectId, ref: 'Medecin', required: true },
    symptomes: { type: String, default: '' },
    diagnostic: { type: String, required: [true, 'Le diagnostic est obligatoire'] },
    ordonnance: [medicamentSchema],
    notes: { type: String, default: '' },
    tarif: { type: Number, min: 0, default: 0 }, // en dinars (DT)
  },
  { timestamps: true }
);

module.exports = mongoose.model('Consultation', consultationSchema);
