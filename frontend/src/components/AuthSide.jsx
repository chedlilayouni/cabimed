import { Link } from 'react-router-dom';
import { CalendarCheck, ShieldCheck, Stethoscope, Plus } from 'lucide-react';
import Logo from './Logo';

// Panneau décoratif à gauche des pages Connexion / Inscription
const AuthSide = () => (
  <div className="auth-side">
    <Plus className="cross" size={220} style={{ top: -30, right: -40 }} />
    <Plus className="cross" size={120} style={{ bottom: 80, right: 60, animationDelay: '-3s' }} />
    <Link to="/">
      <Logo light />
    </Link>
    <div className="fade-in-up">
      <h2>Prenez soin de votre santé, simplement.</h2>
      <p>Rendez-vous, consultations et dossier médical : votre cabinet accessible partout.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 30 }}>
        {[
          [CalendarCheck, 'Réservation en ligne 24h/24'],
          [Stethoscope, 'Médecins spécialistes'],
          [ShieldCheck, 'Données protégées et confidentielles'],
        ].map(([Icon, txt]) => (
          <span key={txt} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ background: 'rgba(255,255,255,.18)', borderRadius: 10, padding: 8 }}>
              <Icon size={18} />
            </span>
            {txt}
          </span>
        ))}
      </div>
    </div>
    <small style={{ opacity: 0.7 }}>© CabiMed — Cabinet médical</small>
  </div>
);

export default AuthSide;
