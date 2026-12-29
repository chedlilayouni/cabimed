# 📘 Guide explicatif — CabiMed (projet MERN)

> **But de ce document :** comprendre **chaque partie du code** pour l'oral (15 points sur 20).
> Lis-le dans l'ordre en ouvrant les fichiers cités à côté. À la fin, une liste de **questions probables du jury** avec les réponses.

---

## 0. Démarrer le projet (à savoir refaire seul)

```bash
# Terminal 1 — API
cd backend
npm install          # installe les dépendances listées dans package.json
npm run seed         # vide la base et insère les données de démo
npm run dev          # lance l'API avec nodemon (redémarre à chaque modification)

# Terminal 2 — Front
cd frontend
npm install
npm run dev          # ouvre http://localhost:5173
```

Comptes : **admin@cabimed.tn / admin123** et **amira@cabimed.tn / patient123**. Le mot de passe admin du site en ligne est différent.
Tests automatiques de l'API : `cd backend` puis `npm run test:api` → **35 tests, tous réussis**.

---

## 1. Vue d'ensemble : comment tout s'enchaîne

```
 Navigateur (React)                 API (Express)                       MongoDB
 ─────────────────                  ─────────────                       ───────
 Login.jsx ──axios.post──►  /api/auth/login ─► authController.login ─► User.findOne()
            ◄── { token } ──                                         ◄─ document
 localStorage.setItem(token)

 MesRendezVous.jsx
   api.get('/rendezvous')
   └ intercepteur ajoute  "Authorization: Bearer <token>"
                      ──►  protect (vérifie le JWT, remplit req.user)
                           └► getRendezVous ─► RendezVous.find().populate() ─► MongoDB
            ◄── JSON ──────────────────────────────────────────────────
   setData(json) → React ré-affiche la page
```

**M**ongoDB = base de données (documents JSON) · **E**xpress = framework serveur HTTP ·
**R**eact = interface · **N**ode.js = exécute le JavaScript côté serveur.

---

## 2. Le back-end (dossier `backend/`)

### 2.1 `server.js` : le point d'entrée
Dans l'ordre :
1. `require('dotenv').config()` charge le fichier `.env` dans `process.env` (MONGO_URI, JWT_SECRET...). Le `.env` **n'est jamais envoyé sur GitHub** (voir `.gitignore`).
2. `app.use(cors(...))` : par défaut, un navigateur **interdit** à un site (Vercel) d'appeler un autre domaine (Render). CORS indique au navigateur quelles origines sont autorisées (`CLIENT_URL`).
3. `app.use(express.json())` : transforme le corps JSON de la requête en objet `req.body`.
4. `app.use('/api/medecins', medecinRoutes)` : toutes les URLs qui commencent par `/api/medecins` sont gérées par ce routeur.
5. `notFound` puis `errorHandler` sont placés **après** les routes : ils ne sont atteints que si aucune route n'a répondu, ou si un contrôleur appelle `next(error)`.
6. `connectDB().then(() => app.listen(PORT))` : on démarre le serveur **seulement après** la connexion à MongoDB.

### 2.2 Middleware : c'est quoi ?
Une fonction `(req, res, next)` qui s'exécute **entre** la requête et la réponse. Elle peut :
- répondre directement (`res.status(401).json(...)`) et arrêter la chaîne ;
- ou appeler `next()` pour passer au middleware ou contrôleur suivant.

Exemple : `router.post('/', protect, authorize('admin'), createMedecin)` exécute `protect`, puis `authorize`, puis `createMedecin`.

### 2.3 Promesses et `async/await`
Les opérations sur la base prennent du temps : elles renvoient une **Promesse** (une valeur qui arrivera plus tard).
- `await` met la fonction en pause jusqu'au résultat, sans bloquer le serveur (les autres requêtes continuent d'être traitées).
- `try { ... } catch (error) { next(error) }` : si la promesse échoue, l'erreur part vers `errorHandler`.
- `Promise.all([...])` (dans `statsController`) lance plusieurs requêtes **en parallèle** et attend qu'elles soient toutes finies. C'est plus rapide que des `await` successifs.

### 2.4 Les 5 modèles (`models/`)

