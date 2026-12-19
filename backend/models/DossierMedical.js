// =============================================================
//  Modèle 2 : DossierMedical — relation 1:1 avec User (le patient)
// =============================================================
const mongoose = require('mongoose');

const dossierMedicalSchema = new mongoose.Schema(
  {
    // unique: true garantit qu'un patient n'a qu'UN seul dossier (1:1)
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    dateNaissance: { type: Date },
    sexe: { type: String, enum: ['Homme', 'Femme', ''], default: '' },
    telephone: { type: String, trim: true, default: '' },
    adresse: { type: String, trim: true, default: '' },
    groupeSanguin: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Inconnu'],
      default: 'Inconnu',
    },
    poids: { type: Number, min: 0 }, // en kg
    taille: { type: Number, min: 0 }, // en cm
    allergies: [{ type: String, trim: true }],
    antecedents: { type: String, default: '' }, // maladies chroniques, opérations...
  },
  { timestamps: true }
);

module.exports = mongoose.model('DossierMedical', dossierMedicalSchema);
