const User = require('../models/User');
const DossierMedical = require('../models/DossierMedical');
const generateToken = require('../utils/generateToken');

// Petite fonction pour ne renvoyer que les infos utiles (jamais le mot de passe)
const userResponse = (user, token) => ({
  _id: user._id,
  nom: user.nom,
  email: user.email,
  role: user.role,
  token,
});

// @desc    Inscription d'un nouveau patient
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { nom, email, password } = req.body;

    if (!nom || !email || !password) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }

    // Sécurité : le rôle n'est PAS lu depuis req.body -> personne ne peut s'inscrire "admin"
    // Le mot de passe est haché automatiquement par le hook pre('save') du modèle
    const user = await User.create({ nom, email, password });

    // Relation 1:1 : on crée un dossier médical vide pour ce patient
    await DossierMedical.create({ patient: user._id });

    res.status(201).json(userResponse(user, generateToken(user._id)));
  } catch (error) {
    next(error);
  }
};

// @desc    Connexion
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe obligatoires' });
    }

    // select('+password') car le champ est en select:false dans le schéma
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // Même message dans les 2 cas : on ne révèle pas si l'email existe
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    res.status(200).json(userResponse(user, generateToken(user._id)));
  } catch (error) {
    next(error);
  }
};

// @desc    Profil de l'utilisateur connecté
// @route   GET /api/auth/me
// @access  Privé (protect)
const getMe = async (req, res) => {
  // req.user a été rempli par le middleware protect
  res.status(200).json(req.user);
};

module.exports = { register, login, getMe };
