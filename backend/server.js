// =============================================================
//  server.js — Point d'entrée de l'API CabiMed
// =============================================================
// 1) Charger les variables d'environnement du fichier .env dans process.env
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

// Import des routeurs (un fichier par ressource)
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const dossierRoutes = require('./routes/dossierRoutes');
const medecinRoutes = require('./routes/medecinRoutes');
const rendezVousRoutes = require('./routes/rendezVousRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();

// 2) CORS : autorise le front-end (Vercel) à appeler l'API (Render).
//    CLIENT_URL peut contenir plusieurs URLs séparées par des virgules.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : '*' }));

// 3) Middleware qui transforme le corps JSON des requêtes en objet JS (req.body)
app.use(express.json());

// Route de santé : permet de vérifier que l'API est en ligne
app.get('/', (req, res) => {
  res.status(200).json({ message: 'API CabiMed opérationnelle 🩺' });
});

// 4) Montage des routes : chaque préfixe est géré par son routeur
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dossiers', dossierRoutes);
app.use('/api/medecins', medecinRoutes);
app.use('/api/rendezvous', rendezVousRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/stats', statsRoutes);

// 5) Middlewares d'erreurs (toujours APRÈS les routes)
app.use(notFound); // route inexistante -> 404
app.use(errorHandler); // toute erreur passée via next(error)

const PORT = process.env.PORT || 5000;

// 6) On démarre le serveur seulement si la connexion MongoDB réussit
connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));
});