| Modèle | Points clés à expliquer |
|---|---|
| **User** | `unique: true` sur l'email · `select: false` sur le mot de passe (jamais renvoyé par défaut) · `enum: ['admin','patient']` · `medecins: [{ type: ObjectId, ref: 'Medecin' }]` · hook `pre('save')` pour hacher le mot de passe · méthode `matchPassword` |
| **DossierMedical** | `patient: { ref: 'User', unique: true }` : le `unique` garantit **un seul dossier par patient**, donc une relation **1:1** |
| **Medecin** | `patients: [{ type: ObjectId, ref: 'User' }]` : l'autre côté de la relation **Many-to-Many** |
| **RendezVous** | Un `patient` et un `medecin` (une seule référence chacun) : relation **1:N** (un médecin a N rendez-vous) · `statut` en enum |
| **Consultation** | Liée à un `rendezVous` (`unique`) · `ordonnance` est un **tableau de sous-documents** (`medicamentSchema`), stockés dans la consultation sans collection séparée |

`{ timestamps: true }` ajoute automatiquement `createdAt` et `updatedAt`.

#### La relation Many-to-Many (exigence du cahier des charges)
- Un médecin suit **plusieurs** patients : `Medecin.patients = [id1, id2...]`
- Un patient consulte **plusieurs** médecins : `User.medecins = [idA, idB...]`
- Elle est mise à jour **des deux côtés** :
  - automatiquement à la création d'un rendez-vous (`rendezVousController.createRendezVous`) ;
  - manuellement par l'admin (`POST/DELETE /api/medecins/:id/patients/:patientId`).
- `$addToSet` ajoute un id dans le tableau **seulement s'il n'y est pas déjà** (pas de doublon).
- `$pull` retire un id du tableau.

#### `.populate()`
MongoDB ne stocke que des **ids**. `populate` remplace ces ids par les documents complets :
```js
RendezVous.find().populate('patient', 'nom email').populate('medecin', 'nom specialite')
// avant :  { patient: "6b26..." }
// après :  { patient: { _id: "6b26...", nom: "Amira", email: "..." } }
```
Le 2e argument (`'nom email'`) limite les champs chargés.
Où il est utilisé : `userController` (médecins du patient), `medecinController` (patients du médecin), `rendezVousController`, `consultationController` (3 populate) et `statsController`.

### 2.5 Sécurité : bcrypt + JWT

**bcrypt (hachage du mot de passe)** — dans `models/User.js`
- `bcrypt.genSalt(10)` génère un **sel** aléatoire : deux mots de passe identiques donnent deux hash différents.
- `bcrypt.hash(password, salt)` produit un hash **irréversible** : on ne peut pas retrouver le mot de passe.
- Au login, `bcrypt.compare(saisi, hash)` refait le calcul et compare.
- `this.isModified('password')` évite de re-hacher un hash quand on modifie autre chose.
- J'utilise le paquet **`bcryptjs`** : même algorithme et même API que `bcrypt`, mais écrit en pur JavaScript (pas de compilation C++, donc aucun problème d'installation sur Windows ou Render).

**JWT (JSON Web Token)** — `utils/generateToken.js`
- Un JWT contient 3 parties : `header.payload.signature`.
- Le **payload** contient `{ id: user._id }`. Il est lisible par tous, donc **jamais de mot de passe dedans**.
- La **signature** est calculée avec `JWT_SECRET`, connu uniquement du serveur. Si quelqu'un modifie le payload, la signature ne correspond plus et `jwt.verify` refuse le jeton.
- `expiresIn: '7d'` : le jeton expire après 7 jours.

**Le middleware `protect`** — `middlewares/authMiddleware.js`
1. Lit `req.headers.authorization` et vérifie qu'il commence par `Bearer `.
2. `jwt.verify(token, secret)` : lève une erreur si le jeton est faux ou expiré, ce qui donne un **401**.
3. Recharge l'utilisateur depuis la base (`select('-password')`) et le met dans `req.user`.
4. `next()`.

**`authorize('admin')`** : fonction qui **renvoie** un middleware (une *closure*). Si `req.user.role` n'est pas dans la liste, la réponse est **403**.

**Sécurités supplémentaires à citer à l'oral :**
- À l'inscription, le rôle n'est **jamais lu depuis req.body** : un pirate ne peut pas s'inscrire admin (c'est testé).
- Même message « Email ou mot de passe incorrect » dans les deux cas : on ne révèle pas si l'email existe.
- Un patient ne voit que **ses** rendez-vous et consultations (filtre `{ patient: req.user._id }`), et ne voit pas la liste des patients des médecins.
- Le dossier n'accepte qu'une liste blanche de champs (`CHAMPS_AUTORISES`).

