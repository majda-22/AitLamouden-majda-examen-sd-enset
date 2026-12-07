import React, { useEffect, useRef, useState } from 'react';

const paths = {
  home: 'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  transfer: 'M4 7h15l-4-4M20 17H5l4 4M19 7l-4 4M5 17l4-4',
  chat: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M6 18 18 6',
  search: 'm21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  refresh: 'M20 7v5h-5M4 17v-5h5M6.1 7a7 7 0 0 1 11.55-2L20 8M4 16l2.35 3A7 7 0 0 0 17.9 17',
  check: 'm5 12 4 4L19 6',
  clock: 'M12 8v4l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  wallet: 'M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v12H5a3 3 0 0 1-3-3V6M20 12h-5v5h5M16 14.5h.01',
  shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-4-11 3 3 5-5',
  send: 'm22 2-7 20-4-9-9-4 20-7ZM22 2 11 13',
  alert: 'm10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01',
};

export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.wallet} /></svg>;
}

export const statusLabels = { PENDING: 'En attente', EXECUTED: 'Exécuté', REJECTED: 'Rejeté', CANCELED: 'Annulé' };
export const typeLabels = { NORMAL: 'Normal', INSTANTANE: 'Instantané' };
export const money = amount => amount != null && Number.isFinite(Number(amount)) ? `${new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(amount))} DH` : '—';
export const personName = item => item ? `${item.firstName} ${item.lastName}` : 'Bénéficiaire non retrouvé';
export const ribDisplay = rib => String(rib || '').replace(/(.{4})(?=.)/g, '$1 ');
export function dateDisplay(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date indisponible' : new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Casablanca' }).format(date);
}

export function Status({ value }) {
  return <span className={`status status-${value?.toLowerCase()}`}>{statusLabels[value] || value}</span>;
}

export function Alert({ children, onRetry }) {
  return <div className="alert" role="alert"><Icon name="alert" /><div>{children}</div>{onRetry && <button className="text-button" onClick={onRetry}>Réessayer</button>}</div>;
}

