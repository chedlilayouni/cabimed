import { useMemo, useState } from 'react';
import { CalendarDays, Plus, Search, Check, X, Trash2, ClipboardPlus } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConsultationForm from '../../components/ConsultationForm';
import { Person } from '../../components/Avatar';
import { formatDate, formatHeure, STATUTS } from '../../utils/format';

const FORM_VIDE = { patient: '', medecin: '', date: '', motif: '' };

const RendezVousAdmin = () => {
  const { data: rdvs, loading, refetch } = useFetch('/rendezvous');
  const { data: patients } = useFetch('/users');
  const { data: medecins } = useFetch('/medecins');
  const showToast = useToast();

  const [filtre, setFiltre] = useState('tous');
  const [recherche, setRecherche] = useState('');
  const [modalNouveau, setModalNouveau] = useState(false);
  const [form, setForm] = useState(FORM_VIDE);
  const [rdvConsultation, setRdvConsultation] = useState(null); // rdv pour lequel on rédige le compte-rendu
  const [saving, setSaving] = useState(false);

  // useMemo : on ne recalcule la liste filtrée que si ses dépendances changent
  const rdvsFiltres = useMemo(() => {
    if (!rdvs) return [];
    return rdvs.filter((r) => {
      const okStatut = filtre === 'tous' || r.statut === filtre;
      const texte = `${r.patient?.nom} ${r.medecin?.nom} ${r.motif}`.toLowerCase();
      return okStatut && texte.includes(recherche.toLowerCase());
    });
  }, [rdvs, filtre, recherche]);

  const changerStatut = async (id, statut) => {
    try {
      await api.put(`/rendezvous/${id}`, { statut });
      showToast(`Rendez-vous ${STATUTS[statut].toLowerCase()}`);
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer définitivement ce rendez-vous ?')) return;
    try {
      await api.delete(`/rendezvous/${id}`);
      showToast('Rendez-vous supprimé');
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const creer = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/rendezvous', { ...form, date: new Date(form.date).toISOString() });
      showToast('Rendez-vous créé');
      setModalNouveau(false);
      setForm(FORM_VIDE);
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const creerConsultation = async (data) => {
    setSaving(true);
    try {
      await api.post('/consultations', { ...data, rendezVous: rdvConsultation._id });
      showToast('Consultation enregistrée, rendez-vous terminé ✅');
      setRdvConsultation(null);
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader icon={CalendarDays} title="Rendez-vous" subtitle="Confirmez, annulez et rédigez les comptes-rendus">
        <div className="search">
          <Search size={17} />
          <input placeholder="Rechercher..." value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => setModalNouveau(true)}>
          <Plus size={18} /> Nouveau
        </button>
      </PageHeader>

      <div className="tabs fade-in" style={{ marginBottom: 18 }}>
        {['tous', ...Object.keys(STATUTS)].map((s) => (
          <button key={s} className={`tab ${filtre === s ? 'active' : ''}`} onClick={() => setFiltre(s)}>
            {s === 'tous' ? 'Tous' : STATUTS[s]}
          </button>
        ))}
      </div>

      <div className="card fade-in-up">
        {loading ? (
          <Loader />
        ) : rdvsFiltres.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Aucun rendez-vous" text="Aucun résultat pour ce filtre." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Médecin</th>
                  <th>Date</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rdvsFiltres.map((r) => (
                  <tr key={r._id}>
                    <td><Person nom={r.patient?.nom} sub={r.patient?.email} /></td>
                    <td>
                      <strong style={{ fontSize: '0.9rem' }}>{r.medecin?.nom}</strong>
                      <small className="text-muted" style={{ display: 'block' }}>{r.medecin?.specialite}</small>
                    </td>
                    <td>
                      {formatDate(r.date)}
                      <small className="text-muted" style={{ display: 'block' }}>{formatHeure(r.date)}</small>
                    </td>
                    <td>{r.motif}</td>
                    <td><StatusBadge statut={r.statut} /></td>
                    <td>
                      <div className="actions">
                        {r.statut === 'en_attente' && (
                          <button className="btn btn-outline btn-icon" title="Confirmer" onClick={() => changerStatut(r._id, 'confirme')}>
                            <Check size={16} />
                          </button>
                        )}
                        {['en_attente', 'confirme'].includes(r.statut) && (
                          <>
                            <button className="btn btn-outline btn-icon" title="Rédiger la consultation" onClick={() => setRdvConsultation(r)}>
                              <ClipboardPlus size={16} />
                            </button>
                            <button className="btn btn-ghost btn-icon" title="Annuler" onClick={() => changerStatut(r._id, 'annule')}>
                              <X size={16} />
                            </button>
                          </>
                        )}
                        <button className="btn btn-danger btn-icon" title="Supprimer" onClick={() => supprimer(r._id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal : nouveau rendez-vous */}
      <Modal open={modalNouveau} onClose={() => setModalNouveau(false)} title="Nouveau rendez-vous">
        <form onSubmit={creer}>
          <div className="form-group">
            <label>Patient</label>
            <select value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required>
              <option value="">Choisir un patient</option>
              {patients?.map((p) => <option key={p._id} value={p._id}>{p.nom}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Médecin</label>
            <select value={form.medecin} onChange={(e) => setForm({ ...form, medecin: e.target.value })} required>
              <option value="">Choisir un médecin</option>
              {medecins?.filter((m) => m.disponible).map((m) => (
                <option key={m._id} value={m._id}>{m.nom} — {m.specialite}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date et heure</label>
            <input type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Motif</label>
            <input value={form.motif} onChange={(e) => setForm({ ...form, motif: e.target.value })} required placeholder="Consultation de contrôle" />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setModalNouveau(false)}>Annuler</button>
            <button className="btn btn-primary" disabled={saving}><Plus size={17} /> Créer</button>
          </div>
        </form>
      </Modal>

      {/* Modal : compte-rendu de consultation */}
      <Modal
        open={!!rdvConsultation}
        onClose={() => setRdvConsultation(null)}
        title={`Consultation — ${rdvConsultation?.patient?.nom || ''}`}
        large
      >
        {rdvConsultation && (
          <ConsultationForm
            initial={{ symptomes: rdvConsultation.motif }}
            onSubmit={creerConsultation}
            onCancel={() => setRdvConsultation(null)}
            saving={saving}
          />
        )}
      </Modal>
    </>
  );
};

export default RendezVousAdmin;
