import { useState } from 'react';
import { ClipboardList, Search, Pencil, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import ConsultationCard from '../../components/ConsultationCard';
import ConsultationForm from '../../components/ConsultationForm';

const Consultations = () => {
  const { data: consultations, loading, refetch } = useFetch('/consultations');
  const showToast = useToast();
  const [recherche, setRecherche] = useState('');
  const [edition, setEdition] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtrees = (consultations || []).filter((c) =>
    `${c.patient?.nom} ${c.medecin?.nom} ${c.diagnostic}`.toLowerCase().includes(recherche.toLowerCase())
  );

  const enregistrer = async (data) => {
    setSaving(true);
    try {
      await api.put(`/consultations/${edition._id}`, data);
      showToast('Consultation modifiée');
      setEdition(null);
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer cette consultation ?')) return;
    try {
      await api.delete(`/consultations/${id}`);
      showToast('Consultation supprimée');
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageHeader icon={ClipboardList} title="Consultations" subtitle="Comptes-rendus et ordonnances">
        <div className="search">
          <Search size={17} />
          <input placeholder="Patient, médecin, diagnostic..." value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </div>
      </PageHeader>

      {loading ? (
        <Loader />
      ) : filtrees.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Aucune consultation" text="Rédigez une consultation depuis la page Rendez-vous." />
      ) : (
        <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
          {filtrees.map((c, i) => (
            <ConsultationCard
              key={c._id}
              consultation={c}
              index={i}
              showPatient
              actions={
                <div className="actions">
                  <button className="btn btn-ghost btn-icon" onClick={() => setEdition(c)} title="Modifier">
                    <Pencil size={16} />
                  </button>
                  <button className="btn btn-danger btn-icon" onClick={() => supprimer(c._id)} title="Supprimer">
                    <Trash2 size={16} />
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <Modal open={!!edition} onClose={() => setEdition(null)} title="Modifier la consultation" large>
        {edition && <ConsultationForm initial={edition} onSubmit={enregistrer} onCancel={() => setEdition(null)} saving={saving} />}
      </Modal>
    </>
  );
};

export default Consultations;