### 2.6 Codes HTTP utilisés

| Code | Signification | Exemple dans le projet |
|---|---|---|
| 200 | OK | GET, PUT, DELETE réussis |
| 201 | Créé | register, création de médecin, de RDV, de consultation |
| 400 | Requête invalide | champ manquant, id mal formé, email déjà pris |
| 401 | Non authentifié | pas de jeton, jeton invalide, mauvais mot de passe |
| 403 | Interdit (connecté mais pas le droit) | un patient qui appelle `/api/stats` |
| 404 | Introuvable | médecin inexistant, route inconnue |
| 409 | Conflit | créneau déjà réservé chez ce médecin |
| 500 | Erreur serveur | erreur imprévue |

### 2.7 `errorHandler` (gestion centralisée des erreurs)
Express reconnaît un gestionnaire d'erreurs parce qu'il a **4 paramètres** `(err, req, res, next)`. Il traduit :
- `CastError` (id MongoDB mal formé) en **400**
- `ValidationError` (règle du schéma non respectée) en **400** avec les messages du schéma
- `code 11000` (doublon sur un champ `unique`) en **400**

### 2.8 Les contrôleurs : ce qu'il faut savoir expliquer
- **find / findById / findOne** : lire des documents.
- **create** : crée **et** valide le document, puis déclenche le hook `pre('save')`.
- **findByIdAndUpdate(id, data, { new: true, runValidators: true })** : `new` renvoie le document **après** modification, et `runValidators` applique les règles du schéma.
- **upsert: true** (dossier) : met à jour le document, ou le crée s'il n'existe pas.
- **deleteMany** : suppression en cascade (quand on supprime un patient, on supprime ses RDV et consultations).
- **aggregate** (stats) : `$match` filtre, `$group` regroupe et compte (`$sum: 1`), `$sort` trie. Exemple : nombre de RDV par statut.
- **Règles métier** :
  - pas de RDV dans le passé ;
  - pas deux RDV au même créneau chez le même médecin (409) ;
  - un patient ne peut qu'**annuler** son RDV ;
  - créer une consultation passe le RDV en « terminé » ;
  - une seule consultation par RDV.

### 2.9 Les routes
`router.route('/:id').get(a).put(b).delete(c)` regroupe plusieurs méthodes sur la même URL.
`router.use(protect)` applique `protect` à **toutes** les routes du fichier.
⚠️ Dans `dossierRoutes`, `/me` est déclaré **avant** `/:patientId`, sinon Express prendrait « me » pour un id.

---

## 3. Le front-end (dossier `frontend/`)

### 3.1 Vite + point d'entrée
- **Vite** est l'outil de développement : il lance un serveur rapide et compile le projet (`npm run build` crée le dossier `dist/`).
- `main.jsx` enveloppe l'application dans `BrowserRouter` (routage), puis `AuthProvider` (session), puis `ToastProvider` (notifications). Ces **Providers** rendent leur état accessible partout.
- Les variables d'environnement Vite doivent commencer par `VITE_` : `import.meta.env.VITE_API_URL`.

### 3.2 Les techniques du cours et où elles se trouvent (exigence « 80 % »)

