// =============================================================
//  Modèle 3 : Medecin — relation Many-to-Many avec User (patients)
//  Un médecin suit plusieurs patients, un patient consulte plusieurs médecins.
//  On stocke un tableau d'ObjectIds des DEUX côtés :
//     Medecin.patients  -> [User]
//     User.medecins     -> [Medecin]
// =============================================================
const mongoose = require('mongoose');

const medecinSchema = new mongoose.Schema(
  {
    nom: { type: String, required: [true, 'Le nom est obligatoire'], trim: true },
    specialite: {
      type: String,
      required: [true, 'La spécialité est obligatoire'],
      trim: true,
    },
    email: { type: String, trim: true, lowercase: true, default: '' },
    telephone: { type: String, trim: true, default: '' },
    experience: { type: Number, min: 0, default: 0 }, // années d'expérience
    bio: { type: String, default: '' },
    disponible: { type: Boolean, default: true },
    // Tableau d'ObjectIds + ref -> permet .populate('patients')
    patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medecin', medecinSchema);
