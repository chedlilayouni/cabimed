// =============================================================
//  Test automatique de l'API (sans librairie : fetch natif de Node 18+)
//  1) lancer l'API :  npm run dev     2) dans un autre terminal :  npm run test:api
//  ⚠️ À lancer sur la base LOCALE après "npm run seed"
// =============================================================
const API = process.env.API_URL || 'http://localhost:5000/api';
let ok = 0;
let ko = 0;

const check = (nom, condition) => {
  if (condition) {
    ok++;
    console.log(`  ✅ ${nom}`);
  } else {
    ko++;
    console.log(`  ❌ ${nom}`);
  }
};

const req = async (method, url, { token, body } = {}) => {
  const res = await fetch(API + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
};

const run = async () => {
  console.log('\n🔐 Authentification');
  const email = `test${Date.now()}@cabimed.tn`;
  let r = await req('POST', '/auth/register', { body: { nom: 'Patient Test', email, password: 'secret123', role: 'admin' } });
  check('register -> 201 + token', r.status === 201 && r.data.token);
  check("register ignore le rôle 'admin' envoyé", r.data.role === 'patient');
  const patientToken = r.data.token;
  const patientId = r.data._id;

  r = await req('POST', '/auth/register', { body: { nom: 'X', email, password: 'secret123' } });
  check('register email déjà utilisé -> 400', r.status === 400);

  r = await req('POST', '/auth/login', { body: { email, password: 'mauvais' } });
  check('login mauvais mot de passe -> 401', r.status === 401);

  r = await req('POST', '/auth/login', { body: { email: 'admin@cabimed.tn', password: 'admin123' } });
  check('login admin -> 200', r.status === 200 && r.data.role === 'admin');
  const adminToken = r.data.token;

  r = await req('GET', '/auth/me');
  check('route privée sans jeton -> 401', r.status === 401);
  r = await req('GET', '/auth/me', { token: 'abc.def.ghi' });
  check('route privée jeton invalide -> 401', r.status === 401);
  r = await req('GET', '/auth/me', { token: patientToken });
  check('GET /auth/me avec jeton -> 200 sans mot de passe', r.status === 200 && r.data.password === undefined);

  console.log('\n🛡️  Rôles');
  r = await req('GET', '/users', { token: patientToken });
  check('patient -> /users interdit (403)', r.status === 403);
  r = await req('GET', '/stats', { token: patientToken });
  check('patient -> /stats interdit (403)', r.status === 403);
  r = await req('POST', '/medecins', { token: patientToken, body: { nom: 'X', specialite: 'Y' } });
  check('patient ne peut pas créer de médecin (403)', r.status === 403);

  console.log('\n👨‍⚕️ Médecins (CRUD)');
  r = await req('POST', '/medecins', { token: adminToken, body: { nom: 'Dr. Test', specialite: 'Neurologie', experience: 3 } });
  check('create médecin -> 201', r.status === 201);
  const medecinId = r.data._id;
  r = await req('POST', '/medecins', { token: adminToken, body: { nom: 'Sans spécialité' } });
  check('validation Mongoose -> 400', r.status === 400);
  r = await req('PUT', `/medecins/${medecinId}`, { token: adminToken, body: { experience: 4 } });
  check('update médecin -> 200', r.status === 200 && r.data.experience === 4);
  r = await req('GET', '/medecins/123', { token: adminToken });
  check('id invalide -> 400', r.status === 400);
  r = await req('GET', '/medecins', { token: patientToken });
  check('patient voit les médecins sans leurs patients', r.status === 200 && r.data[0].patients === undefined);

  console.log('\n📋 Dossier médical (1:1)');
  r = await req('GET', '/dossiers/me', { token: patientToken });
  check('dossier créé automatiquement au register', r.status === 200 && r.data.patient._id === patientId);
  r = await req('PUT', '/dossiers/me', { token: patientToken, body: { groupeSanguin: 'B+', allergies: ['Pollen'] } });
  check('update dossier -> 200', r.status === 200 && r.data.groupeSanguin === 'B+');

  console.log('\n📅 Rendez-vous (1:N) + Many-to-Many');
  const demain = new Date(Date.now() + 86400000);
  demain.setHours(13, 0, 0, 0);
  r = await req('POST', '/rendezvous', { token: patientToken, body: { medecin: medecinId, date: demain, motif: 'Migraine' } });
  check('create rdv -> 201 + populate', r.status === 201 && r.data.medecin.nom === 'Dr. Test');
  const rdvId = r.data._id;
  r = await req('POST', '/rendezvous', { token: patientToken, body: { medecin: medecinId, date: demain, motif: 'Doublon' } });
  check('créneau déjà réservé -> 409', r.status === 409);
  r = await req('POST', '/rendezvous', { token: patientToken, body: { medecin: medecinId, date: '2020-01-01', motif: 'Passé' } });
  check('date passée -> 400', r.status === 400);

  r = await req('GET', `/medecins/${medecinId}`, { token: adminToken });
  check('N:N : le patient est dans medecin.patients (populate)', r.data.patients.some((p) => p._id === patientId));
  r = await req('GET', `/users/${patientId}`, { token: adminToken });
  check('N:N : le médecin est dans user.medecins (populate)', r.data.patient.medecins.some((m) => m._id === medecinId));

  r = await req('GET', '/rendezvous', { token: patientToken });
  check('patient ne voit que ses rdv', r.status === 200 && r.data.length === 1);
  r = await req('PUT', `/rendezvous/${rdvId}`, { token: patientToken, body: { statut: 'confirme' } });
  check('patient ne peut pas confirmer (403)', r.status === 403);
  r = await req('PUT', `/rendezvous/${rdvId}`, { token: adminToken, body: { statut: 'confirme' } });
  check('admin confirme -> 200', r.status === 200 && r.data.statut === 'confirme');

  console.log('\n🩺 Consultations');
  r = await req('POST', '/consultations', {
    token: adminToken,
    body: { rendezVous: rdvId, diagnostic: 'Migraine sans aura', ordonnance: [{ medicament: 'Ibuprofène', posologie: '400mg', duree: '3 jours' }], tarif: 60 },
  });
  check('create consultation -> 201', r.status === 201 && r.data.patient.nom === 'Patient Test');
  const consultId = r.data._id;
  r = await req('GET', `/rendezvous/${rdvId}`, { token: patientToken });
  check('le rdv passe en "termine"', r.data.statut === 'termine');
  r = await req('POST', '/consultations', { token: adminToken, body: { rendezVous: rdvId, diagnostic: 'x' } });
  check('2e consultation pour le même rdv -> 400', r.status === 400);
  r = await req('GET', '/consultations', { token: patientToken });
  check('patient voit sa consultation', r.data.length === 1 && r.data[0].rendezVous.motif === 'Migraine');

  console.log('\n📊 Statistiques');
  r = await req('GET', '/stats', { token: adminToken });
  check('stats admin -> 200', r.status === 200 && r.data.totalPatients >= 1 && Array.isArray(r.data.parMois));

  console.log('\n🧹 Suppressions');
  r = await req('DELETE', `/consultations/${consultId}`, { token: adminToken });
  check('delete consultation -> 200', r.status === 200);
  r = await req('DELETE', `/medecins/${medecinId}`, { token: adminToken });
  check('delete médecin -> 200', r.status === 200);
  r = await req('DELETE', `/users/${patientId}`, { token: adminToken });
  check('delete patient -> 200', r.status === 200);
  r = await req('GET', '/nimporte-quoi');
  check('route inconnue -> 404', r.status === 404);

  console.log(`\nRésultat : ${ok} réussis, ${ko} échoués\n`);
  process.exit(ko > 0 ? 1 : 0);
};

run().catch((e) => {
  console.error('Erreur : API injoignable ?', e.message);
  process.exit(1);
});