| Technique | Où la montrer |
|---|---|
| Composants réutilisables + props | `components/` : `Modal`, `StatCard`, `Avatar`, `StatusBadge`, `ConsultationCard`, `DossierForm`, `PageHeader`, `EmptyState`... |
| `useState` | partout (formulaires, modales, filtres) |
| `useEffect` | `AuthContext` (vérifie la session au démarrage), `useFetch` (chargement), `Modal` (touche Échap + nettoyage), `MesRendezVous` (lecture de l'URL) |
| `useCallback` / `useMemo` | `useFetch`, `ToastContext` / `RendezVousAdmin` (liste filtrée) |
| Hooks personnalisés | `hooks/useFetch.js`, `hooks/useCountUp.js`, `useAuth()`, `useToast()` |
| Routage | `App.jsx` : routes imbriquées, `<Outlet />`, `<Navigate />`, `NavLink`, `useNavigate`, `useSearchParams`, route 404 `*` |
| Routes protégées | `components/ProtectedRoute.jsx` (connexion + rôle), `GuestRoute` dans `App.jsx` |
| Formulaires contrôlés | `Login`, `Register`, `DossierForm`, `ConsultationForm` (ordonnance dynamique), modales de `Medecins` et `RendezVous` |
| État global | `context/AuthContext.jsx` (Context API) + `ToastContext` |
| Axios | `api/axios.js` : instance avec `baseURL` |
| Intercepteurs | requête : ajoute le jeton · réponse : sur 401, déconnexion et redirection |
| Gestion de session | `localStorage` + vérification `/auth/me` au démarrage + déconnexion |
| Affichage conditionnel | `{loading ? <Loader/> : ...}`, `{error && ...}`, menu selon le rôle, boutons selon le statut |
| Listes + `key` | tous les `.map()` utilisent `key={item._id}` |

### 3.3 `api/axios.js` : les intercepteurs (question presque certaine)
- **Intercepteur de requête** : avant **chaque** appel, il lit le jeton dans `localStorage` et ajoute `Authorization: Bearer <token>`. On n'a donc jamais besoin d'ajouter le jeton à la main dans les pages.
- **Intercepteur de réponse** : si le serveur répond **401** (jeton expiré ou faux), il vide le `localStorage` et redirige vers `/login?expired=1`. La page Login affiche alors « session expirée ». Les routes `/auth/login` et `/auth/register` sont exclues : un mauvais mot de passe doit afficher une erreur, pas rediriger.

### 3.4 `AuthContext.jsx` : le « store » global de la session
- `createContext` crée le contexte et `AuthProvider` contient l'état `user`.
- `useState(() => JSON.parse(localStorage...))` : l'**initialisation paresseuse** relit la session après un rafraîchissement (F5).
- `useEffect(..., [])` : au démarrage, appelle `/auth/me` pour vérifier que le jeton est toujours valide.
- `login`, `register`, `logout` modifient à la fois `localStorage` et l'état. Grâce à l'état, tous les composants qui utilisent `useAuth()` se mettent à jour automatiquement.
- Valeurs exposées : `user`, `loading`, `isAuthenticated`, `isAdmin`, `login`, `register`, `logout`.

**Flux des données :** un composant appelle `useAuth()`, qui fait `useContext(AuthContext)` et renvoie l'objet `value` du Provider. Quand `setUser` est appelé, tous les consommateurs sont ré-affichés.

### 3.5 `ProtectedRoute.jsx`
- Si `loading` : affiche un loader (on attend la vérification de session).
- Si pas d'utilisateur : `<Navigate to="/login" />`.
- Si mauvais rôle (un patient sur `/admin`) : redirection vers son espace.
- Sinon `<Outlet />` affiche la route enfant.

### 3.6 `useFetch.js` (hook personnalisé)
Gère `data`, `loading` et `error` pour un GET. `useCallback` garde la même fonction `fetchData` tant que l'URL ne change pas, et `useEffect([fetchData])` la relance si l'URL change.
Il renvoie aussi `refetch` (recharger après une modification) et `setData` (mettre à jour localement sans recharger).

### 3.7 Formulaires contrôlés
```jsx
const [form, setForm] = useState({ email: '', password: '' });
const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
<input name="email" value={form.email} onChange={handleChange} />
```
- La valeur affichée vient **de l'état React** : React est la « source de vérité ».
- `[e.target.name]` est un nom de propriété calculé, donc une seule fonction suffit pour tous les champs.
- `...form` (spread) copie l'objet : on ne **mute jamais** l'état directement.
- `e.preventDefault()` empêche le rechargement de la page à l'envoi.
- Ordonnance dynamique (`ConsultationForm`) : un tableau dans l'état, modifié avec `map` (changer une ligne), `[...tab, nouvelle]` (ajouter) et `filter` (supprimer).

### 3.8 Design et animations (CSS pur, dans `index.css`)
- **Variables CSS** (`--primary`, `--gradient`...) : toute la charte graphique (turquoise, bleu, rouge cœur) est définie à un seul endroit.
- **Logo** (`Logo.jsx`) : un SVG avec une croix médicale et une ligne de battement cardiaque, animé par `@keyframes heartbeat`.
- **Animations** :
  - `fadeInUp` : apparition des blocs ;
  - `.stagger` + `--i` : les cartes apparaissent l'une après l'autre ;
  - `ecg` : la ligne de l'électrocardiogramme se dessine grâce à `stroke-dashoffset` ;
  - `blob` et `float` : formes décoratives qui bougent ;
  - `growBar` : les barres du graphique poussent ;
  - `scaleIn` : ouverture des modales ;
  - `slideInRight` : notifications ;
  - `pulseRing` : point vert « disponible ».
- **Compteurs animés** : `useCountUp` utilise `requestAnimationFrame` pour passer de 0 à la valeur finale. La fonction de nettoyage du `useEffect` annule l'animation si le composant disparaît.
- **Graphiques sans librairie** (`Charts.jsx`) :
  - barres = des `div` dont la hauteur est en % du maximum ;
  - anneau = des cercles SVG avec `strokeDasharray`.
- **Responsive** : sous 900 px, la sidebar devient un menu coulissant (bouton ☰).

---

## 4. Déploiement (à faire toi-même, avec tes comptes)

### Étape 1 — GitHub
Le dépôt Git local est déjà créé, avec un historique de commits par partie. Crée un dépôt **vide** sur github.com (sans README), puis :
```bash
git remote add origin https://github.com/<ton-compte>/cabimed.git
git push -u origin main
```
Vérifie sur GitHub qu'**aucun fichier `.env`** n'apparaît.
Ensuite, fais des commits réguliers à chaque modification : le jury regarde l'historique.

### Étape 2 — MongoDB Atlas
1. cloud.mongodb.com → créer un cluster **M0 (gratuit)**.
2. *Database Access* → créer un utilisateur et un mot de passe.
3. *Network Access* → ajouter `0.0.0.0/0` (autorise Render à se connecter).
4. *Connect → Drivers* → copier l'URI, puis ajouter le nom de la base :
   `mongodb+srv://user:mdp@cluster0.xxxx.mongodb.net/cabimed?retryWrites=true&w=majority`
5. Pour remplir Atlas avec les données de démo : mets cette URI dans `backend/.env` (MONGO_URI), puis lance `npm run seed` une fois.

### Étape 3 — API sur Render
1. render.com → *New → Web Service* → connecter le dépôt GitHub.
2. **Root Directory :** `backend` · **Build :** `npm install` · **Start :** `npm start`.
3. *Environment* → ajouter :
   - `MONGO_URI` = URI Atlas
   - `JWT_SECRET` = longue chaîne aléatoire
   - `JWT_EXPIRES_IN` = `7d`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = l'URL Vercel (à compléter à l'étape 4)
