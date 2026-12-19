import { couleurDepuisNom, initiales } from '../utils/format';

// Avatar avec initiales et couleur calculée à partir du nom
const Avatar = ({ nom, large = false }) => (
  <div className={`avatar ${large ? 'avatar-lg' : ''}`} style={{ background: couleurDepuisNom(nom) }}>
    {initiales(nom)}
  </div>
);

// Avatar + nom + sous-titre
export const Person = ({ nom, sub }) => (
  <div className="person">
    <Avatar nom={nom || '?'} />
    <div>
      <strong>{nom || 'Supprimé'}</strong>
      {sub && <small>{sub}</small>}
    </div>
  </div>
);

export default Avatar;
