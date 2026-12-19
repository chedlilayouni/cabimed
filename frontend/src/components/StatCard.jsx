import useCountUp from '../hooks/useCountUp';

// Carte de statistique avec compteur animé
// color / soft : couleur principale et couleur claire de fond
const StatCard = ({ icon: Icon, label, value, color, soft, suffix = '', index = 0 }) => {
  const animated = useCountUp(value);

  return (
    <div className="card card-hover stat-card stagger" style={{ '--i': index, '--c': color, '--c-soft': soft }}>
      <div className="stat-icon">
        <Icon size={24} />
      </div>
      <div>
        <strong>
          {animated}
          {suffix}
        </strong>
        <span>{label}</span>
      </div>
    </div>
  );
};

export default StatCard;
