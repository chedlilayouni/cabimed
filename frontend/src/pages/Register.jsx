import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserPlus } from 'lucide-react';
import AuthSide from '../components/AuthSide';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/axios';

const Register = () => {
  const [form, setForm] = useState({ nom: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation côté client avant d'appeler l'API
    if (form.password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères');
    if (form.password !== form.confirm) return setError('Les mots de passe ne correspondent pas');

    setLoading(true);
    try {
      await register(form.nom, form.email, form.password);
      showToast('Compte créé avec succès 🎉');
      navigate('/patient');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthSide />
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h1>Créer un compte</h1>
          <p>Rejoignez CabiMed et gérez vos rendez-vous en ligne.</p>

          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="nom">Nom complet</label>
            <div className="input-icon">
              <User size={18} />
              <input id="nom" name="nom" placeholder="Prénom Nom" value={form.nom} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-icon">
              <Mail size={18} />
              <input id="email" name="email" type="email" placeholder="vous@exemple.com" value={form.email} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-icon">
                <Lock size={18} />
                <input id="password" name="password" type="password" placeholder="6 caractères min." value={form.password} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="confirm">Confirmation</label>
              <div className="input-icon">
                <Lock size={18} />
                <input id="confirm" name="confirm" type="password" placeholder="••••••" value={form.confirm} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
            <UserPlus size={18} /> {loading ? 'Création...' : "S'inscrire"}
          </button>

          <p className="auth-switch">
            Déjà inscrit ? <Link to="/login">Se connecter</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
