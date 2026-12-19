import { useState } from 'react';
import { Users, Search, Eye, Trash2, Pencil } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import DossierView from '../../components/DossierView';
import DossierForm from '../../components/DossierForm';
import Avatar, { Person } from '../../components/Avatar';
import { formatDate } from '../../utils/format';

const Patients = () => {
  const { data: patients, loading, refetch } = useFetch('/users');
  const showToast = useToast();

  const [recherche, setRecherche] = useState('');
  const [selection, setSelection] = useState(null); // { patient, dossier }
  const [edition, setEdition] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtres = (patients || []).filter((p) =>
    `${p.nom} ${p.email}`.toLowerCase().includes(recherche.toLowerCase())
  );

  const ouvrir = async (id) => {
    try {
      const { data } = await api.get(`/users/${id}`);
      setSelection(data);
      setEdition(false);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const enregistrerDossier = async (donnees) => {
    setSaving(true);
    try {
      const { data } = await api.put(`/dossiers/${selection.patient._id}`, donnees);
      setSelection({ ...selection, dossier: data });
      setEdition(false);
      showToast('Dossier médical mis à jour');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const supprimer = async (patient) => {
    if (!window.confirm(`Supprimer ${patient.nom} et toutes ses données (rendez-vous, consultations) ?`)) return;
    try {
      await api.delete(`/users/${patient._id}`);
      showToast('Patient supprimé');
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageHeader icon={Users} title="Patients" subtitle={`${patients?.length || 0} patients inscrits au cabinet`}>
        <div className="search">
          <Search size={17} />
          <input placeholder="Nom ou email..." value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </div>
      </PageHeader>

      <div className="card fade-in-up">
        {loading ? (
          <Loader />
        ) : filtres.length === 0 ? (
          <EmptyState icon={Users} title="Aucun patient trouvé" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Médecins traitants</th>
                  <th>Inscrit le</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtres.map((p) => (
                  <tr key={p._id}>
                    <td><Person nom={p.nom} sub={p.email} /></td>
                    <td>
                      {/* Données issues du populate('medecins') — relation N:N */}
                      {p.medecins.length === 0 ? (
                        <span className="text-muted">—</span>
                      ) : (
                        p.medecins.map((m) => <span className="chip" key={m._id}>{m.nom}</span>)
                      )}
                    </td>
                    <td>{formatDate(p.createdAt)}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-outline btn-sm" onClick={() => ouvrir(p._id)}>
                          <Eye size={15} /> Dossier
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={() => supprimer(p)} title="Supprimer">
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

      <Modal open={!!selection} onClose={() => setSelection(null)} title="Dossier médical" large>
        {selection && (
          <>
            <div className="dossier-head">
              <Avatar nom={selection.patient.nom} large />
              <div>
                <h3>{selection.patient.nom}</h3>
                <small className="text-muted">{selection.patient.email}</small>
              </div>
              {!edition && (
                <button className="btn btn-outline btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setEdition(true)}>
                  <Pencil size={15} /> Modifier
                </button>
              )}
            </div>
            {edition ? (
              <DossierForm dossier={selection.dossier} onSubmit={enregistrerDossier} onCancel={() => setEdition(false)} saving={saving} />
            ) : selection.dossier ? (
              <DossierView dossier={selection.dossier} />
            ) : (
              <EmptyState title="Dossier vide" text="Cliquez sur Modifier pour le remplir." />
            )}
          </>
        )}
      </Modal>
    </>
  );
};

export default Patients;
