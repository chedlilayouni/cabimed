// =============================================================
//  Modèle 4 : RendezVous — relation 1:N
//  Un médecin a plusieurs rendez-vous ; un patient a plusieurs rendez-vous.
//  Chaque rendez-vous pointe vers UN médecin et UN patient.
// =============================================================
const mongoose = require('mongoose');

const rendezVousSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medecin: { type: mongoose.Schema.Types.ObjectId, ref: 'Medecin', required: true },
    date: { type: Date, required: [true, 'La date est obligatoire'] },
    motif: { type: String, required: [true, 'Le motif est obligatoire'], trim: true },
    statut: {
      type: String,
      enum: ['en_attente', 'confirme', 'annule', 'termine'],
      default: 'en_attente',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RendezVous', rendezVousSchema);