4. Une fois déployé, ouvre `https://ton-api.onrender.com/` : tu dois voir « API CabiMed opérationnelle ».
   ⚠️ Le plan gratuit **met l'API en veille** : la 1re requête peut prendre environ 50 secondes. Ouvre l'URL avant ta présentation.

### Étape 4 — Front sur Vercel
1. vercel.com → *Add New Project* → même dépôt.
2. **Root Directory :** `frontend` (Vercel détecte Vite tout seul).
3. *Environment Variables* → `VITE_API_URL` = `https://ton-api.onrender.com/api`
4. Déployer. Le fichier `vercel.json` redirige toutes les URLs vers `index.html` : sans lui, un F5 sur `/admin/patients` donnerait une erreur 404.
5. Reviens sur Render, mets `CLIENT_URL` = `https://ton-site.vercel.app` (sans `/` à la fin), puis redéploie.
6. Complète les liens dans `README.md`.

---

## 5. Questions probables du jury (avec réponses)

**Q : Pourquoi ne pas stocker le mot de passe en clair ou chiffré ?**
R : Un hash bcrypt est irréversible : même si la base fuit, on ne peut pas retrouver les mots de passe. Le sel empêche les attaques par tables précalculées, et le coût (10) rend la force brute lente.

**Q : Que contient ton JWT ? Peut-on le modifier ?**
R : L'id de l'utilisateur et la date d'expiration. On peut le décoder (c'est du base64), mais pas le modifier : la signature dépend de `JWT_SECRET`, connu seulement du serveur.

**Q : Différence entre 401 et 403 ?**
R : 401 : on ne sait pas qui tu es (pas de jeton ou jeton invalide). 403 : on sait qui tu es, mais tu n'as pas le droit (un patient sur une route admin).

**Q : Où est ta relation Many-to-Many ?**
R : `Medecin.patients` ↔ `User.medecins`, deux tableaux d'ObjectId avec `ref`. Elle est mise à jour avec `$addToSet` à la création d'un RDV, ou à la main par l'admin. Je la lis avec `populate` (page Patients : les chips des médecins ; page Médecins : bouton « Patients »).

**Q : Que fait `populate` exactement ?**
R : Après la requête principale, Mongoose fait une 2e requête sur la collection référencée (`ref`) et remplace les ids par les documents.

