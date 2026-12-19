// Fonctions utilitaires d'affichage

export const STATUTS = {
  en_attente: 'En attente',
  confirme: 'Confirmé',
  annule: 'Annulé',
  termine: 'Terminé',
};

export const SPECIALITES = [
  'Médecine générale',
  'Cardiologie',
  'Pédiatrie',
  'Dermatologie',
  'Ophtalmologie',
  'Gynécologie',
  'Neurologie',
  'ORL',
  'Dentisterie',
  'Psychiatrie',
];

export const GROUPES_SANGUINS = ['Inconnu', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatHeure = (date) =>
  new Date(date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export const formatDateHeure = (date) => `${formatDate(date)} · ${formatHeure(date)}`;

// Convertit une date en valeur pour <input type="datetime-local">
export const toInputDateTime = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export const calculerAge = (dateNaissance) => {
  if (!dateNaissance) return null;
  const diff = Date.now() - new Date(dateNaissance).getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
};

// Initiales pour l'avatar : "Amira Ben Salah" -> "AB"
export const initiales = (nom = '') =>
  nom
    .replace('Dr. ', '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0].toUpperCase())
    .join('');

// Couleur stable selon le nom (toujours la même pour la même personne)
const COULEURS = ['#14b8a6', '#2563eb', '#8b5cf6', '#f43f5e', '#f59e0b', '#0ea5e9', '#10b981', '#ec4899'];
export const couleurDepuisNom = (nom = '') => {
  let somme = 0;
  for (const c of nom) somme += c.charCodeAt(0);
  return COULEURS[somme % COULEURS.length];
};
