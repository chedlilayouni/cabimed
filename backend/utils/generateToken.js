const jwt = require('jsonwebtoken');

// Crée un JWT signé contenant l'id de l'utilisateur (le "payload").
// Le secret (JWT_SECRET) n'est connu que du serveur : personne ne peut fabriquer un faux jeton.
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
