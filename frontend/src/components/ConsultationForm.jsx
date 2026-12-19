import { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

const LIGNE_VIDE = { medicament: '', posologie: '', duree: '' };

// Formulaire de consultation (création ET modification)
// initial : données existantes (ou undefined pour une création)
const ConsultationForm = ({ initial, onSubmit, onCancel, saving }) => {
  const [form, setForm] = useState({
    symptomes: initial?.symptomes || '',
    diagnostic: initial?.diagnostic || '',
    notes: initial?.notes || '',
    tarif: initial?.tarif ?? 50,
  });
  // L'ordonnance est un tableau dynamique de lignes
  const [ordonnance, setOrdonnance] = useState(initial?.ordonnance?.length ? initial.ordonnance : [{ ...LIGNE_VIDE }]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Modifie un champ d'une ligne précise (copie immuable du tableau)
  const changerLigne = (index, champ, valeur) =>
    setOrdonnance(ordonnance.map((l, i) => (i === index ? { ...l, [champ]: valeur } : l)));

  const ajouterLigne = () => setOrdonnance([...ordonnance, { ...LIGNE_VIDE }]);
  const supprimerLigne = (index) => setOrdonnance(ordonnance.filter((_, i) => i !== index));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      tarif: Number(form.tarif),
      ordonnance: ordonnance.filter((l) => l.medicament.trim() !== ''), // on ignore les lignes vides
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Symptômes / motif</label>
        <input name="symptomes" value={form.symptomes} onChange={handleChange} placeholder="Fièvre, toux..." />
      </div>
      <div className="form-group">
        <label>Diagnostic *</label>
        <input name="diagnostic" value={form.diagnostic} onChange={handleChange} required placeholder="Bronchite aiguë" />
      </div>

      <div className="form-group">
        <label>Ordonnance</label>
        {ordonnance.map((ligne, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.2fr 0.8fr auto', gap: 8, marginBottom: 8 }}>
            <input placeholder="Médicament" value={ligne.medicament} onChange={(e) => changerLigne(i, 'medicament', e.target.value)} />
            <input placeholder="Posologie" value={ligne.posologie} onChange={(e) => changerLigne(i, 'posologie', e.target.value)} />
            <input placeholder="Durée" value={ligne.duree} onChange={(e) => changerLigne(i, 'duree', e.target.value)} />
            <button type="button" className="btn btn-danger btn-icon" onClick={() => supprimerLigne(i)} title="Retirer">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" onClick={ajouterLigne} style={{ alignSelf: 'flex-start' }}>
          <Plus size={16} /> Ajouter un médicament
        </button>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Tarif (DT)</label>
          <input type="number" min="0" name="tarif" value={form.tarif} onChange={handleChange} />
        </div>
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Recommandations, prochain contrôle..." />
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button className="btn btn-primary" disabled={saving}>
          <Save size={17} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default ConsultationForm;
