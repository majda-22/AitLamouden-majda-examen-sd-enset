import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { request, waitForProjection } from './api';
import { Alert, BeneficiaryDialog, ConfirmState, EmptyState, Icon, Status, TransferDetails, TransferDialog, dateDisplay, money, personName, ribDisplay, statusLabels, typeLabels } from './components';
import './style.css';

const pages = [
  { id: 'overview', label: 'Vue d’ensemble', icon: 'home' },
  { id: 'beneficiaries', label: 'Bénéficiaires', icon: 'people' },
  { id: 'transfers', label: 'Virements', icon: 'transfer' },
  { id: 'assistant', label: 'Assistant', icon: 'chat' },
];
const currentPage = () => pages.some(item => item.id === location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function LoadingRows() {
  return <div className="loading-content" role="status">Chargement de vos données…<div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>;
}

function TransferTable({ items, beneficiaries, onDetails, compact = false }) {
  return <div className="table-scroll"><table className="transfers-table"><thead><tr><th>Bénéficiaire</th><th>Montant</th><th>Date</th>{!compact && <th>Type</th>}<th>État</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{items.map(item => {
    const beneficiary = beneficiaries.find(person => person.id === item.beneficiaryId);
    return <tr key={item.id}><td><div className="recipient"><span className="initials">{beneficiary?.firstName?.slice(0, 1) || 'B'}{beneficiary?.lastName?.slice(0, 1) || ''}</span><div><strong>{personName(beneficiary)}</strong><span className="cell-secondary">{item.description}</span></div></div></td><td className="amount-cell">{money(item.amount)}</td><td className="date-cell">{dateDisplay(item.createdAt)}</td>{!compact && <td className="type-cell">{typeLabels[item.type]}</td>}<td className="status-cell"><Status value={item.status} /></td><td><button className="text-button" onClick={() => onDetails(item)}>Détails</button></td></tr>;
  })}</tbody></table></div>;
}

function ChatPanel({ messages, pending, error, onSend, onReset }) {
  const [draft, setDraft] = useState('');
  const bottom = useRef(null);
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }); }, [messages.length, pending]);
  async function send(text) {
    if (!text.trim() || pending) return;
    const success = await onSend(text.trim());
    if (success) setDraft('');
    else setDraft(text);
  }
  return <div className="assistant-layout"><section className="panel chat-panel"><div className="panel-heading"><div className="assistant-heading"><span className="assistant-mark"><Icon name="chat" /></span><div><h2>Votre assistant bancaire</h2><p>Vos informations, au fil de la conversation.</p></div></div><button className="text-button" onClick={onReset} disabled={!!pending}>Nouvelle conversation</button></div>
    <div className="chat-messages" aria-label="Conversation" aria-live="polite">
      {!messages.length && !pending && <div className="chat-welcome"><span className="welcome-icon"><Icon name="chat" size={32} /></span><h3>Comment puis-je vous aider ?</h3><p>Consultez vos bénéficiaires ou retrouvez le détail de vos virements.</p><div className="suggestions">{['Liste mes bénéficiaires.', 'Quels virements sont en attente ?', 'Quels sont mes virements exécutés ?'].map(text => <button key={text} onClick={() => send(text)}>{text}</button>)}</div></div>}
      {messages.map((message, index) => <div key={index} className={`message message-${message.role}`}><span>{message.role === 'user' ? 'Vous' : 'Assistant'}</span><p>{message.text}</p></div>)}
      {pending && <><div className="message message-user"><span>Vous</span><p>{pending}</p></div><div className="message message-assistant" role="status"><span>Assistant</span><p className="thinking">Recherche de vos informations…</p></div></>}
      <div ref={bottom} />
    </div>
    <div className="chat-composer">{error && <Alert>{error}</Alert>}<form onSubmit={event => { event.preventDefault(); send(draft); }}><label className="sr-only" htmlFor="chat-message">Votre message</label><textarea id="chat-message" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Posez votre question…" maxLength={4000} rows={2} disabled={!!pending} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }} /><button className="button primary" type="submit" aria-label="Envoyer le message" disabled={!!pending || !draft.trim()}><Icon name="send" /><span>Envoyer</span></button></form><p>Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne.</p></div>
  </section><aside className="assistant-aside"><span className="aside-icon"><Icon name="shield" size={28} /></span><h3>Un accompagnement en lecture seule</h3><p>L’assistant peut consulter vos informations. Il ne peut ni créer ni modifier un virement.</p><div className="aside-divider" /><h4>Vous pouvez lui demander</h4><ul><li>Les coordonnées d’un bénéficiaire.</li><li>Le montant et l’état d’un virement.</li><li>Le suivi de vos opérations.</li></ul></aside></div>;
}

