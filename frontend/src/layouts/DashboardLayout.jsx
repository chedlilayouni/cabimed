import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Stethoscope, CalendarDays, ClipboardList,
  FileText, LogOut, Menu, CalendarCheck,
} from 'lucide-react';
import Logo from '../components/Logo';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';

// Liens du menu selon le rôle (affichage conditionnel)
const LIENS = {
  admin: [
    { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
    { to: '/admin/rendezvous', label: 'Rendez-vous', icon: CalendarDays },
    { to: '/admin/patients', label: 'Patients', icon: Users },
    { to: '/admin/medecins', label: 'Médecins', icon: Stethoscope },
    { to: '/admin/consultations', label: 'Consultations', icon: ClipboardList },
  ],
  patient: [
    { to: '/patient', label: 'Accueil', icon: LayoutDashboard, end: true },
    { to: '/patient/rendezvous', label: 'Mes rendez-vous', icon: CalendarCheck },
    { to: '/patient/medecins', label: 'Nos médecins', icon: Stethoscope },
    { to: '/patient/consultations', label: 'Mes consultations', icon: ClipboardList },
    { to: '/patient/dossier', label: 'Mon dossier', icon: FileText },
  ],
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOuvert, setMenuOuvert] = useState(false);

  const liens = LIENS[user.role];
  const pageActuelle = [...liens].reverse().find((l) => location.pathname.startsWith(l.to));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const aujourdhui = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="dashboard">
      <aside className={`sidebar ${menuOuvert ? 'open' : ''}`}>
        <Logo light />
        <div className="sidebar-label">{user.role === 'admin' ? 'Administration' : 'Espace patient'}</div>
        <nav>
          {liens.map(({ to, label, icon: Icon, end }) => (
            // NavLink ajoute automatiquement la classe "active" sur le lien de la page courante
            <NavLink key={to} to={to} end={end} className="nav-link" onClick={() => setMenuOuvert(false)}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <Avatar nom={user.nom} />
          <div>
            <strong>{user.nom}</strong>
            <small>{user.role === 'admin' ? 'Administrateur' : 'Patient'}</small>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={handleLogout} title="Déconnexion">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-ghost btn-icon menu-toggle" onClick={() => setMenuOuvert(!menuOuvert)}>
              <Menu size={20} />
            </button>
            <div>
              <h2>{pageActuelle?.label}</h2>
              <small>Bonjour, {user.nom.split(' ')[0]} 👋</small>
            </div>
          </div>
          <div className="topbar-right">
            <div className="today-chip">
              <CalendarDays size={16} /> {aujourdhui}
            </div>
          </div>
        </header>
        <main className="content" key={location.pathname}>
          {/* Outlet = emplacement où React Router affiche la page enfant */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
