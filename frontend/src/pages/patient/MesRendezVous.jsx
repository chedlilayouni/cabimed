import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, X, Clock } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { Person } from '../../components/Avatar';
import { formatDateHeure, toInputDateTime } from '../../utils/format';

const MesRendezVous = () => {
  const { data: rdvs, loading, refetch } = useFetch('/rendezvous');
  const { data: medecins } = useFetch('/medecins');
  const showToast = useToast();
  // useSearchParams : lit les paramètres de l'URL (?medecin=...&nouveau=1)
  const [params, setParams] = useSearchParams();

  const [onglet, setOnglet] = useState('avenir');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ medecin: '', date: '', motif: '' });
  const [saving, setSaving] = useState(false);

  // Si on arrive depuis "Nos médecins" ou le bouton "Prendre rendez-vous", on ouvre directement le formulaire
  useEffect(() => {
    if (params.get('medecin') || params.get('nouveau')) {
      setForm((f) => ({ ...f, medecin: params.get('medecin') || '' }));
      setModal(true);
      setParams({}); // on nettoie l'URL
    }
  }, [params, setParams]);

  const maintenant = new Date();
  const liste = (rdvs || []).filter((r) =>
    onglet === 'avenir'
      ? new Date(r.date) >= maintenant && r.statut !== 'annule' && r.statut !== 'termine'
      : new Date(r.date) < maintenant || ['annule', 'termine'].includes(r.statut)
  );

  const reserver = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // toISOString : on envoie la date en UTC pour éviter les décalages de fuseau horaire avec le serveur
      await api.post('/rendezvous', { ...form, date: new Date(form.date).toISOString() });
      showToast('Rendez-vous demandé ! Il sera confirmé par le cabinet.');
      setModal(false);
      setForm({ medecin: '', date: '', motif: '' });
      setOnglet('avenir');
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const annuler = async (id) => {
    if (!window.confirm('Annuler ce rendez-vous ?')) return;
    try {
      await api.put(`/rendezvous/${id}`, { statut: 'annule' });
      showToast('Rendez-vous annulé');
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  // Date minimale du champ : maintenant (on ne réserve pas dans le passé)
  const min = toInputDateTime(new Date());

  return (
    <>
      <PageHeader icon={CalendarCheck} title="Mes rendez-vous" subtitle="Réservez et suivez vos consultations">
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          <CalendarPlus size={18} /> Prendre rendez-vous
        </button>
      </PageHeader>

      <div className="tabs fade-in" style={{ marginBottom: 18 }}>
        <button className={`tab ${onglet === 'avenir' ? 'active' : ''}`} onClick={() => setOnglet('avenir')}>À venir</button>
        <button className={`tab ${onglet === 'historique' ? 'active' : ''}`} onClick={() => setOnglet('historique')}>Historique</button>
      </div>

      {loading ? (
        <Loader />
      ) : liste.length === 0 ? (
        <div className="card">
          <EmptyState icon={CalendarCheck} title="Aucun rendez-vous" text={onglet === 'avenir' ? 'Réservez votre prochaine consultation.' : 'Votre historique est vide.'} />
        </div>
      ) : (
        <div className="cards-grid">
          {liste.map((r, i) => (
            <div className="card card-hover doctor-card stagger" style={{ '--i': i }} key={r._id}>
              <div className="flex-between">
                <Person nom={r.medecin?.nom} sub={r.medecin?.specialite} />
                <StatusBadge statut={r.statut} />
              </div>
              <div className="info-tile">
                <small><Clock size={14} /> {formatDateHeure(r.date)}</small>
                <b style={{ fontSize: '0.95rem' }}>{r.motif}</b>
              </div>
              {['en_attente', 'confirme'].includes(r.statut) && new Date(r.date) >= maintenant && (
                <button className="btn btn-danger btn-sm" onClick={() => annuler(r._id)}>
                  <X size={15} /> Annuler
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Prendre rendez-vous">
        <form onSubmit={reserver}>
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
            <input type="datetime-local" min={min} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Motif de la consultation</label>
            <textarea value={form.motif} onChange={(e) => setForm({ ...form, motif: e.target.value })} required placeholder="Décrivez brièvement vos symptômes..." />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Annuler</button>
            <button className="btn btn-primary" disabled={saving}>
              <CalendarPlus size={17} /> {saving ? 'Réservation...' : 'Réserver'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default MesRendezVous;