export function EmptyState({ icon, title, text, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={28} /></span><h3>{title}</h3><p>{text}</p>{action}</div>;
}

function Dialog({ title, children, onClose, busy = false, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className={`dialog ${wide ? 'dialog-wide' : ''}`} aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onClick={event => { if (event.target === ref.current && !busy) onClose(); }}>
    <div className="dialog-content"><div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" aria-label="Fermer" disabled={busy} onClick={onClose}><Icon name="close" /></button></div>{children}</div>
  </dialog>;
}

function Field({ label, id, error, children, hint }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children}{hint && <small id={`${id}-hint`}>{hint}</small>}{error && <span className="field-error" id={`${id}-error`} role="alert">{error}</span>}</div>;
}

const validRib = value => /^[0-9]{24}$/.test(value) && !/^0{24}$/.test(value);

export function BeneficiaryDialog({ onClose, onSave }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', rib: '', personType: 'PHYSIQUE' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = event => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.lastName.trim()) next.lastName = 'Renseignez un nom.';
    if (!form.firstName.trim()) next.firstName = 'Renseignez un prénom.';
    if (!validRib(form.rib)) next.rib = 'Saisissez 24 chiffres ; le RIB entièrement nul est refusé.';
    setErrors(next); setError('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await onSave(form); } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  return <Dialog title="Ajouter un bénéficiaire" onClose={onClose} busy={busy}><p className="dialog-intro">Enregistrez ses coordonnées pour vos prochains virements.</p>
    <form noValidate onSubmit={submit}>
      {error && <Alert>{error}</Alert>}
      <div className="form-grid">
        <Field id="lastName" label="Nom" error={errors.lastName}><input id="lastName" name="lastName" autoComplete="family-name" maxLength={100} value={form.lastName} onChange={change} aria-invalid={!!errors.lastName} aria-describedby={errors.lastName ? 'lastName-error' : undefined} required /></Field>
        <Field id="firstName" label="Prénom" error={errors.firstName}><input id="firstName" name="firstName" autoComplete="given-name" maxLength={100} value={form.firstName} onChange={change} aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? 'firstName-error' : undefined} required /></Field>
      </div>
      <Field id="personType" label="Type de personne"><select id="personType" name="personType" value={form.personType} onChange={change}><option value="PHYSIQUE">Personne physique</option><option value="MORALE">Personne morale</option></select></Field>
      <Field id="beneficiaryRib" label="RIB du bénéficiaire" error={errors.rib} hint="24 chiffres, sans espaces."><input id="beneficiaryRib" name="rib" inputMode="numeric" maxLength={64} value={form.rib} onChange={change} aria-invalid={!!errors.rib} aria-describedby={errors.rib ? 'beneficiaryRib-error' : 'beneficiaryRib-hint'} required /></Field>
      <p className="form-note">Tous les champs sont obligatoires.</p>
      <div className="dialog-actions"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Annuler</button><button className="button primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer le bénéficiaire'}</button></div>
    </form>
  </Dialog>;
}

export function TransferDialog({ beneficiaries, onClose, onSave }) {
  const [form, setForm] = useState({ beneficiaryId: '', sourceRib: '', amount: '', description: '', type: 'NORMAL' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = event => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.beneficiaryId) next.beneficiaryId = 'Choisissez un bénéficiaire.';
    if (!validRib(form.sourceRib)) next.sourceRib = 'Saisissez un RIB valide de 24 chiffres.';
    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 100) next.amount = 'Le montant doit être strictement supérieur à 100 DH.';
    else if (!/^\d+(\.\d{1,2})?$/.test(form.amount)) next.amount = 'Saisissez au maximum deux décimales.';
    if (!form.description.trim()) next.description = 'Ajoutez une description.';
    setErrors(next); setError('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await onSave({ ...form, amount: Number(form.amount) }); } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  return <Dialog title="Nouveau virement" onClose={onClose} busy={busy}><p className="dialog-intro">Préparez un virement vers un bénéficiaire enregistré.</p>
    <form noValidate onSubmit={submit}>
      {error && <Alert>{error}</Alert>}
      <Field id="beneficiaryId" label="Bénéficiaire" error={errors.beneficiaryId}><select id="beneficiaryId" name="beneficiaryId" value={form.beneficiaryId} onChange={change} aria-invalid={!!errors.beneficiaryId} aria-describedby={errors.beneficiaryId ? 'beneficiaryId-error' : undefined} required><option value="">Choisir un bénéficiaire</option>{beneficiaries.map(item => <option key={item.id} value={item.id}>{personName(item)} · {item.rib}</option>)}</select></Field>
      <Field id="sourceRib" label="RIB du compte débité" error={errors.sourceRib}><input id="sourceRib" name="sourceRib" inputMode="numeric" maxLength={64} value={form.sourceRib} onChange={change} aria-invalid={!!errors.sourceRib} aria-describedby={errors.sourceRib ? 'sourceRib-error' : undefined} required /></Field>
      <div className="form-grid">
        <Field id="amount" label="Montant en DH" error={errors.amount} hint="Supérieur à 100 DH, deux décimales maximum."><input id="amount" name="amount" type="number" step="0.01" min="100.01" value={form.amount} onChange={change} aria-invalid={!!errors.amount} aria-describedby={errors.amount ? 'amount-error' : 'amount-hint'} required /></Field>
        <Field id="transferType" label="Type de virement"><select id="transferType" name="type" value={form.type} onChange={change}><option value="NORMAL">Normal</option><option value="INSTANTANE">Instantané</option></select></Field>
      </div>
      <Field id="description" label="Description" error={errors.description}><textarea id="description" name="description" rows={3} maxLength={255} value={form.description} onChange={change} aria-invalid={!!errors.description} aria-describedby={errors.description ? 'description-error' : undefined} required /></Field>
      <p className="form-note">Le virement sera créé à l’état « En attente ».</p>
      <div className="dialog-actions"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Annuler</button><button className="button primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Créer le virement'}</button></div>
    </form>
  </Dialog>;
}

export function TransferDetails({ item, beneficiary, onClose, onChange }) {
  return <Dialog title="Détails du virement" onClose={onClose} wide>
    <div className="detail-summary"><div><p className="eyebrow">Montant du virement</p><strong>{money(item.amount)}</strong></div><Status value={item.status} /></div>
    <dl className="details"><div><dt>Bénéficiaire</dt><dd>{personName(beneficiary)}</dd></div><div><dt>Type</dt><dd>{typeLabels[item.type]}</dd></div><div><dt>Compte débité</dt><dd className="mono">{ribDisplay(item.sourceRib)}</dd></div><div><dt>Date de création</dt><dd>{dateDisplay(item.createdAt)}</dd></div><div className="full"><dt>Description</dt><dd>{item.description}</dd></div><div className="full"><dt>Identifiant du virement</dt><dd className="mono break-word">{item.id}</dd></div></dl>
    {item.status === 'PENDING' ? <div className="state-actions"><p>Choisissez le nouvel état de ce virement.</p><div className="button-row"><button className="button primary" onClick={() => onChange('EXECUTED')}>Exécuter</button><button className="button secondary" onClick={() => onChange('REJECTED')}>Rejeter</button><button className="button danger" onClick={() => onChange('CANCELED')}>Annuler le virement</button></div></div> : <p className="read-only-note"><Icon name="shield" />Ce virement est terminé. Son état ne peut plus être modifié.</p>}
  </Dialog>;
}

export function ConfirmState({ item, beneficiary, target, onClose, onSave }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const verb = { EXECUTED: 'exécuter', REJECTED: 'rejeter', CANCELED: 'annuler' }[target];
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await onSave(item, target); } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  return <Dialog title={`Confirmer : ${verb} le virement`} onClose={onClose} busy={busy}>
    <form onSubmit={submit}>{error && <Alert>{error}</Alert>}<p className="dialog-intro">Virement de <strong>{money(item.amount)}</strong> vers <strong>{personName(beneficiary)}</strong>.</p><p>Son état passera de « En attente » à « {statusLabels[target]} ». Ce changement est définitif dans cette application de démonstration.</p><div className="dialog-actions"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Retour</button><button className={`button ${target === 'EXECUTED' ? 'primary' : 'danger'}`} disabled={busy}>{busy ? 'Mise à jour…' : 'Confirmer'}</button></div></form>
  </Dialog>;
}
