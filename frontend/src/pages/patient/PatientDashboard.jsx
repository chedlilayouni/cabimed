import { Link } from 'react-router-dom';
import { CalendarCheck, ClipboardList, Stethoscope, CalendarPlus, ArrowRight, Clock, HeartPulse } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import ConsultationCard from '../../components/ConsultationCard';
import { Person } from '../../components/Avatar';
import { formatDateHeure } from '../../utils/format';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { data: rdvs, loading: l1 } = useFetch('/rendezvous');
  const { data: consultations, loading: l2 } = useFetch('/consultations');

  if (l1 || l2) return <Loader />;

  const aVenir = rdvs
    .filter((r) => new Date(r.date) >= new Date() && ['en_attente', 'confirme'].includes(r.statut))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const prochain = aVenir[0];
  // Set : ensemble sans doublons -> nombre de médecins différents consultés
  const nbMedecins = new Set(rdvs.map((r) => r.medecin?._id).filter(Boolean)).size;

  return (
    <>
      <div className="welcome fade-in-up">
        <div>
          <h2>Bonjour {user.nom.split(' ')[0]} 👋</h2>
          <p>Prenez soin de vous. Votre santé est notre priorité.</p>
        </div>
        <HeartPulse className="deco" size={110} />
        <Link to="/patient/rendezvous?nouveau=1" className="btn">
          <CalendarPlus size={18} /> Prendre rendez-vous
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard index={0} icon={CalendarCheck} label="Rendez-vous à venir" value={aVenir.length} color="#0d9488" soft="#ccfbf1" />
        <StatCard index={1} icon={ClipboardList} label="Consultations" value={consultations.length} color="#2563eb" soft="#dbeafe" />
        <StatCard index={2} icon={Stethoscope} label="Médecins consultés" value={nbMedecins} color="#8b5cf6" soft="#ede9fe" />
      </div>

      <div className="grid-2-eq">
        <div className="card stagger" style={{ '--i': 3 }}>
          <div className="card-title">
            Prochain rendez-vous
            <Link to="/patient/rendezvous" className="btn btn-ghost btn-sm">Tout voir <ArrowRight size={15} /></Link>
          </div>
          {prochain ? (
            <>
              <Person nom={prochain.medecin?.nom} sub={prochain.medecin?.specialite} />
              <div className="info-tile mt-2">
                <small><Clock size={14} /> Date</small>
                <b>{formatDateHeure(prochain.date)}</b>
              </div>
              <div className="flex-between mt-2">
                <span className="text-muted">{prochain.motif}</span>
                <StatusBadge statut={prochain.statut} />
              </div>
            </>
          ) : (
            <EmptyState icon={CalendarCheck} title="Aucun rendez-vous prévu">
              <Link to="/patient/medecins" className="btn btn-primary btn-sm">Choisir un médecin</Link>
            </EmptyState>
          )}
        </div>

        <div className="stagger" style={{ '--i': 4 }}>
          {consultations[0] ? (
            <ConsultationCard consultation={consultations[0]} />
          ) : (
            <div className="card">
              <div className="card-title">Dernière consultation</div>
              <EmptyState icon={ClipboardList} title="Pas encore de consultation" />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PatientDashboard;
