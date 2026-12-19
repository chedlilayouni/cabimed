import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Search, Award, Phone, CalendarPlus } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import Avatar from '../../components/Avatar';

const NosMedecins = () => {
  const { data: medecins, loading } = useFetch('/medecins');
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState('');
  const [specialite, setSpecialite] = useState('');

  // Liste des spécialités présentes (sans doublons grâce à Set)
  const specialites = [...new Set((medecins || []).map((m) => m.specialite))];

  const filtres = (medecins || []).filter(
    (m) =>
      m.nom.toLowerCase().includes(recherche.toLowerCase()) &&
      (specialite === '' || m.specialite === specialite)
  );

  return (
    <>
      <PageHeader icon={Stethoscope} title="Nos médecins" subtitle="Choisissez le spécialiste qui vous convient">
        <div className="search">
          <Search size={17} />
          <input placeholder="Rechercher un médecin..." value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </div>
        <select value={specialite} onChange={(e) => setSpecialite(e.target.value)}>
          <option value="">Toutes les spécialités</option>
          {specialites.map((s) => <option key={s}>{s}</option>)}
        </select>
      </PageHeader>

      {loading ? (
        <Loader />
      ) : filtres.length === 0 ? (
        <EmptyState icon={Stethoscope} title="Aucun médecin trouvé" />
      ) : (
        <div className="cards-grid">
          {filtres.map((m, i) => (
            <div className="card card-hover doctor-card stagger" style={{ '--i': i }} key={m._id}>
              <span className="dispo">
                {m.disponible ? <span className="dot-live" title="Disponible" /> : <span className="badge badge-annule">Indisponible</span>}
              </span>
              <div className="top">
                <Avatar nom={m.nom} large />
                <div>
                  <h3>{m.nom}</h3>
                  <span className="chip">{m.specialite}</span>
                </div>
              </div>
              {m.bio && <p>{m.bio}</p>}
              <div className="infos">
                <span><Award size={15} /> {m.experience} ans d'expérience</span>
                {m.telephone && <span><Phone size={15} /> {m.telephone}</span>}
              </div>
              <div className="footer-row">
                <button
                  className="btn btn-primary btn-sm btn-block"
                  disabled={!m.disponible}
                  onClick={() => navigate(`/patient/rendezvous?medecin=${m._id}`)}
                >
                  <CalendarPlus size={16} /> Prendre rendez-vous
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default NosMedecins;
