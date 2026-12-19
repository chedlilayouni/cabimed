// =============================================================
//  Modèle 1 : User (utilisateur) — rôles : admin | patient
// =============================================================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est obligatoire'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true, // index unique dans MongoDB
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est obligatoire'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
      select: false, // jamais renvoyé par défaut dans les requêtes find()
    },
    role: {
      type: String,
      enum: ['admin', 'patient'],
      default: 'patient',
    },
    // Relation Many-to-Many (côté patient) : les médecins qui suivent ce patient
    medecins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Medecin' }],
  },
  { timestamps: true } // ajoute createdAt et updatedAt automatiquement
);

// Hook "pre save" : avant chaque sauvegarde, on hache le mot de passe s'il a changé
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return; // évite de re-hacher un hash
  const salt = await bcrypt.genSalt(10); // "sel" aléatoire, coût 10
  this.password = await bcrypt.hash(this.password, salt);
});

// Méthode d'instance : compare un mot de passe saisi avec le hash stocké
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