function App() {
  const [page, setPage] = useState(currentPage);
  const [data, setData] = useState({ beneficiaries: null, transfers: null });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [updated, setUpdated] = useState(null);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [pending, setPending] = useState(null);
  const [chatError, setChatError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    const keys = ['beneficiaries', 'transfers'];
    const results = await Promise.allSettled(keys.map(key => request(`/api/${key}/queries`)));
    const next = {}; const failures = {};
    results.forEach((result, index) => {
      const key = keys[index];
      if (result.status === 'fulfilled' && Array.isArray(result.value)) next[key] = result.value;
      else failures[key] = `Les ${key === 'beneficiaries' ? 'bénéficiaires' : 'virements'} ne sont pas disponibles pour le moment.`;
    });
    setData(previous => ({ ...previous, ...next })); setErrors(failures); setLoading(false);
    if (results.every(result => result.status === 'fulfilled')) setUpdated(new Date());
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    const change = () => { if (location.hash !== '#main-content') { setPage(currentPage()); setSearch(''); } };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  const beneficiaries = data.beneficiaries || [];
  const transfers = [...(data.transfers || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const canTransfer = beneficiaries.length > 0 && !errors.beneficiaries;
  const heading = pages.find(item => item.id === page);
  const connected = !loading && !Object.keys(errors).length && data.beneficiaries !== null && data.transfers !== null;
  const go = target => { location.hash = target; setPage(target); setSearch(''); };
  const openTransfer = () => { go('transfers'); setModal({ kind: 'transfer' }); };

  async function createBeneficiary(form) {
    const created = await request('/api/beneficiaries/commands', { method: 'POST', body: form });
    const visible = await waitForProjection(`/api/beneficiaries/queries/${created.id}`);
    await refresh(); setModal(null); go('beneficiaries');
    setNotice({ kind: visible ? 'success' : 'info', text: visible ? 'Le bénéficiaire a été ajouté.' : 'Bénéficiaire enregistré. Actualisez la liste dans un instant.' });
  }
  async function createTransfer(form) {
    const created = await request('/api/transfers/commands', { method: 'POST', body: form });
    const visible = await waitForProjection(`/api/transfers/queries/${created.id}`);
    await refresh(); setModal(null); go('transfers');
    setNotice({ kind: visible ? 'success' : 'info', text: visible ? 'Le virement a été créé et attend son traitement.' : 'Virement enregistré. Actualisez la liste dans un instant.' });
  }
  async function changeStatus(item, target) {
    try { await request(`/api/transfers/commands/${item.id}/status`, { method: 'PATCH', body: { status: target } }); }
    catch (failure) {
      if (failure.status === 409) {
        await refresh(); setModal(null); setNotice({ kind: 'info', text: 'Ce virement a déjà changé d’état. La liste a été actualisée.' }); return;
      }
      throw failure;
    }
    const visible = await waitForProjection(`/api/transfers/queries/${item.id}`, updatedItem => updatedItem.status === target);
    await refresh(); setModal(null);
    setNotice({ kind: visible ? 'success' : 'info', text: visible ? `Le virement est maintenant à l’état « ${statusLabels[target]} ».` : 'Changement enregistré. Actualisez la liste dans un instant.' });
  }
  async function sendMessage(message) {
    setPending(message); setChatError('');
    try {
      const response = await request('/api/chat', { method: 'POST', body: { message, ...(conversationId ? { conversationId } : {}) }, timeout: 65000 });
      setConversationId(response.conversationId);
      setMessages(previous => [...previous, { role: 'user', text: message }, { role: 'assistant', text: response.answer }]);
      return true;
    } catch (failure) {
      setChatError(failure.status === 503 ? 'L’assistant est momentanément indisponible. Réessayez plus tard.' : 'Impossible d’obtenir une réponse de l’assistant. Réessayez dans quelques instants.');
      return false;
    } finally { setPending(null); }
  }

  const visibleBeneficiaries = beneficiaries.filter(item => normalize(`${item.firstName} ${item.lastName} ${item.rib}`).includes(normalize(search)));
  const visibleTransfers = transfers.filter(item => (filter === 'ALL' || item.status === filter) && normalize(`${personName(beneficiaries.find(person => person.id === item.beneficiaryId))} ${item.description} ${item.id}`).includes(normalize(search)));
  const currentTransfer = modal?.item && (transfers.find(item => item.id === modal.item.id) || modal.item);
  const metricItems = [
    { title: 'Bénéficiaires', value: errors.beneficiaries || data.beneficiaries === null ? '—' : beneficiaries.length, icon: 'people', note: 'Coordonnées enregistrées' },
    { title: 'Virements', value: errors.transfers || data.transfers === null ? '—' : transfers.length, icon: 'transfer', note: 'Toutes vos opérations' },
    { title: 'En attente', value: errors.transfers || data.transfers === null ? '—' : transfers.filter(item => item.status === 'PENDING').length, icon: 'clock', note: 'À traiter' },
    { title: 'Montant exécuté', value: errors.transfers || data.transfers === null ? '—' : money(transfers.filter(item => item.status === 'EXECUTED').reduce((total, item) => total + Number(item.amount), 0)), icon: 'wallet', note: 'Cumul des virements exécutés' },
  ];

  return <div className="app-shell"><a className="skip-link" href="#main-content">Aller au contenu</a><aside className="sidebar"><a className="brand" href="#overview"><span className="brand-symbol">A</span><span>atlas<span className="brand-caption">ESPACE BANCAIRE</span></span></a><div className="nav-caption">VOTRE ESPACE</div><nav aria-label="Navigation principale">{pages.map(item => <a href={`#${item.id}`} key={item.id} className={page === item.id ? 'nav-link active' : 'nav-link'} aria-current={page === item.id ? 'page' : undefined}><Icon name={item.icon} /><span>{item.label}</span>{item.id === 'assistant' && <span className="nav-tag">IA</span>}</a>)}</nav><div className="sidebar-bottom"><Icon name="shield" /><p>Application de démonstration<span>Gestion bancaire · POC</span></p></div></aside>
    <div className="workspace"><header className="topbar"><div className="breadcrumb">Mon espace <span>/</span> <strong>{heading.label}</strong></div><div className="connection" role="status"><Icon name={connected ? 'check' : loading ? 'refresh' : 'alert'} size={16} />{loading ? 'Actualisation…' : connected ? 'Services bancaires disponibles' : 'Connexion à vérifier'}</div></header>
      <main id="main-content" tabIndex={-1}><div className="page-heading"><div><p className="eyebrow">{page === 'overview' ? 'BIENVENUE CHEZ VOUS' : 'MON ESPACE BANCAIRE'}</p><h1>{page === 'overview' ? 'Votre banque, simplement.' : heading.label}</h1><p>{({ overview: 'Retrouvez vos bénéficiaires et gardez le fil de vos opérations.', beneficiaries: 'Des coordonnées à portée de main pour vos prochains virements.', transfers: 'Préparez vos virements et suivez chaque étape.', assistant: 'Un échange simple pour retrouver vos informations bancaires.' })[page]}</p></div><div className="heading-actions">{page !== 'assistant' && <button className="button secondary" disabled={loading} onClick={refresh}><Icon name="refresh" /><span>Actualiser</span></button>}{page === 'beneficiaries' && <button className="button primary" onClick={() => setModal({ kind: 'beneficiary' })}><Icon name="plus" />Ajouter un bénéficiaire</button>}{page === 'transfers' && <button className="button primary" disabled={!canTransfer} onClick={openTransfer}><Icon name="plus" />Nouveau virement</button>}</div></div>
        {notice && <div className={`notice notice-${notice.kind}`} role="status"><Icon name={notice.kind === 'success' ? 'check' : 'clock'} /><span>{notice.text}</span><button className="icon-button" aria-label="Masquer le message" onClick={() => setNotice(null)}><Icon name="close" size={18} /></button></div>}
        {page !== 'assistant' && Object.values(errors).map(error => <Alert key={error} onRetry={refresh}>{error}{data.beneficiaries !== null && <span className="alert-note">Les informations affichées peuvent ne pas être à jour.</span>}</Alert>)}

        {page === 'overview' && <><section className="welcome-banner"><div><span className="banner-label">VOS OPÉRATIONS AU QUOTIDIEN</span><h2>L’essentiel, au même endroit.</h2><p>Un bénéficiaire à ajouter ? Un virement à préparer ?<br />Votre espace vous accompagne.</p><div className="button-row"><button className="button light" disabled={!canTransfer} onClick={openTransfer}><Icon name="plus" />Nouveau virement</button><button className="button banner-button" onClick={() => setModal({ kind: 'beneficiary' })}>Ajouter un bénéficiaire</button></div></div><div className="banner-graphic" aria-hidden="true"><div className="graphic-ring" /><div className="graphic-card"><span className="graphic-chip" /><span className="graphic-line" /><div className="graphic-bars"><i /><i /><i /><i /></div></div></div></section>
          <section className="metrics" aria-label="Synthèse des opérations">{metricItems.map(item => <article className="metric" key={item.title}><div className="metric-top"><span>{item.title}</span><span className="metric-icon"><Icon name={item.icon} /></span></div><strong>{item.value}</strong><p>{item.note}</p></article>)}</section>
          <section className="panel"><div className="panel-heading"><div><h2>Derniers virements</h2><p>Les cinq opérations les plus récentes.</p></div><a href="#transfers" className="text-button">Tous les virements</a></div>{data.transfers === null && loading ? <LoadingRows /> : transfers.length ? <TransferTable items={transfers.slice(0, 5)} beneficiaries={beneficiaries} compact onDetails={item => setModal({ kind: 'details', item })} /> : errors.transfers ? <EmptyState icon="transfer" title="Opérations indisponibles" text="Réessayez pour consulter vos virements." /> : <EmptyState icon="transfer" title="Aucun virement pour le moment" text="Votre prochaine opération apparaîtra ici." action={<button className="button secondary" disabled={!canTransfer} onClick={openTransfer}>Préparer un virement</button>} />}</section>
          <div className="overview-bottom"><section className="panel quick-panel"><span className="quick-icon"><Icon name="people" size={26} /></span><div><h3>Un nouveau destinataire ?</h3><p>Enregistrez ses coordonnées en quelques instants.</p></div><button className="text-button" onClick={() => setModal({ kind: 'beneficiary' })}>Ajouter un bénéficiaire</button></section><a className="assistant-promo" href="#assistant"><Icon name="chat" size={28} /><div><h3>Une question sur vos opérations ?</h3><p>Échangez avec votre assistant.</p></div></a></div>
        </>}

        {page === 'beneficiaries' && <section className="panel"><div className="list-toolbar"><div><h2>Vos bénéficiaires <span className="count">{beneficiaries.length}</span></h2><p>Personnes physiques et morales.</p></div><div className="search-field"><Icon name="search" /><label className="sr-only" htmlFor="beneficiary-search">Rechercher un bénéficiaire</label><input id="beneficiary-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher un nom ou un RIB" /></div></div>{data.beneficiaries === null && loading ? <LoadingRows /> : visibleBeneficiaries.length ? <div className="table-scroll"><table className="beneficiaries-table"><thead><tr><th>Bénéficiaire</th><th>RIB</th><th>Type de personne</th></tr></thead><tbody>{visibleBeneficiaries.map(item => <tr key={item.id}><td><div className="recipient"><span className="initials">{item.firstName.slice(0, 1)}{item.lastName.slice(0, 1)}</span><div><strong>{personName(item)}</strong><span className="cell-secondary mono">{item.id}</span></div></div></td><td className="mono rib-cell">{ribDisplay(item.rib)}</td><td><span className="person-type">{item.personType === 'MORALE' ? 'Personne morale' : 'Personne physique'}</span></td></tr>)}</tbody></table></div> : <EmptyState icon="people" title={search ? 'Aucun résultat' : errors.beneficiaries ? 'Liste indisponible' : 'Votre premier bénéficiaire'} text={search ? 'Essayez un autre nom ou un autre RIB.' : errors.beneficiaries ? 'Actualisez la page pour réessayer.' : 'Ajoutez un bénéficiaire pour préparer vos virements.'} action={!search && !errors.beneficiaries && <button className="button primary" onClick={() => setModal({ kind: 'beneficiary' })}>Ajouter un bénéficiaire</button>} />}</section>}

        {page === 'transfers' && <>{!beneficiaries.length && !errors.beneficiaries && !loading && <div className="notice notice-info"><Icon name="people" /><span>Ajoutez d’abord un bénéficiaire pour préparer un virement.</span><button className="text-button" onClick={() => setModal({ kind: 'beneficiary' })}>Ajouter un bénéficiaire</button></div>}<section className="panel"><div className="list-toolbar"><div><h2>Vos virements <span className="count">{transfers.length}</span></h2><p>Retrouvez vos opérations et leur état.</p></div><div className="filters"><div className="search-field"><Icon name="search" /><label className="sr-only" htmlFor="transfer-search">Rechercher un virement</label><input id="transfer-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Bénéficiaire ou description" /></div><label className="sr-only" htmlFor="status-filter">Filtrer par état</label><select id="status-filter" value={filter} onChange={event => setFilter(event.target.value)}><option value="ALL">Tous les états</option>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></div></div>{data.transfers === null && loading ? <LoadingRows /> : visibleTransfers.length ? <TransferTable items={visibleTransfers} beneficiaries={beneficiaries} onDetails={item => setModal({ kind: 'details', item })} /> : <EmptyState icon="transfer" title={search || filter !== 'ALL' ? 'Aucun résultat' : errors.transfers ? 'Liste indisponible' : 'Aucun virement enregistré'} text={search || filter !== 'ALL' ? 'Modifiez votre recherche ou le filtre d’état.' : errors.transfers ? 'Actualisez la page pour réessayer.' : 'Préparez votre première opération depuis cet espace.'} />}</section></>}

        {page === 'assistant' && <ChatPanel messages={messages} pending={pending} error={chatError} onSend={sendMessage} onReset={() => { setMessages([]); setConversationId(null); setChatError(''); }} />}
        <footer className="page-footer"><span>Atlas · Application bancaire de démonstration</span>{updated && <span>Données actualisées à {new Intl.DateTimeFormat('fr-MA', { timeStyle: 'short', timeZone: 'Africa/Casablanca' }).format(updated)}</span>}</footer>
      </main>
    </div>
    {modal?.kind === 'beneficiary' && <BeneficiaryDialog onClose={() => setModal(null)} onSave={createBeneficiary} />}
    {modal?.kind === 'transfer' && <TransferDialog beneficiaries={beneficiaries} onClose={() => setModal(null)} onSave={createTransfer} />}
    {modal?.kind === 'details' && <TransferDetails item={currentTransfer} beneficiary={beneficiaries.find(item => item.id === currentTransfer.beneficiaryId)} onClose={() => setModal(null)} onChange={target => setModal({ kind: 'confirm', item: currentTransfer, target })} />}
    {modal?.kind === 'confirm' && <ConfirmState item={currentTransfer} beneficiary={beneficiaries.find(item => item.id === currentTransfer.beneficiaryId)} target={modal.target} onClose={() => setModal({ kind: 'details', item: currentTransfer })} onSave={changeStatus} />}
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
