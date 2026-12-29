# 🩺 CabiMed — Gestion de cabinet médical (MERN)

Application web complète de gestion de cabinet médical : prise de rendez-vous en ligne, dossiers médicaux,
consultations avec ordonnances et tableau de bord administrateur.

**Stack :** MongoDB · Express · React (Vite) · Node.js — sécurisée par **JWT** et **bcrypt**.

| | Lien |
|---|---|
| 🌐 Front-end (Vercel) | https://cabimed-taupe.vercel.app |
| ⚙️ API (Render) | https://cabimed-api.onrender.com |

---

## ✨ Fonctionnalités

**Patient**
- Inscription / connexion (JWT)
- Liste des médecins, filtre par spécialité, réservation d'un rendez-vous
- Suivi et annulation de ses rendez-vous
- Consultation de ses comptes-rendus et ordonnances
- Gestion de son dossier médical (groupe sanguin, allergies, antécédents...)

**Administrateur**
- Tableau de bord : statistiques, graphiques (rendez-vous par mois, statuts), prochains rendez-vous
- CRUD médecins + association patients ↔ médecins (Many-to-Many)
- Gestion des rendez-vous (confirmer, annuler, supprimer, créer)
- Rédaction des consultations avec ordonnance dynamique
- Gestion des patients et de leurs dossiers médicaux

## 🗃️ Les 5 modèles Mongoose

| # | Modèle | Rôle | Relation |
|---|---|---|---|
| 1 | `User` | Utilisateur (admin / patient) | — |
| 2 | `DossierMedical` | Profil médical du patient | **1:1** avec User |
| 3 | `Medecin` | Médecin du cabinet | **N:N** avec User (`patients[]` ↔ `medecins[]`) |
| 4 | `RendezVous` | Rendez-vous | **1:N** (un médecin / patient → plusieurs RDV) |
| 5 | `Consultation` | Compte-rendu + ordonnance | Interaction liée à un RendezVous |

## 📁 Structure

```
backend/
  config/db.js            connexion MongoDB
  models/                 5 modèles Mongoose
  controllers/            logique métier (CRUD, populate, stats)
  routes/                 définition des routes Express
  middlewares/            protect (JWT), authorize (rôles), gestion des erreurs
  utils/generateToken.js  création du JWT
  seed.js                 données de démonstration
  tests/api.test.js       35 tests automatiques de l'API
frontend/
  src/api/axios.js        instance Axios + intercepteurs
  src/context/            AuthContext (session), ToastContext (notifications)
  src/hooks/              useFetch, useCountUp
  src/components/         composants réutilisables
  src/layouts/            DashboardLayout (sidebar + topbar)
  src/pages/              pages publiques, admin et patient
```

## 🚀 Lancer le projet en local

Prérequis : Node.js 18+ et MongoDB (local ou Atlas).

```bash
# 1. Back-end
cd backend
npm install
cp .env.example .env      # puis remplir les valeurs
npm run seed              # données de démonstration
npm run dev               # API sur http://localhost:5000

# 2. Front-end (autre terminal)
cd frontend
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

**Comptes de démonstration** (base locale uniquement, créés par `npm run seed` ; le mot de passe admin du site en ligne est différent) :

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@cabimed.tn | admin123 |
| Patient | amira@cabimed.tn | patient123 |

**Tests de l'API** (API lancée, base locale) : `cd backend && npm run test:api`

## 🔌 Routes de l'API

| Méthode | Route | Accès |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Public |
| GET | `/api/auth/me` | Connecté |
| GET/PUT/DELETE | `/api/users` · `/api/users/:id` | Admin |
| GET/PUT | `/api/dossiers/me` | Connecté |
| GET/PUT | `/api/dossiers/:patientId` | Admin |
| GET | `/api/medecins` · `/api/medecins/:id` | Connecté |
| POST/PUT/DELETE | `/api/medecins` · `/api/medecins/:id` | Admin |
| POST/DELETE | `/api/medecins/:id/patients/:patientId` | Admin (N:N) |
| GET/POST | `/api/rendezvous` | Connecté (patient : les siens) |
| PUT | `/api/rendezvous/:id` | Admin / patient (annulation) |
| DELETE | `/api/rendezvous/:id` | Admin |
| GET | `/api/consultations` · `/api/consultations/:id` | Connecté (patient : les siennes) |
| POST/PUT/DELETE | `/api/consultations` · `/api/consultations/:id` | Admin |
| GET | `/api/stats` | Admin |

## ☁️ Déploiement

- **Base de données :** MongoDB Atlas (cluster M0 gratuit)
- **API :** Render.com (Root directory `backend`, build `npm install`, start `npm start`)
- **Front :** Vercel (Root directory `frontend`, framework Vite, variable `VITE_API_URL`)

Le détail pas à pas se trouve dans [GUIDE_EXPLICATIF.md](GUIDE_EXPLICATIF.md).