**Q : Pourquoi `select: false` sur le mot de passe ?**
R : Pour qu'il ne soit jamais renvoyé par accident. Au login, je le demande explicitement avec `.select('+password')`.

**Q : Pourquoi un intercepteur plutôt que d'ajouter le header dans chaque appel ?**
R : Pour ne pas répéter le code (principe DRY) et gérer l'expiration du jeton (401) à un seul endroit.

**Q : Que se passe-t-il quand je rafraîchis la page ?**
R : L'état React est perdu, mais `useState` se réinitialise depuis `localStorage`. Puis le `useEffect` de l'AuthContext appelle `/auth/me` pour vérifier que le jeton est encore valide.

**Q : Pourquoi `useEffect` avec `[]` ?**
R : Le tableau de dépendances vide signifie que l'effet s'exécute une seule fois, au montage du composant.

**Q : Pourquoi la protection est-elle faite côté front ET côté back ?**
R : Le front (ProtectedRoute) sert au confort : il cache les pages. La vraie sécurité est côté back (`protect` + `authorize`), car on peut appeler l'API directement sans passer par le site (Postman, curl).

**Q : À quoi sert CORS ?**
R : Le navigateur bloque les appels vers un autre domaine. Le serveur doit autoriser explicitement l'origine du front (`CLIENT_URL`).

**Q : Pourquoi `async/await` ?**
R : Les accès à la base sont asynchrones (ils renvoient des Promesses). `await` rend le code lisible comme du code séquentiel, et `try/catch` gère les erreurs.

**Q : Pourquoi `Promise.all` dans les stats ?**
R : Les 10 requêtes sont indépendantes : elles s'exécutent en parallèle, ce qui est plus rapide.

**Q : C'est quoi `next(error)` ?**
R : Ça saute directement au middleware d'erreur (`errorHandler`), qui envoie une réponse JSON propre avec le bon code.

### Modifications « en direct » qu'on peut te demander (entraîne-toi !)
1. **Ajouter un champ** (ex. `cabinet` sur Medecin) : l'ajouter dans le schéma, dans `createMedecin`/`updateMedecin` (destructuring), puis dans le formulaire de `Medecins.jsx` et dans l'affichage de la carte.
2. **Ajouter un statut de RDV** (ex. `absent`) : l'ajouter dans l'`enum` du modèle, dans `STATUTS` (`utils/format.js`) et dans une classe CSS `.badge-absent`.
3. **Rendre une route accessible à tous** : enlever `protect` de la route.
4. **Changer la durée du jeton** : modifier `JWT_EXPIRES_IN` dans `.env`.
5. **Trier les médecins par expérience** : `.sort('-experience')` dans `getMedecins`.
6. **Ajouter une page** : créer le composant, ajouter une `<Route>` dans `App.jsx` et un lien dans `LIENS` (`DashboardLayout.jsx`).

---

## 6. Récapitulatif des exigences du cahier des charges

| Exigence | Statut | Où |
|---|---|---|
| 5 modèles Mongoose | ✅ | `backend/models/` |
| Relation Many-to-Many avec tableaux d'ObjectIds + ref | ✅ | `Medecin.patients` ↔ `User.medecins` |
| `.populate()` dans les contrôleurs | ✅ | 5 contrôleurs |
| Register / Login | ✅ | `authController.js` |
| Hachage bcrypt | ✅ | `User.js` (hook pre-save) |
| JWT + middleware `protect` (Bearer) | ✅ | `authMiddleware.js` |
| Rôles Admin / Patient | ✅ | `authorize()` + `ProtectedRoute` |
| Dossiers routes/controllers/models/middlewares | ✅ | `backend/` |
| CRUD complet + codes HTTP adaptés | ✅ | 200/201/400/401/403/404/409 |
| Front React : 80 % des techniques | ✅ | voir tableau 3.2 |
| `.gitignore` sans `.env` + README | ✅ | racine |
| Atlas + Render + Vercel | ✅ | https://cabimed-taupe.vercel.app et https://cabimed-api.onrender.com |
| Rapport synthétique | ✅ | `rapport/Rapport_CabiMed.pdf` |

Bon courage pour l'oral ! 💪 Relis chaque fichier en te demandant « pourquoi cette ligne existe ? ».
Si tu ne sais pas répondre pour une ligne, c'est elle qu'il faut retravailler en priorité.
