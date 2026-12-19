import { STATUTS } from '../utils/format';

const StatusBadge = ({ statut }) => <span className={`badge badge-${statut}`}>{STATUTS[statut] || statut}</span>;

export default StatusBadge;
