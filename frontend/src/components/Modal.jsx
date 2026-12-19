import { useEffect } from 'react';
import { X } from 'lucide-react';

// Fenêtre modale réutilisable : <Modal open={...} onClose={...} title="...">contenu</Modal>
const Modal = ({ open, onClose, title, children, large = false }) => {
  // Fermer avec la touche Échap
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null; // affichage conditionnel

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      {/* stopPropagation : un clic DANS la modale ne la ferme pas */}
      <div className={`modal ${large ? 'modal-lg' : ''}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Fermer">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
