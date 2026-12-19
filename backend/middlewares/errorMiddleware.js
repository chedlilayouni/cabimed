// Route introuvable -> crée une erreur 404 et la passe au gestionnaire d'erreurs
const notFound = (req, res, next) => {
  const error = new Error(`Route introuvable : ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Gestionnaire d'erreurs central (Express le reconnaît grâce à ses 4 paramètres)
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Si aucun code d'erreur n'a été défini, c'est une erreur serveur (500)
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message;

  // Id MongoDB mal formé (ex: /api/medecins/123)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Identifiant invalide';
  }

  // Erreurs de validation Mongoose (champ obligatoire manquant, enum...)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  // Doublon sur un champ unique (ex: email déjà utilisé)
  if (err.code === 11000) {
    statusCode = 400;
    message = `Valeur déjà utilisée : ${Object.keys(err.keyValue).join(', ')}`;
  }

  res.status(statusCode).json({
    message,
    // La pile d'appels n'est montrée qu'en développement
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
