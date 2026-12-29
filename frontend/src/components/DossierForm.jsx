import { useState } from 'react';
import { Save } from 'lucide-react';
import { GROUPES_SANGUINS } from '../utils/format';

// Formulaire du dossier médical (utilisé par le patient ET par l'admin)
const DossierForm = ({ dossier, onSubmit, onCancel, saving }) => {
  const [form, setForm] = useState({
    dateNaissance: dossier?.dateNaissance ? dossier.dateNaissance.slice(0, 10) : '',
    sexe: dossier?.sexe || '',
    telephone: dossier?.telephone || '',
    adresse: dossier?.adresse || '',
    groupeSanguin: dossier?.groupeSanguin || 'Inconnu',
    poids: dossier?.poids ?? '',
    taille: dossier?.taille ?? '',
    // Le tableau d'allergies est saisi sous forme de texte séparé par des virgules
    allergies: dossier?.allergies?.join(', ') || '',
    antecedents: dossier?.antecedents || '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      // null (et non undefined) : un champ vidé est bien effacé dans la base
      dateNaissance: form.dateNaissance || null,
      poids: form.poids === '' ? null : Number(form.poids),
      taille: form.taille === '' ? null : Number(form.taille),
      allergies: form.allergies.split(',').map((a) => a.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Date de naissance</label>
          <input type="date" name="dateNaissance" value={form.dateNaissance} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Sexe</label>
          <select name="sexe" value={form.sexe} onChange={handleChange}>
            <option value="">—</option>
            <option value="Homme">Homme</option>
            <option value="Femme">Femme</option>
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Téléphone</label>
          <input name="telephone" value={form.telephone} onChange={handleChange} placeholder="22 123 456" />
        </div>
        <div className="form-group">
          <label>Adresse</label>
          <input name="adresse" value={form.adresse} onChange={handleChange} placeholder="Ville" />
        </div>
      </div>
      <div className="form-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <div className="form-group">
          <label>Groupe sanguin</label>
          <select name="groupeSanguin" value={form.groupeSanguin} onChange={handleChange}>
            {GROUPES_SANGUINS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Poids (kg)</label>
          <input type="number" min="0" name="poids" value={form.poids} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Taille (cm)</label>
          <input type="number" min="0" name="taille" value={form.taille} onChange={handleChange} />
        </div>
      </div>
      <div className="form-group">
        <label>Allergies (séparées par des virgules)</label>
        <input name="allergies" value={form.allergies} onChange={handleChange} placeholder="Pénicilline, Pollen" />
      </div>
      <div className="form-group">
        <label>Antécédents médicaux</label>
        <textarea name="antecedents" value={form.antecedents} onChange={handleChange} placeholder="Maladies chroniques, opérations..." />
      </div>
      <div className="modal-footer">
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>}
        <button className="btn btn-primary" disabled={saving}>
          <Save size={17} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default DossierForm;
