import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo';

const NotFound = () => (
  <div className="notfound">
    <div className="fade-in-up">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <Logo />
      </div>
      <h1>404</h1>
      <p className="text-muted" style={{ margin: '10px 0 24px' }}>
        Oups ! Cette page est introuvable.
      </p>
      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={18} /> Retour à l'accueil
      </Link>
    </div>
  </div>
);

export default NotFound;
