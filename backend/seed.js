// =============================================================
//  seed.js — Remplit la base avec des données de démonstration
//  Lancement :  npm run seed
//  ⚠️ Vide d'abord toutes les collections !
// =============================================================
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');

const User = require('./models/User');
const DossierMedical = require('./models/DossierMedical');
const Medecin = require('./models/Medecin');
const RendezVous = require('./models/RendezVous');
const Consultation = require('./models/Consultation');

// Renvoie une date à "jours" de aujourd'hui, à l'heure donnée
const dateRelative = (jours, heure) => {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  d.setHours(heure, 0, 0, 0);
  return d;
};

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('🧹 Nettoyage de la base...');
  await Promise.all([
    User.deleteMany(),
    DossierMedical.deleteMany(),
    Medecin.deleteMany(),
    RendezVous.deleteMany(),
    Consultation.deleteMany(),
  ]);

  // User.create (et pas insertMany) pour que le hook pre('save') hache les mots de passe
  const admin = await User.create({
    nom: 'Administrateur Cabinet',
    email: 'admin@cabimed.tn',
    password: 'admin123',
    role: 'admin',
  });

  const patients = await User.create([
    { nom: 'Amira Ben Salah', email: 'amira@cabimed.tn', password: 'patient123' },
    { nom: 'Youssef Trabelsi', email: 'youssef@cabimed.tn', password: 'patient123' },
    { nom: 'Salma Gharbi', email: 'salma@cabimed.tn', password: 'patient123' },
    { nom: 'Mehdi Jaziri', email: 'mehdi@cabimed.tn', password: 'patient123' },
    { nom: 'Ines Hammami', email: 'ines@cabimed.tn', password: 'patient123' },
  ]);

  await DossierMedical.create([
    { patient: patients[0]._id, dateNaissance: '1995-04-12', sexe: 'Femme', telephone: '22 456 789', groupeSanguin: 'A+', poids: 60, taille: 165, allergies: ['Pénicilline'], antecedents: 'Asthme léger', adresse: 'Sousse' },
    { patient: patients[1]._id, dateNaissance: '1988-09-30', sexe: 'Homme', telephone: '55 123 456', groupeSanguin: 'O+', poids: 82, taille: 180, allergies: [], antecedents: 'Hypertension', adresse: 'Monastir' },
    { patient: patients[2]._id, dateNaissance: '2001-01-05', sexe: 'Femme', telephone: '98 765 432', groupeSanguin: 'B-', poids: 55, taille: 160, allergies: ['Arachides'], antecedents: '', adresse: 'Sousse' },
    { patient: patients[3]._id, dateNaissance: '1975-06-18', sexe: 'Homme', telephone: '20 111 222', groupeSanguin: 'AB+', poids: 90, taille: 175, allergies: [], antecedents: 'Diabète type 2', adresse: 'Mahdia' },
    { patient: patients[4]._id, dateNaissance: '1999-11-22', sexe: 'Femme', telephone: '50 333 444', groupeSanguin: 'O-', poids: 58, taille: 168, allergies: ['Lactose'], antecedents: '', adresse: 'Hammam Sousse' },
  ]);

  const medecins = await Medecin.create([
    { nom: 'Dr. Karim Mansour', specialite: 'Cardiologie', email: 'k.mansour@cabimed.tn', telephone: '73 100 101', experience: 15, bio: 'Spécialiste des maladies cardiovasculaires.' },
    { nom: 'Dr. Leila Bouaziz', specialite: 'Pédiatrie', email: 'l.bouaziz@cabimed.tn', telephone: '73 100 102', experience: 10, bio: 'Suivi médical des enfants et nourrissons.' },
    { nom: 'Dr. Sami Khelifi', specialite: 'Dermatologie', email: 's.khelifi@cabimed.tn', telephone: '73 100 103', experience: 8, bio: 'Soins de la peau, allergies cutanées.' },
    { nom: 'Dr. Nour Chaabane', specialite: 'Médecine générale', email: 'n.chaabane@cabimed.tn', telephone: '73 100 104', experience: 12, bio: 'Médecin de famille, consultations générales.' },
    { nom: 'Dr. Hichem Ayari', specialite: 'Ophtalmologie', email: 'h.ayari@cabimed.tn', telephone: '73 100 105', experience: 20, bio: 'Examens de la vue et chirurgie de la cataracte.' },
    { nom: 'Dr. Rania Ferchichi', specialite: 'Médecine générale', email: 'r.ferchichi@cabimed.tn', telephone: '73 100 106', experience: 5, bio: 'Prévention et suivi des maladies chroniques.', disponible: false },
  ]);

  // [indexPatient, indexMedecin, jours, heure, motif, statut]
  const plan = [
    [0, 0, -150, 9, 'Douleurs thoraciques', 'termine'],
    [1, 3, -120, 10, 'Contrôle tension artérielle', 'termine'],
    [2, 2, -95, 11, 'Éruption cutanée', 'termine'],
    [3, 3, -70, 14, 'Suivi diabète', 'termine'],
    [4, 4, -45, 15, 'Baisse de la vision', 'termine'],
    [0, 3, -30, 9, 'Fièvre et toux', 'termine'],
    [1, 0, -20, 11, 'Bilan cardiaque', 'termine'],
    [2, 1, -10, 16, 'Vaccination', 'annule'],
    [3, 0, -5, 10, 'Palpitations', 'termine'],
    [4, 2, 0, 17, 'Contrôle acné', 'confirme'],
    [0, 4, 1, 9, 'Lunettes', 'confirme'],
    [1, 3, 2, 10, 'Renouvellement ordonnance', 'en_attente'],
    [2, 0, 3, 14, 'Essoufflement', 'en_attente'],
    [3, 4, 5, 15, 'Fond d’œil', 'confirme'],
    [4, 3, 7, 11, 'Certificat médical', 'en_attente'],
  ];

  const rdvs = [];
  for (const [p, m, jours, heure, motif, statut] of plan) {
    const rdv = await RendezVous.create({
      patient: patients[p]._id,
      medecin: medecins[m]._id,
      date: dateRelative(jours, heure),
      motif,
      statut,
    });
    rdvs.push(rdv);
    // Relation Many-to-Many des deux côtés
    await Medecin.findByIdAndUpdate(medecins[m]._id, { $addToSet: { patients: patients[p]._id } });
    await User.findByIdAndUpdate(patients[p]._id, { $addToSet: { medecins: medecins[m]._id } });
  }

  const diagnostics = {
    'Douleurs thoraciques': ['Angine de poitrine stable', [{ medicament: 'Aspirine 100mg', posologie: '1 cp/jour', duree: '3 mois' }], 80],
    'Contrôle tension artérielle': ['Hypertension contrôlée', [{ medicament: 'Amlodipine 5mg', posologie: '1 cp le matin', duree: '6 mois' }], 40],
    'Éruption cutanée': ['Eczéma de contact', [{ medicament: 'Crème cortisone 1%', posologie: '2 applications/jour', duree: '10 jours' }], 50],
    'Suivi diabète': ['Diabète équilibré, HbA1c 6.8%', [{ medicament: 'Metformine 850mg', posologie: '1 cp matin et soir', duree: '3 mois' }], 40],
    'Baisse de la vision': ['Myopie légère', [{ medicament: 'Larmes artificielles', posologie: '3 gouttes/jour', duree: '1 mois' }], 60],
    'Fièvre et toux': ['Bronchite aiguë', [{ medicament: 'Paracétamol 1g', posologie: '3 fois/jour', duree: '5 jours' }, { medicament: 'Sirop antitussif', posologie: '1 cuillère le soir', duree: '7 jours' }], 40],
    'Bilan cardiaque': ['ECG normal', [], 90],
    Palpitations: ['Tachycardie sinusale bénigne', [{ medicament: 'Magnésium', posologie: '1 cp/jour', duree: '1 mois' }], 80],
  };

  for (const rdv of rdvs.filter((r) => r.statut === 'termine')) {
    const [diagnostic, ordonnance, tarif] = diagnostics[rdv.motif];
    await Consultation.create({
      rendezVous: rdv._id,
      patient: rdv.patient,
      medecin: rdv.medecin,
      symptomes: rdv.motif,
      diagnostic,
      ordonnance,
      tarif,
      notes: 'Revoir le patient si les symptômes persistent.',
    });
  }

  console.log('✅ Données insérées :');
  console.log(`   Admin   : ${admin.email} / admin123`);
  console.log('   Patient : amira@cabimed.tn / patient123 (et 4 autres)');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
