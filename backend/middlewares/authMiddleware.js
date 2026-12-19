const jwt = require('jsonwebtoken');
const User = require('../models/User');

// -------------------------------------------------------------
// protect : middleware "sentinelle"
// Vérifie le header  Authorization: Bearer <token>
// Si le jeton est valide -> on attache l'utilisateur à req.user et on appelle next()
// Sinon -> 401 Non autorisé
// -------------------------------------------------------------
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Non autorisé : aucun jeton fourni' });
  }

  try {
    const token = authHeader.split(' ')[1]; // "Bearer abc.def.ghi" -> "abc.def.ghi"
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // lève une erreur si invalide/expiré

    // On recharge l'utilisateur depuis la BD (sans le mot de passe)
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'Utilisateur introuvable' });
    }

    next(); // tout est bon : on passe au contrôleur
  } catch (error) {
    return res.status(401).json({ message: 'Non autorisé : jeton invalide ou expiré' });
  }
};

// -------------------------------------------------------------
// authorize(...roles) : gestion des rôles
// Exemple : router.post('/', protect, authorize('admin'), createMedecin)
// -------------------------------------------------------------
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès interdit : rôle insuffisant' });
    }
    next();
  };
};

module.exports = { protect, authorize };
