import { useState } from 'react';
import { Stethoscope, Plus, Pencil, Trash2, Phone, Mail, Award, Users, Link2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import Avatar, { Person } from '../../components/Avatar';
import { SPECIALITES } from '../../utils/format';

const FORM_VIDE = { nom: '', specialite: SPECIALITES[0], email: '', telephone: '', experience: 0, bio: '', disponible: true };

const Medecins = () => {
  const { data: medecins, loading, refetch, setData } = useFetch('/medecins');
  const { data: patients } = useFetch('/users');
  const showToast = useToast();

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(FORM_VIDE);
  const [editId, setEditId] = useState(null); // null = création, sinon id du médecin modifié
  const [saving, setSaving] = useState(false);
  const [medecinPatients, setMedecinPatients] = useState(null); // médecin dont on gère les patients (N:N)
  const [patientAjout, setPatientAjout] = useState('');

  const ouvrirCreation = () => {
    setForm(FORM_VIDE);
    setEditId(null);
    setModal(true);
  };

  const ouvrirEdition = (m) => {
    setForm({ nom: m.nom, specialite: m.specialite, email: m.email, telephone: m.telephone, experience: m.experience, bio: m.bio, disponible: m.disponible });
    setEditId(m._id);
    setModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const enregistrer = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/medecins/${editId}`, form);
        showToast('Médecin modifié');
      } else {
        await api.post('/medecins', form);
        showToast('Médecin ajouté');
      }
      setModal(false);
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const supprimer = async (m) => {
    if (!window.confirm(`Supprimer ${m.nom} ? Ses rendez-vous et consultations seront aussi supprimés.`)) return;
    try {
      await api.delete(`/medecins/${m._id}`);
      showToast('Médecin supprimé');
      refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  // Met à jour un médecin dans la liste locale sans tout recharger
  const remplacerMedecin = (maj) => {
    setData(medecins.map((m) => (m._id === maj._id ? maj : m)));
    setMedecinPatients(maj);
  };

  const associer = async () => {
    if (!patientAjout) return;
    try {
      const { data } = await api.post(`/medecins/${medecinPatients._id}/patients/${patientAjout}`);
      remplacerMedecin(data);
      setPatientAjout('');
      showToast('Patient associé au médecin');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const dissocier = async (patientId) => {
    try {
      const { data } = await api.delete(`/medecins/${medecinPatients._id}/patients/${patientId}`);
      remplacerMedecin(data);
      showToast('Patient retiré');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const patientsDisponibles = (patients || []).filter(
    (p) => !medecinPatients?.patients.some((mp) => mp._id === p._id)
  );

  return (
    <>
      <PageHeader icon={Stethoscope} title="Médecins" subtitle="L'équipe médicale du cabinet">
        <button className="btn btn-primary" onClick={ouvrirCreation}>
          <Plus size={18} /> Ajouter un médecin
        </button>
      </PageHeader>

      {loading ? (
        <Loader />
      ) : medecins.length === 0 ? (
        <EmptyState icon={Stethoscope} title="Aucun médecin" text="Ajoutez le premier médecin du cabinet." />
      ) : (
        <div className="cards-grid">
          {medecins.map((m, i) => (
            <div className="card card-hover doctor-card stagger" style={{ '--i': i }} key={m._id}>
              <span className={`badge dispo ${m.disponible ? 'badge-termine' : 'badge-annule'}`}>
                {m.disponible ? 'Disponible' : 'Indisponible'}
              </span>
              <div className="top">
                <Avatar nom={m.nom} large />
                <div>
                  <h3>{m.nom}</h3>
                  <span className="chip">{m.specialite}</span>
                </div>
              </div>
              {m.bio && <p>{m.bio}</p>}
              <div className="infos">
                <span><Award size={15} /> {m.experience} ans d'expérience</span>
                {m.telephone && <span><Phone size={15} /> {m.telephone}</span>}
                {m.email && <span><Mail size={15} /> {m.email}</span>}
                <span><Users size={15} /> {m.patients.length} patient(s) suivi(s)</span>
              </div>
              <div className="footer-row">
                <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => setMedecinPatients(m)}>
                  <Users size={15} /> Patients
                </button>
                <button className="btn btn-ghost btn-icon" onClick={() => ouvrirEdition(m)} title="Modifier">
                  <Pencil size={16} />
                </button>
                <button className="btn btn-danger btn-icon" onClick={() => supprimer(m)} title="Supprimer">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal création / modification */}
      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Modifier le médecin' : 'Nouveau médecin'}>
        <form onSubmit={enregistrer}>
          <div className="form-row">
            <div className="form-group">
              <label>Nom *</label>
              <input name="nom" value={form.nom} onChange={handleChange} required placeholder="Dr. Prénom Nom" />
            </div>
            <div className="form-group">
              <label>Spécialité *</label>
              <select name="specialite" value={form.specialite} onChange={handleChange}>
                {SPECIALITES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input name="telephone" value={form.telephone} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Années d'expérience</label>
            <input type="number" min="0" name="experience" value={form.experience} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Présentation</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} />
          </div>
          <label className="checkbox">
            <input type="checkbox" name="disponible" checked={form.disponible} onChange={handleChange} />
            Disponible pour les rendez-vous
          </label>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Annuler</button>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </Modal>

      {/* Modal relation Many-to-Many : patients d'un médecin */}
      <Modal open={!!medecinPatients} onClose={() => setMedecinPatients(null)} title={`Patients de ${medecinPatients?.nom || ''}`}>
        {medecinPatients && (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <select value={patientAjout} onChange={(e) => setPatientAjout(e.target.value)}>
                <option value="">Associer un patient...</option>
                {patientsDisponibles.map((p) => <option key={p._id} value={p._id}>{p.nom}</option>)}
              </select>
              <button className="btn btn-primary" onClick={associer} disabled={!patientAjout}>
                <Link2 size={17} />
              </button>
            </div>
            {medecinPatients.patients.length === 0 ? (
              <EmptyState icon={Users} title="Aucun patient suivi" />
            ) : (
              <div className="list">
                {medecinPatients.patients.map((p) => (
                  <div className="list-item" key={p._id}>
                    <Person nom={p.nom} sub={p.email} />
                    <button className="btn btn-ghost btn-icon" style={{ marginLeft: 'auto' }} onClick={() => dissocier(p._id)} title="Retirer">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
};

export default Medecins;
