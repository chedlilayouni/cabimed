import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

// =============================================================
//  AuthContext : état GLOBAL de la session (utilisateur connecté)
//  Accessible dans n'importe quel composant via useAuth()
// =============================================================
const AuthContext = createContext(null);

const STORAGE_KEY = 'cabimed_user';

export const AuthProvider = ({ children }) => {
  // On initialise l'état à partir du localStorage (session conservée après un F5)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Au démarrage : on vérifie auprès du serveur que le jeton est toujours valide
  useEffect(() => {
    const verifierSession = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        saveUser({ ...data, token: user.token }); // données fraîches + même jeton
      } catch {
        logout(); // jeton invalide -> déconnexion
      } finally {
        setLoading(false);
      }
    };
    verifierSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // [] = une seule fois, au montage

  const saveUser = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setUser(data);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveUser(data);
    return data;
  };

  const register = async (nom, email, password) => {
    const { data } = await api.post('/auth/register', { nom, email, password });
    saveUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook personnalisé : raccourci pour lire le contexte
export const useAuth = () => useContext(AuthContext);
