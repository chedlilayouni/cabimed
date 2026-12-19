import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuth } from './context/AuthContext';

// Pages publiques
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

// Pages admin
import AdminDashboard from './pages/admin/AdminDashboard';
import RendezVousAdmin from './pages/admin/RendezVousAdmin';
import Patients from './pages/admin/Patients';
import Medecins from './pages/admin/Medecins';
import Consultations from './pages/admin/Consultations';

// Pages patient
import PatientDashboard from './pages/patient/PatientDashboard';
import MesRendezVous from './pages/patient/MesRendezVous';
import NosMedecins from './pages/patient/NosMedecins';
import MesConsultations from './pages/patient/MesConsultations';
import MonDossier from './pages/patient/MonDossier';

// Si déjà connecté, /login et /register redirigent vers l'espace de l'utilisateur
const GuestRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/patient'} replace />;
  return children;
};

const App = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
    <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

    {/* Espace ADMIN : ProtectedRoute vérifie la connexion ET le rôle */}
    <Route element={<ProtectedRoute role="admin" />}>
      <Route path="/admin" element={<DashboardLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="rendezvous" element={<RendezVousAdmin />} />
        <Route path="patients" element={<Patients />} />
        <Route path="medecins" element={<Medecins />} />
        <Route path="consultations" element={<Consultations />} />
      </Route>
    </Route>

    {/* Espace PATIENT */}
    <Route element={<ProtectedRoute role="patient" />}>
      <Route path="/patient" element={<DashboardLayout />}>
        <Route index element={<PatientDashboard />} />
        <Route path="rendezvous" element={<MesRendezVous />} />
        <Route path="medecins" element={<NosMedecins />} />
        <Route path="consultations" element={<MesConsultations />} />
        <Route path="dossier" element={<MonDossier />} />
      </Route>
    </Route>

    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default App;
