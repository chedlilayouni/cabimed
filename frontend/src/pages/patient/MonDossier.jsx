import { useState } from 'react';
import { FileText, Pencil } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import Avatar from '../../components/Avatar';
import DossierView from '../../components/DossierView';
import DossierForm from '../../components/DossierForm';

const MonDossier = () => {
  const { user } = useAuth();
  const { data: dossier, loading, setData } = useFetch('/dossiers/me');
  const showToast = useToast();
  const [edition, setEdition] = useState(false);
  const [saving, setSaving] = useState(false);

  const enregistrer = async (donnees) => {
    setSaving(true);
    try {
      const { data } = await api.put('/dossiers/me', donnees);
      setData(data); // mise à jour de l'affichage sans recharger
      setEdition(false);
      showToast('Dossier médical enregistré');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader icon={FileText} title="Mon dossier médical" subtitle="Ces informations aident votre médecin à mieux vous soigner">
        {!edition && (
          <button className="btn btn-outline" onClick={() => setEdition(true)}>
            <Pencil size={17} /> Modifier
          </button>
        )}
      </PageHeader>

      <div className="card fade-in-up">
        {loading ? (
          <Loader />
        ) : (
          <>
            <div className="dossier-head">
              <Avatar nom={user.nom} large />
              <div>
                <h3>{user.nom}</h3>
                <small className="text-muted">{user.email}</small>
              </div>
            </div>
            {edition ? (
              <DossierForm dossier={dossier} onSubmit={enregistrer} onCancel={() => setEdition(false)} saving={saving} />
            ) : (
              <DossierView dossier={dossier} />
            )}
          </>
        )}
      </div>
    </>
  );
};

export default MonDossier;
