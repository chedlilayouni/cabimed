import { Pill, Stethoscope, CalendarDays, Wallet } from 'lucide-react';
import { Person } from './Avatar';
import { formatDateHeure } from '../utils/format';

// Carte affichant une consultation (utilisée côté admin ET côté patient)
const ConsultationCard = ({ consultation, index = 0, showPatient = false, actions }) => {
  const { patient, medecin, rendezVous, diagnostic, symptomes, ordonnance, notes, tarif } = consultation;

  return (
    <div className="card card-hover stagger" style={{ '--i': index }}>
      <div className="flex-between">
        {showPatient ? (
          <Person nom={patient?.nom} sub={`avec ${medecin?.nom || '—'}`} />
        ) : (
          <Person nom={medecin?.nom} sub={medecin?.specialite} />
        )}
        {actions}
      </div>

      <div className="mt-2 text-muted" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.84rem' }}>
        {rendezVous && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CalendarDays size={15} /> {formatDateHeure(rendezVous.date)}
          </span>
        )}
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Wallet size={15} /> {tarif} DT
        </span>
      </div>

      <div className="mt-2">
        {symptomes && (
          <p className="text-muted" style={{ fontSize: '0.88rem' }}>
            Motif : {symptomes}
          </p>
        )}
        <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginTop: 4 }}>
          <Stethoscope size={17} color="#0d9488" /> {diagnostic}
        </p>
      </div>

      {ordonnance?.length > 0 && (
        <div className="rx">
          <small style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#0f766e', fontWeight: 600 }}>
            <Pill size={15} /> Ordonnance
          </small>
          {ordonnance.map((m, i) => (
            <div className="rx-line" key={i}>
              <b>{m.medicament}</b>
              <span>
                {m.posologie} {m.duree && `· ${m.duree}`}
              </span>
            </div>
          ))}
        </div>
      )}

      {notes && (
        <p className="mt-2 text-muted" style={{ fontSize: '0.84rem', fontStyle: 'italic' }}>
          « {notes} »
        </p>
      )}
    </div>
  );
};

export default ConsultationCard;
