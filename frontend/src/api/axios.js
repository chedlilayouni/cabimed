import axios from 'axios';

// Instance Axios configurée une seule fois : toutes les requêtes partent de cette base
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// -------------------------------------------------------------
// Intercepteur de REQUÊTE : s'exécute avant chaque appel
// -> ajoute automatiquement "Authorization: Bearer <token>"
// -------------------------------------------------------------
api.interceptors.request.use((config) => {
  const saved = localStorage.getItem('cabimed_user');
  if (saved) {
    const { token } = JSON.parse(saved);
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// -------------------------------------------------------------
// Intercepteur de RÉPONSE : s'exécute après chaque réponse
// -> si le serveur répond 401 (jeton expiré/invalide), on déconnecte l'utilisateur
// -------------------------------------------------------------
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('cabimed_user');
      window.location.href = '/login?expired=1';
    }
    return Promise.reject(error);
  }
);

// Extrait un message d'erreur lisible depuis une erreur Axios
export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Une erreur est survenue';

export default api;
