import { Link } from 'react-router-dom';
import {
  CalendarCheck, FileText, Stethoscope, ShieldCheck, HeartPulse, Pill, ArrowRight, Sparkles, Clock,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: CalendarCheck, title: 'Rendez-vous en ligne', text: 'Réservez votre consultation en quelques clics, 24h/24.', c: '#0d9488', s: '#ccfbf1' },
  { icon: FileText, title: 'Dossier médical', text: 'Groupe sanguin, allergies, antécédents : tout au même endroit.', c: '#2563eb', s: '#dbeafe' },
  { icon: Stethoscope, title: 'Médecins spécialistes', text: 'Cardiologie, pédiatrie, dermatologie, ophtalmologie...', c: '#8b5cf6', s: '#ede9fe' },
  { icon: ShieldCheck, title: 'Données sécurisées', text: 'Connexion protégée par JWT et mots de passe chiffrés.', c: '#f43f5e', s: '#ffe4e6' },
];

const Home = () => {
  const { user } = useAuth();
  const espace = user?.role === 'admin' ? '/admin' : '/patient';

  return (
    <>
      <nav className="navbar">
        <Logo />
        <div className="navbar-links">
          {user ? (
            <Link to={espace} className="btn btn-primary">
              Mon espace <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Connexion</Link>
              <Link to="/register" className="btn btn-primary">Créer un compte</Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        {/* Formes décoratives animées en arrière-plan */}
        <div className="hero-blob" style={{ width: 420, height: 420, background: '#99f6e4', top: -80, right: '8%' }} />
        <div className="hero-blob" style={{ width: 300, height: 300, background: '#bfdbfe', bottom: -60, left: '30%', animationDelay: '-4s' }} />

        <div className="hero-content fade-in-up">
          <span className="hero-tag">
            <Sparkles size={16} /> Votre cabinet médical connecté
          </span>
          <h1>
            Votre santé, <br />
            <span>notre priorité.</span>
          </h1>
          <p>
            CabiMed simplifie la vie des patients et du cabinet : prise de rendez-vous, suivi des
            consultations, ordonnances et dossier médical, en un seul endroit.
          </p>
          <div className="hero-actions">
            <Link to={user ? espace : '/register'} className="btn btn-primary btn-lg">
              Prendre rendez-vous <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">J'ai déjà un compte</Link>
          </div>
          <div className="hero-stats">
            <div><strong>6+</strong><span>Médecins</span></div>
            <div><strong>24/7</strong><span>Réservation</span></div>
            <div><strong>100%</strong><span>Sécurisé</span></div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-card">
            <div className="flex-between" style={{ marginBottom: 14 }}>
              <div>
                <small className="text-muted">Rythme cardiaque</small>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <HeartPulse color="#f43f5e" className="logo-icon" /> 72 bpm
                </h3>
              </div>
              <span className="badge badge-termine">Normal</span>
            </div>
            {/* Ligne ECG animée (stroke-dashoffset) */}
            <svg className="ecg-line" viewBox="0 0 400 110" width="100%" height="110">
              <path
                d="M0 60 H70 L85 60 L95 30 L108 95 L122 10 L136 80 L146 60 H210 L222 60 L232 35 L244 92 L256 18 L268 75 L278 60 H400"
                fill="none"
                stroke="url(#ecgGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="ecgGrad" x1="0" x2="1">
                  <stop offset="0" stopColor="#14b8a6" />
                  <stop offset="1" stopColor="#2563eb" />
                </linearGradient>
              </defs>
            </svg>
            <div className="list mt-2">
              {[
                ['Dr. Karim Mansour', 'Cardiologie', '09:00'],
                ['Dr. Leila Bouaziz', 'Pédiatrie', '10:30'],
                ['Dr. Sami Khelifi', 'Dermatologie', '14:00'],
              ].map(([nom, spec, h]) => (
                <div className="list-item" key={nom}>
                  <div className="avatar" style={{ background: '#14b8a6' }}><Stethoscope size={18} /></div>
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{nom}</strong>
                    <small className="text-muted" style={{ display: 'block' }}>{spec}</small>
                  </div>
                  <span className="meta"><Clock size={14} style={{ display: 'inline', verticalAlign: -2 }} /> {h}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="floating" style={{ top: -20, left: -30 }}>
            <span className="ico" style={{ background: '#d1fae5', color: '#059669' }}><CalendarCheck size={18} /></span>
            RDV confirmé
          </div>
          <div className="floating" style={{ bottom: 30, right: -24, animationDelay: '-2.5s' }}>
            <span className="ico" style={{ background: '#ede9fe', color: '#7c3aed' }}><Pill size={18} /></span>
            Ordonnance prête
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#fff' }}>
        <div className="section-title">
          <h2>Tout votre suivi médical, simplifié</h2>
          <p>Une plateforme pensée pour les patients et pour l'équipe du cabinet.</p>
        </div>
        <div className="features">
          {FEATURES.map(({ icon: Icon, title, text, c, s }, i) => (
            <div className="card card-hover feature stagger" style={{ '--i': i }} key={title}>
              <div className="feature-icon" style={{ background: s, color: c }}>
                <Icon size={26} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="section" style={{ paddingBottom: 0 }} />
      <div className="cta">
        <div>
          <h2>Prêt à prendre soin de vous ?</h2>
          <p style={{ opacity: 0.9 }}>Créez votre compte patient gratuitement en 30 secondes.</p>
        </div>
        <Link to={user ? espace : '/register'} className="btn btn-lg">
          Commencer <ArrowRight size={18} />
        </Link>
      </div>

      <footer className="footer">
        © {new Date().getFullYear()} CabiMed — Projet MERN · École Polytechnique de Sousse
      </footer>
    </>
  );
};

export default Home;
