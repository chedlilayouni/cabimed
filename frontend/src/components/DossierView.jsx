import { Droplet, Cake, Weight, Ruler, Phone, MapPin } from 'lucide-react';
import { calculerAge } from '../utils/format';

// Affichage en lecture seule d'un dossier médical
const DossierView = ({ dossier }) => {
  const age = calculerAge(dossier.dateNaissance);
  const tuiles = [
    { icon: Droplet, label: 'Groupe sanguin', value: dossier.groupeSanguin },
    { icon: Cake, label: 'Âge', value: age !== null ? `${age} ans` : '—' },
    { icon: Weight, label: 'Poids', value: dossier.poids ? `${dossier.poids} kg` : '—' },
    { icon: Ruler, label: 'Taille', value: dossier.taille ? `${dossier.taille} cm` : '—' },
    { icon: Phone, label: 'Téléphone', value: dossier.telephone || '—' },
    { icon: MapPin, label: 'Adresse', value: dossier.adresse || '—' },
  ];

  return (
    <>
      <div className="info-grid">
        {tuiles.map(({ icon: Icon, label, value }, i) => (
          <div className="info-tile stagger" style={{ '--i': i }} key={label}>
            <small><Icon size={14} /> {label}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="mt-2">
        <small className="text-muted">Allergies</small>
        <div>
          {dossier.allergies?.length ? (
            dossier.allergies.map((a) => (
              <span className="chip" key={a} style={{ background: '#ffe4e6', color: '#be123c' }}>{a}</span>
            ))
          ) : (
            <span className="text-muted"> Aucune allergie connue</span>
          )}
        </div>
      </div>
      <div className="mt-2">
        <small className="text-muted">Antécédents</small>
        <p>{dossier.antecedents || 'Aucun antécédent renseigné'}</p>
      </div>
    </>
  );
};

export default DossierView;
