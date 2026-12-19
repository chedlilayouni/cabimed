import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import AuthSide from '../components/AuthSide';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/axios';

const Login = () => {
  // Formulaire contrôlé : la valeur des champs est stockée dans l'état React
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); // empêche le rechargement de la page
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      showToast(`Bienvenue ${user.nom} !`);
      navigate(user.role === 'admin' ? '/admin' : '/patient');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Remplit le formulaire avec un compte de démonstration
  const demo = (email, password) => setForm({ email, password });

  return (
    <div className="auth-page">
      <AuthSide />
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h1>Connexion</h1>
          <p>Heureux de vous revoir ! Connectez-vous à votre espace.</p>

          {params.get('expired') && <div className="form-error">Votre session a expiré, reconnectez-vous.</div>}
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-icon">
              <Mail size={18} />
              <input id="email" name="email" type="email" placeholder="vous@exemple.com" value={form.email} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <div className="input-icon">
              <Lock size={18} />
              <input id="password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
            </div>
          </div>

          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
            <LogIn size={18} /> {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          <p className="auth-switch">
            Pas encore de compte ? <Link to="/register">Créer un compte</Link>
          </p>

          <div className="demo-box">
            <b>Comptes de démonstration :</b>
            <br />
            Admin : <button type="button" onClick={() => demo('admin@cabimed.tn', 'admin123')}>admin@cabimed.tn</button>
            <br />
            Patient : <button type="button" onClick={() => demo('amira@cabimed.tn', 'patient123')}>amira@cabimed.tn</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
