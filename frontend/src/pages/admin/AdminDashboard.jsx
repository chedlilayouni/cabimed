import { Link } from 'react-router-dom';
import { Users, Stethoscope, CalendarClock, Wallet, ArrowRight, Activity, TrendingUp, HeartPulse } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { BarChart, DonutChart } from '../../components/Charts';
import { formatHeure, STATUTS } from '../../utils/format';

const COULEURS_STATUT = { en_attente: '#f59e0b', confirme: '#2563eb', termine: '#10b981', annule: '#ef4444' };

// Construit les 6 derniers mois (avec 0 si aucun rendez-vous ce mois-là)
const derniersMois = (parMois) => {
  const result = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const trouve = parMois.find((m) => m._id.annee === d.getFullYear() && m._id.mois === d.getMonth() + 1);
    result.push({ label: d.toLocaleDateString('fr-FR', { month: 'short' }), value: trouve ? trouve.total : 0 });
  }
  return result;
};

const AdminDashboard = () => {
  const { data: stats, loading, error } = useFetch('/stats');

  if (loading) return <Loader />;
  if (error) return <div className="form-error">{error}</div>;

  const donut = Object.keys(STATUTS).map((s) => ({
    label: STATUTS[s],
    value: stats.parStatut.find((p) => p._id === s)?.total || 0,
    color: COULEURS_STATUT[s],
  }));
  const maxSpec = Math.max(...stats.parSpecialite.map((s) => s.total), 1);

  return (
    <>
      <div className="welcome fade-in-up">
        <div>
          <h2>Tableau de bord du cabinet</h2>
          <p>
            {stats.rdvAujourdhui > 0
              ? `${stats.rdvAujourdhui} rendez-vous prévu(s) aujourd'hui.`
              : "Aucun rendez-vous prévu aujourd'hui."}
          </p>
        </div>
        <HeartPulse className="deco" size={110} />
        <Link to="/admin/rendezvous" className="btn">
          Gérer les rendez-vous <ArrowRight size={18} />
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard index={0} icon={Users} label="Patients" value={stats.totalPatients} color="#0d9488" soft="#ccfbf1" />
        <StatCard index={1} icon={Stethoscope} label="Médecins" value={stats.totalMedecins} color="#2563eb" soft="#dbeafe" />
        <StatCard index={2} icon={CalendarClock} label="Rendez-vous" value={stats.totalRendezVous} color="#8b5cf6" soft="#ede9fe" />
        <StatCard index={3} icon={Wallet} label="Revenus" value={stats.revenus} suffix=" DT" color="#f43f5e" soft="#ffe4e6" />
      </div>

      <div className="grid-2">
        <div className="card stagger" style={{ '--i': 4 }}>
          <div className="card-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><TrendingUp size={19} color="#0d9488" /> Rendez-vous par mois</span>
            <span className="badge badge-neutral">6 derniers mois</span>
          </div>
          <BarChart data={derniersMois(stats.parMois)} />
        </div>
        <div className="card stagger" style={{ '--i': 5 }}>
          <div className="card-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Activity size={19} color="#2563eb" /> Statuts</span>
          </div>
          <DonutChart data={donut} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card stagger" style={{ '--i': 6 }}>
          <div className="card-title">
            Prochains rendez-vous
            <Link to="/admin/rendezvous" className="btn btn-ghost btn-sm">Tout voir <ArrowRight size={15} /></Link>
          </div>
          {stats.prochainsRdv.length === 0 ? (
            <EmptyState title="Aucun rendez-vous à venir" />
          ) : (
            <div className="list">
              {stats.prochainsRdv.map((rdv) => {
                const d = new Date(rdv.date);
                return (
                  <div className="list-item" key={rdv._id}>
                    <div className="date-box">
                      <b>{d.getDate()}</b>
                      <small>{d.toLocaleDateString('fr-FR', { month: 'short' })}</small>
                    </div>
                    <div>
                      <strong style={{ fontSize: '0.92rem' }}>{rdv.patient?.nom}</strong>
                      <small className="text-muted" style={{ display: 'block' }}>
                        {rdv.medecin?.nom} · {rdv.medecin?.specialite}
                      </small>
                    </div>
                    <div className="meta">
                      <div style={{ marginBottom: 4 }}>{formatHeure(rdv.date)}</div>
                      <StatusBadge statut={rdv.statut} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="card stagger" style={{ '--i': 7 }}>
          <div className="card-title">Médecins par spécialité</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {stats.parSpecialite.map((s) => (
              <div key={s._id}>
                <div className="flex-between" style={{ fontSize: '0.88rem', marginBottom: 6 }}>
                  <span>{s._id}</span>
                  <b>{s.total}</b>
                </div>
                <div className="progress">
                  <div style={{ width: `${(s.total / maxSpec) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="info-tile mt-2" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Stethoscope size={22} color="#0d9488" />
            <div>
              <b>{stats.totalConsultations}</b>
              <small className="text-muted">consultations réalisées au total</small>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
