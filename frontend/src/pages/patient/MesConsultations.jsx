import { ClipboardList } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import ConsultationCard from '../../components/ConsultationCard';

const MesConsultations = () => {
  const { data: consultations, loading } = useFetch('/consultations');

  return (
    <>
      <PageHeader icon={ClipboardList} title="Mes consultations" subtitle="Diagnostics et ordonnances de vos visites" />
      {loading ? (
        <Loader />
      ) : consultations.length === 0 ? (
        <div className="card">
          <EmptyState icon={ClipboardList} title="Aucune consultation" text="Vos comptes-rendus apparaîtront ici après vos visites." />
        </div>
      ) : (
        <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
          {consultations.map((c, i) => (
            <ConsultationCard key={c._id} consultation={c} index={i} />
          ))}
        </div>
      )}
    </>
  );
};

export default MesConsultations;
