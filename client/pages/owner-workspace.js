import {api} from '../http.js';
import {ownerNav} from '../shell.js';
import {escape,icon,link,notice,empty,field,textarea,errorSlot,bindForm,bindActions,modal,flash,date,badge} from '/ui/components.js';
import {bindVehicleMedia} from './vehicle-media.js';
import {vehiclePresentation} from './vehicle-presentation.js';
import {rentalNext,localRentalDate} from './booking-state.js';
import {localDate} from './search-state.js';
import {ownerSections,ownerGroups,ownerBufferKey,restoreOwnerBuffer,cleanOwnerDraft,validOwnerStep,sectionForStep,ownerCalendarItems,ownerRequestTabs,ownerRequestReturn} from './owner-state.js';

const pathFor = id => '/owner/vehicles/'+encodeURIComponent(id);
const vehicleFilters = {all:'Tous',published:'Publiés',pending:'En revue',paused:'En pause',changes_requested:'À corriger',rejected:'Refusés',withdrawn:'Retirés',draft:'Brouillon'};
const amounts = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
const formatAmount = value => Number.isFinite(value) && value >= 0 ? amounts.format(value) : 'Montant non disponible';
const fleetReturn = value => '/owner/vehicles' + (value !== 'all' && Object.hasOwn(vehicleFilters,value) ? '?status='+value : '');
const safeDate = value => value && Number.isFinite(Date.parse(value)) ? date(value) : 'Date non renseignée';
const agendaDates = new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'America/Guadeloupe'});
const reviewLabels = {pending:'En modération',published:'Publié',rejected:'Refusé'};
const reviewColors = {pending:'warning',published:'success',rejected:'danger'};
const ownPresentation = v => vehiclePresentation(v.id==='v1' && v.name!=='Peugeot 208' ? {...v,id:''} : v);
function media(v, sizes='(min-width:1024px) 720px, 100vw') {
  const m=ownPresentation(v).gallery[0];
  return `<figure class="owner-media"><div class="catalogue-media owner-hero-media">
    <img data-vehicle-image data-photo="${m.photo}" data-fallback="${m.fallback}" data-vehicle-name="${escape(v.name)}" src="${m.src}" ${m.srcset?`srcset="${m.srcset}" sizes="${sizes}"`:''} alt="${escape(m.alt)}" width="${m.width}" height="${m.height}">
    <span class="media-label">${m.modelPhoto?'Illustration du modèle':m.photo?'Photo de démonstration':'Illustration fictive'}</span>
    </div>${m.creditId?`<figcaption><a href="/assets/v32/credits.html#photo-${m.creditId}">Crédit de la photo de modèle</a></figcaption>`:''}</figure>`;
}
function vehicleList(vs, filter='all', emptyFleet=false) {
  const query = filter === 'all' ? '' : '?status='+encodeURIComponent(filter);
  return vs.length?`<div class="owner-vehicle-list">${vs.map(v=>`<article class="card owner-vehicle-row">
    ${media(v,'(min-width:1024px) 360px, (min-width:768px) 46vw, 28vw')}
    <div class="owner-vehicle-copy">${v.status ? badge(v.status) : '<p class="owner-meta">État non renseigné</p>'}
      <h2>${escape(v.name)}</h2><p>${escape(v.city)}</p><p><strong>${Number.isFinite(v.price) ? formatAmount(v.price)+' / jour fictif' : 'Tarif non renseigné'}</strong></p>
    </div>
    <div class="owner-card-actions">${link(pathFor(v.id)+query,'Gérer le véhicule','secondary')}<a class="owner-text-link" href="${pathFor(v.id)+query}#owner-calendar">Voir le calendrier</a></div>
    </article>`).join('')}</div>`:empty(emptyFleet ? 'Aucun véhicule dans votre parc' : 'Aucun véhicule dans cette vue',
    emptyFleet ? 'Préparez votre première annonce.' : 'Consultez les autres états du parc.',
    emptyFleet ? link('/owner/vehicles/new','Ajouter mon véhicule','secondary') : link('/owner/vehicles','Voir tout le parc','secondary'));
}
function rentalCard(r,me,tab) {
  const next=rentalNext(r,me.id);
  return `<article class="card owner-request"><div>
    ${r.status==='requested'?'<span class="badge warning">À traiter</span>':badge(r.status)}
    <h2>${escape(r.vehicleName)}</h2><p>${escape(r.renterName)} · ${safeDate(r.start)} → ${safeDate(r.end)}</p>
    <p class="owner-meta">${formatAmount(r.quote?.total)} · ${escape(r.id)}</p>
    <p class="owner-meta">${escape(next.description)}</p></div>
    <div class="owner-card-actions">${link('/rental/'+encodeURIComponent(r.id)+(tab==='all'?'':'?ownerTab='+encodeURIComponent(tab)),'Examiner la demande')}</div></article>`;
}
function calendar(v, rentals) {
  const items = ownerCalendarItems(v, rentals);
  const month = history.state?.ownerMonth || (localRentalDate(items[0]?.start) || localRentalDate(new Date().toISOString())).slice(0,7);
  return `<section class="card owner-calendar" id="owner-calendar" aria-labelledby="calendar-title">
    <h2 id="calendar-title" tabindex="-1">Calendrier de disponibilité</h2>
    <p class="owner-meta">${escape(v.name)} · heure de Guadeloupe</p>
    <div class="owner-calendar-layout"><div>
        <label for="owner-month">Mois à consulter</label>
        <div class="owner-month-controls">
          <button class="secondary" type="button" id="owner-prev-month" aria-label="Mois précédent">${icon('back')}</button>
          <input type="month" id="owner-month" value="${escape(month)}" min="1900-01" max="9999-12">
          <button class="secondary" type="button" id="owner-next-month" aria-label="Mois suivant">${icon('arrow')}</button>
        </div>
        <p id="owner-month-status" role="status"></p>
      <div class="owner-calendar-desktop">
        <div id="owner-month-grid"></div>
        <p class="owner-meta">R · Créneau occupé, D · Demande non réservée, B · Blocage manuel.</p>
      </div>
      <div class="owner-agenda"><h3>Agenda du mois</h3>
        <div class="owner-calendar-list">${items.map(item=>{
          const full = 'Du '+safeDate(item.start)+' au '+safeDate(item.end);
          const start = Date.parse(item.start), end = Date.parse(item.end);
          const range = Number.isFinite(start) && Number.isFinite(end) && start <= end ? agendaDates.formatRange(start,end) : full;
          const contents = `<span class="owner-period-copy"><strong><span aria-hidden="true">${range}</span><span class="sr-only">${full}</span></strong>
            <span>${escape(item.label)} ${item.kind==='held' ? badge(item.status) : ''}</span></span>`;
          const action = item.kind === 'blocked'
            ? `<div class="owner-period-row">${icon('calendar')}${contents}<button class="secondary" type="button" data-unblock="${escape(item.id)}">Libérer</button></div>`
            : `<a class="owner-period-row" href="/rental/${encodeURIComponent(item.id)}">${icon('calendar')}${contents}${icon('arrow')}</a>`;
          return `<article class="owner-period ${item.kind}">${action}</article>`;
        }).join('')}</div>
        <p class="owner-meta" id="owner-agenda-empty" hidden>Aucune période enregistrée ce mois-ci.</p>
      </div>
      </div>
      <form id="block-dates"><h3>Bloquer un créneau</h3>
        <p class="owner-meta">${v.availability?.start && v.availability?.end ? 'Ouvert du '+safeDate(v.availability.start)+' au '+safeDate(v.availability.end)+'.' : 'Disponibilité générale non renseignée.'}</p>
        ${field('Indisponible à partir du','start','','datetime-local','required')}
        ${field('Jusqu’au','end','','datetime-local','required')}
        ${errorSlot}<button type="submit">Bloquer ce créneau</button>
      </form>
    </div>
  </section>`;
}

function bindCalendar(v, rentals) {
  const input = document.getElementById('owner-month');
  const previous = document.getElementById('owner-prev-month');
  const next = document.getElementById('owner-next-month');
  const items = ownerCalendarItems(v,rentals).map(item => ({
    ...item, from: localRentalDate(item.start), until: localRentalDate(item.end)
  }));
  const agenda = [...document.querySelectorAll('.owner-calendar-list .owner-period')];
  let current = input.value;
  function render(announce = false) {
    if (!/^\d{4}-\d{2}$/.test(input.value) || !localDate(input.value+'-01') || input.value < '1900-01') {
      input.value = current;
      return;
    }
    current = input.value;
    const [year,month] = current.split('-').map(Number);
    const start = new Date(current+'-01T12:00:00Z');
    const count = new Date(Date.UTC(year,month,0)).getUTCDate();
    const offset = (start.getUTCDay()+6)%7;
    const label = new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'}).format(start);
    const first = current+'-01T00:00';
    const last = current+'-'+count+'T23:59';
    let active = 0;
    for (const [index,item] of items.entries()) {
      const visible = Boolean(item.from && item.until && item.from <= last && item.until > first);
      agenda[index].hidden = !visible;
      if (visible) active++;
    }
    document.getElementById('owner-agenda-empty').hidden = active > 0;
    const grid = document.getElementById('owner-month-grid');
    grid.innerHTML = `<div class="owner-month-grid" role="list" aria-label="${escape('Périodes · '+label)}">
      ${['Lu','Ma','Me','Je','Ve','Sa','Di'].map(day=>`<span aria-hidden="true" class="owner-weekday">${day}</span>`).join('')}
      ${'<span aria-hidden="true"></span>'.repeat(offset)}
      ${Array.from({length:count},(_,index)=>{
        const day = current+'-'+String(index+1).padStart(2,'0');
        // The interval ends before the following midnight, like the API overlap contract.
        const events = items.filter(item=>item.from && item.until &&
          item.from.slice(0,10) <= day && item.until > day+'T00:00');
        const labels = [...new Set(events.map(item=>item.label))];
        const marks = [...new Set(events.map(item=>({held:'R',requested:'D',blocked:'B'}[item.kind])))];
        return `<span role="listitem" class="owner-day ${events[0]?.kind || ''}" aria-label="${escape([day,...labels].join(' · '))}">${index+1}<small aria-hidden="true">${marks.join(' ')||'·'}</small></span>`;
      }).join('')}</div>`;
    previous.disabled = current === '1900-01';
    next.disabled = current === '9999-12';
    if (announce) {
      history.replaceState({...history.state,ownerMonth:current},'');
      document.getElementById('owner-month-status').textContent = 'Mois affiché : '+label+' · '+active+' période'+(active===1?'':'s');
    }
  }
  function shift(delta) {
    const [year,month] = current.split('-').map(Number);
    const index = year*12 + month-1 + delta;
    input.value = String(Math.floor(index/12)).padStart(4,'0')+'-'+String(index%12+1).padStart(2,'0');
    render(true);
  }
  previous.onclick = () => shift(-1);
  next.onclick = () => shift(1);
  input.onchange = () => render(true);
  render();
}
export async function ownerPage(section,me,id) {
  if(!me.owner){location.replace('/owner/start');return;}
  const main = document.getElementById('main');
  main.classList.add('owner-main','owner-review-main');
  main.innerHTML = '<p role="status">Chargement de l’espace propriétaire…</p>';
  const b = await api('/bootstrap');
  let draft=null,draftError=false,buffer=null;
  if(['dashboard','vehicles'].includes(section)) {
    try{draft=cleanOwnerDraft(await api('/owner/draft'));}catch{draftError=true;}
    try{buffer=restoreOwnerBuffer(sessionStorage.getItem(ownerBufferKey(me.id)),me.id);}catch{/* No browser storage is needed to read the parc. */}
  }
  const identity=await api('/me');if(b.me?.id!==me.id||identity?.id!==me.id||!identity.owner||identity.status!=='active')throw Error('Le compte propriétaire a changé. Rechargez avec le compte courant.');
  const owned = b.owned.filter(vehicle=>vehicle.ownerId===me.id);
  const rs = b.rentals.filter(r=>r.ownerId===me.id);
  const params = new URLSearchParams(location.search);
  const local=Object.values(buffer?.groups||{}).some(g=>Object.keys(g).length)>0,hasDraft=Boolean(local||buffer?.attempt||Object.keys(draft||{}).length),savedStep=(local||buffer?.attempt?buffer.step:validOwnerStep(draft?.step))||1;
  const draftCard=hasDraft?`<article class="card owner-draft-card"><span class="badge ${buffer?.attempt?'warning':'success'}">${buffer?.attempt?'Envoi à vérifier':local?'Saisie locale à reprendre':'Brouillon enregistré'}</span><h2>${escape(buffer?.attempt?.body.name||(local?Object.assign({},...Object.values(buffer.groups)).name:null)||draft?.name||'Votre annonce à préparer')}</h2><p>${ownerSections[sectionForStep(savedStep)].title} · ${ownerGroups[savedStep-1]}</p>${link('/owner/vehicles/new?step='+savedStep,buffer?.attempt?'Vérifier mon envoi':'Reprendre le brouillon','secondary')}</article>`:'';
  const draftWarning=draftError?notice('Le brouillon enregistré est indisponible. La saisie locale éventuelle reste séparée ; ouvrez l’assistant pour vérifier et reprendre.','warning'):'';
  let body='';
  if(section==='dashboard') {
    const actionable=rs.find(r=>r.status==='requested')||rs.find(r=>['return_reported','returned'].includes(r.status)),next=actionable&&rentalNext(actionable,me.id);
    const resumeUrl = hasDraft ? '/owner/vehicles/new?step='+savedStep : '/owner/vehicles/new';
    body=`<header class="owner-heading"><h1>Aujourd’hui</h1><p>Bonjour ${escape(me.name)} · Espace propriétaire</p></header>
      <div class="owner-counts">
        <a class="card" href="/owner/requests?tab=requested"><strong>${rs.filter(r=>r.status==='requested').length}</strong><span>Demandes à traiter</span></a>
        <a class="card" href="/owner/vehicles"><strong>${owned.length}</strong><span>Véhicules</span></a>
        <a class="card" href="${resumeUrl}"><strong>${draftError?'À vérifier':hasDraft?1:0}</strong><span>Brouillon ${local?'local':'à reprendre'}</span></a>
      </div>
      <div class="owner-dashboard-layout">
        <section class="owner-priority"><span class="badge">${actionable?escape(next.actor):'Votre prochaine annonce'}</span>
          <h2>${actionable?escape((actionable.status==='requested'?'Demande · ':'')+actionable.vehicleName):'Votre parc, à votre rythme'}</h2>
          <p>${actionable?safeDate(actionable.start)+' → '+safeDate(actionable.end):'Ajoutez un véhicule ou vérifiez les disponibilités de vos annonces.'}</p>
          ${actionable?link('/rental/'+encodeURIComponent(actionable.id)+(actionable.status==='requested'?'?ownerTab=requested':''),actionable.status==='requested'?'Examiner la demande':'Consulter le suivi','light'):link('/owner/vehicles/new','Ajouter un véhicule','light')}
        </section>
        <aside>${draftWarning}${draftCard || (draftError ? '' : '<section class="card"><h2>Brouillon</h2><p>Aucun brouillon à reprendre.</p></section>')}
          <div class="owner-shortcuts">${link('/owner/revenue','Revenus fictifs','secondary')}${link('/owner/reputation','Réputation et avis','secondary')}${link('/rentals','Mes locations','secondary')}${link('/messages','Messages','secondary')}</div>
        </aside>
        <section class="owner-dashboard-fleet"><div class="section-heading"><h2>Mon parc</h2><a class="owner-text-link" href="/owner/vehicles">Voir tous mes véhicules</a></div>${vehicleList(owned.slice(0,3),'all',!owned.length)}</section>
      </div>`;
  }
  if(section==='vehicles') {
    const requested = params.get('status');
    const filter = Object.hasOwn(vehicleFilters,requested) ? requested : 'all';
    const list=filter==='all'?owned:filter==='draft'?[]:owned.filter(v=>v.status===filter);
    const filters = Object.entries(vehicleFilters).map(([value,label])=>`<a href="${fleetReturn(value)}" ${filter===value?'aria-current="page"':''}>${label}</a>`);
    const secondary = Object.keys(vehicleFilters).slice(4).includes(filter);
    body=`<div class="section-heading owner-heading"><div><h1>Mes véhicules</h1><p>${owned.length} véhicule${owned.length===1?'':'s'} dans votre parc</p></div>${link('/owner/vehicles/new',icon('plus')+' Ajouter un véhicule')}</div>
      <nav class="owner-filters owner-fleet-filters" aria-label="États du parc">
        ${filters.slice(0,4).join('')}<details id="fleet-filters" ${secondary?'data-active':''} open>
          <summary>Autres états${secondary?' · '+vehicleFilters[filter]:''}</summary><div>${filters.slice(4).join('')}</div>
        </details>
      </nav>${draftWarning}${filter==='draft'?(draftCard||(draftError?'':empty('Aucun brouillon à reprendre','Préparez une annonce en quatre sections.',link('/owner/vehicles/new','Ajouter mon véhicule','secondary')))):vehicleList(list,filter,!owned.length)+(filter==='all'?draftCard:'')}`;
  }
  if(section==='requests') {
    const requested = params.get('tab');
    const tab = requested || 'all';
    const list = rs.filter(r=>tab==='all'||r.status===tab);
    body=`<header class="owner-heading"><h1>Demandes et locations</h1><p>Retrouvez les dossiers qui nécessitent votre réponse.</p></header>
      <nav class="owner-filters" aria-label="États des demandes">${Object.entries(ownerRequestTabs).map(([value,label])=>`<a href="${ownerRequestReturn(value)}" ${tab===value?'aria-current="page"':''}>${label}${value==='all'?' ('+rs.length+')':''}</a>`).join('')}</nav>
      ${list.length?`<div class="owner-request-list">${list.map(r=>rentalCard(r,me,tab)).join('')}</div>`:empty('Aucune demande dans cette vue','Les nouvelles demandes apparaissent après actualisation.',tab==='all' ? '' : link('/owner/requests','Voir toutes les demandes','secondary'))}
      <button class="secondary section" id="refresh">${icon('refresh')}Actualiser</button>`;
  }
  if(section==='revenue') {
    const paid=rs.filter(r=>r.payment==='simulated_paid');
    const total = paid.every(r=>Number.isFinite(r.quote?.total) && r.quote.total >= 0) ? paid.reduce((n,r)=>n+r.quote.total,0) : null;
    body=`<header class="owner-heading"><h1>Mes revenus fictifs</h1><p>Montants bruts issus des paiements simulés.</p></header>
      ${notice('<strong>Données de démonstration</strong><p>Seuls les paiements simulés alimentent le total. Les frais et le montant net restent indéfinis.</p>')}
      <div class="owner-counts"><article class="card"><strong>${paid.length ? formatAmount(total) : 'Aucun paiement'}</strong><span>Volume brut simulé</span></article>
        <article class="card"><strong>Fictif</strong><span>Profil de versement</span></article><article class="card"><strong>Non défini</strong><span>Net à verser</span></article>
      </div>${paid.length?`<section class="card owner-payment-list"><h2>Paiements simulés</h2><ul>${paid.map(r=>`<li>
        <a href="/rental/${encodeURIComponent(r.id)}">${icon('file')}<span><strong>${escape(r.vehicleName)}</strong>
          <span>${formatAmount(r.quote?.total)} · ${safeDate(r.start)} → ${safeDate(r.end)}</span></span>${badge(r.status)}${icon('arrow')}</a>
      </li>`).join('')}</ul></section>`:empty('Aucun paiement simulé','Les locations payées alimenteront cette vue.')}`;
  }
  const reviews = b.reviews.filter(r=>r.ownerId===me.id);
  if(section==='reputation') {
    body=`<header class="owner-heading"><h1 id="owner-reputation-title" tabindex="-1">Réputation et avis</h1><p>Avis liés à vos locations terminées.</p></header>
      ${reviews.length?`<div class="owner-review-list">${reviews.map(r=>`<article class="card">
        <h2>${escape(owned.find(v=>v.id===r.vehicleId)?.name || 'Avis de location')}</h2>
        <span class="badge ${reviewColors[r.status] || 'neutral'}">${escape(reviewLabels[r.status] || 'Statut non renseigné')}</span>
        <p><strong>Véhicule ${Number.isFinite(r.vehicleRating ?? r.rating) ? (r.vehicleRating ?? r.rating)+'/5' : '· note non renseignée'}${Number.isFinite(r.ownerRating) ? ' · Propriétaire '+r.ownerRating+'/5' : ''}</strong></p>
        ${r.at?`<p class="owner-meta">${safeDate(r.at)}</p>`:''}<p>${escape(r.comment)}</p>
        ${r.reply?`<div class="owner-review-reply"><h3>Votre réponse</h3><p>${escape(r.reply)}</p></div>`:''}
        <button class="secondary" type="button" data-reply="${escape(r.id)}">${r.reply ? 'Modifier ma réponse' : 'Répondre à cet avis'}</button></article>`).join('')}</div>`:empty('Votre réputation se construit','Les avis des locations terminées apparaîtront ici.')}`;
  }
  const v=section==='vehicle'?owned.find(v=>v.id===id):null,docs=b.documents.filter(d=>d.vehicleId===id);
  if(section==='vehicle') {
    if(!v)throw Object.assign(new Error('Véhicule introuvable dans votre espace.'),{status:403});
    const condition=ownPresentation(v).condition;
    body=`<a class="owner-back" href="${fleetReturn(params.get('status'))}">${icon('back')}Mon parc</a><header class="owner-heading owner-vehicle-heading"><h1 id="owner-vehicle-title" tabindex="-1">${escape(v.name)}</h1><p class="owner-meta">${escape(v.city)} · version ${v.version} de l’annonce</p>${badge(v.status)}</header><p id="owner-context" role="status"></p>${v.reason?notice(escape(v.reason),'warning'):''}<div class="owner-detail-layout"><div class="owner-detail-content">${media(v)}
      <nav class="owner-shortcuts" aria-label="Gérer cette annonce"><a class="card" href="#owner-calendar">${icon('calendar')}Calendrier</a><a class="card" href="#owner-condition">${icon('camera')}État et photos</a><a class="card" href="#owner-documents">${icon('file')}Documents</a><a class="card" href="/vehicle/${encodeURIComponent(v.id)}">${icon('car')}Aperçu de la fiche</a></nav>
      <section class="card" id="owner-condition"><h2>État et photos</h2>${condition?`<p>Exemple visuel fictif lié à la fixture v1 · ${escape(condition.date)}</p><p><strong>${escape(condition.zone)} · ${escape(condition.title)}</strong></p><p>${escape(condition.description)}</p>`:'<p>État non renseigné. Aucune déclaration physique structurée n’est fournie par l’API pour ce véhicule.</p>'}<p class="owner-meta">Les justificatifs et les constats ont leurs propres contrôles. L’édition structurée des défauts n’est pas disponible dans ce mock.</p></section>
      <section class="card"><h2>Modifier les informations</h2><form id="edit-vehicle">${field('Nom du véhicule','name',v.name,'text','required maxlength="80"')}${field('Prix journalier fictif (€)','price',v.price,'number','required min="1" max="1000"')}${textarea('Description','description',v.description,'required minlength="10" maxlength="1500"')}${errorSlot}<button type="submit" ${v.status==='withdrawn'?'disabled':''}>Enregistrer les modifications</button></form>${v.status==='withdrawn'?'<p>Une annonce retirée ne peut plus être modifiée.</p>':''}</section></div>
      <aside class="owner-detail-aside"><section class="card"><h2>Gérer l’annonce</h2><div class="stack">${v.status==='published'?'<button data-manage="pause" class="secondary">Mettre en pause</button>':''}${v.status==='paused'?`<button data-manage="resume" ${v.checksPassed?'':'disabled'}>Remettre en ligne</button>${v.checksPassed?'':'<p>Revue requise avant remise en ligne.</p>'}`:''}${v.status!=='withdrawn'?'<button data-manage="remove" class="danger-button">Retirer le véhicule</button>':''}</div></section><section class="card" id="owner-documents"><h2 id="owner-documents-title" tabindex="-1">Documents du véhicule</h2>${docs.map(d=>`<article class="owner-document"><h3>${escape(d.kind)}</h3><p>${badge(d.status)} · version ${d.version}</p>${d.reason?`<p>${escape(d.reason)}</p>`:''}<button class="secondary" data-document="${escape(d.kind)}">Soumettre une nouvelle version fictive</button></article>`).join('')||'<p>Aucun document disponible dans votre espace pour cette annonce.</p>'}${notice('Toute nouvelle version exige une revue. Une annonce publiée repasse en contrôle ; une annonce en pause ne peut pas reprendre sans contrôles valides.','warning')}</section></aside></div>${calendar(v,rs)}`;
  }
  main.innerHTML=ownerNav()+`<div class="client-operational owner-workspace owner-surface owner-view-${section}">${body}</div>`;bindVehicleMedia(main);
  document.getElementById('refresh')?.addEventListener('click',()=>location.reload());
  const filters = document.getElementById('fleet-filters');
  if (filters) {
    const wide = matchMedia('(min-width:768px)');
    const updateFilterDisclosure = () => { filters.open = wide.matches || filters.hasAttribute('data-active'); };
    wide.addEventListener('change',updateFilterDisclosure);
    updateFilterDisclosure();
  }

  let writing = false, pending = null, blocked = false;
  const storageKey = 'peyi-owner-write-v1:'+encodeURIComponent(me.id)+':'+location.pathname;
  function readAttempt() {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const attempt = JSON.parse(raw);
    if (typeof attempt?.signature !== 'string' || !/^[a-f0-9-]{36}$/.test(attempt.key))
      throw Error('Les informations de reprise sont illisibles.');
    return attempt;
  }
  async function sameAccount() {
    const actor = await api('/me');
    if (!blocked && actor?.id === me.id && actor.owner && actor.status === 'active') return;
    blocked = true;
    document.querySelector('dialog[open]')?.close();
    main.innerHTML = `<h1 tabindex="-1">Compte propriétaire changé</h1>${notice('Rechargez avec le compte courant pour retrouver son espace.','warning')}${link('/owner','Recharger mon espace','secondary')}`;
    main.querySelector('h1').focus();
    throw Error('Le compte propriétaire a changé.');
  }

  async function currentData() {
    const data = await api('/bootstrap');
    await sameAccount();
    if (data.me?.id !== me.id) throw Error('Le compte propriétaire a changé. Rechargez la page.');
    return data;
  }

  const snapshot = (vehicle,documents) => JSON.stringify([vehicle,documents]);
  const original = v && snapshot(v,docs);
  const currentVehicle = data => data.owned.find(vehicle=>vehicle.id===id && vehicle.ownerId===me.id);
  const currentDocuments = data => data.documents.filter(doc=>doc.vehicleId===id);
  function verifyVehicle(fresh) {
    const actual = currentVehicle(fresh);
    if (actual && snapshot(actual,currentDocuments(fresh)) === original) return;
    const slot = document.getElementById('owner-context');
    slot.textContent = 'Annonce ou documents modifiés. Votre saisie reste ici. Actualisez et réexaminez avant d’agir. ';
    const reload = document.createElement('a');
    reload.href = location.pathname+location.search+location.hash;
    reload.textContent = 'Actualiser l’annonce';
    slot.append(reload);
    throw Error('Annonce ou documents modifiés : actualisez puis réexaminez la version courante.');
  }

  function finish(focus, message, month) {
    sessionStorage.removeItem(storageKey);
    pending = null;
    const url = location.pathname + location.search + (focus === 'calendar-title' ? '#owner-calendar' : location.hash);
    history.replaceState({...history.state,...(month ? {ownerMonth:month} : {}),ownerFocus:focus},'',url);
    flash(message);
    location.reload();
  }

  async function submit(path, body, {matches, message, focus, month, verify = verifyVehicle}) {
    if (blocked || writing) throw Error('Une vérification est déjà en cours.');
    const signature = JSON.stringify([path,body]);
    if (pending && pending.signature !== signature)
      throw Error('Un envoi reste à vérifier. Reprenez la même action avec les mêmes valeurs.');
    writing = true;
    try {
      await sameAccount();
      const data = await currentData();
      if (pending && matches(data)) { finish(focus,message,month); return; }
      verify(data);
      const previous = readAttempt();
      pending ??= previous?.signature === signature ? previous : {signature,key:crypto.randomUUID()};
      sessionStorage.setItem(storageKey,JSON.stringify(pending));
      try {
        await api(path,body,'POST',pending.key);
      } catch (error) {
        if (error.status >= 400 && error.status < 500) {
          sessionStorage.removeItem(storageKey);
          pending = null;
          if ([401,403].includes(error.status)) await sameAccount();
          throw error;
        }
        const fresh = await currentData();
        if (!matches(fresh)) throw Error('Le résultat reste à vérifier. Votre saisie est conservée. Confirmez de nouveau les mêmes valeurs pour réessayer.');
      }
      await sameAccount();
      finish(focus,message,month);
    } finally {
      writing = false;
    }
  }

  const managePath = action => pathFor(id)+'/'+action;
  const windowDate = value => value+':00-04:00';
  bindActions('[data-reply]', el => {
    const review = reviews.find(item=>item.id===el.dataset.reply);
    const findReview = data => data.reviews.find(item=>item.id===review.id && item.ownerId===me.id);
    modal('Répondre à l’avis',textarea('Votre réponse publique','reply',review.reply || '','required minlength="3" maxlength="1000"'),values => {
      const reply = values.reply.trim();
      if (reply.length < 3) throw Error('La réponse doit comporter au moins trois caractères.');
      return submit('/reviews/'+encodeURIComponent(review.id),{reply},{
        verify: data => {
          const latest = findReview(data);
          if (!latest || latest.reply !== review.reply) throw Error('Cet avis a changé. Rouvrez-le avant de répondre.');
        },
        matches: data => findReview(data)?.reply === reply,
        focus:'owner-reputation-title',message:'Réponse enregistrée.'
      });
    });
  });
  bindForm('edit-vehicle', values => {
    const body = {name:values.name.trim(),price:Number(values.price),description:values.description.trim()};
    return submit(managePath('edit'),body,{
      matches: data => Object.entries(body).every(([key,value])=>currentVehicle(data)?.[key]===value),
      focus:'owner-vehicle-title',message:'Annonce mise à jour.'
    });
  });
  bindForm('block-dates', values => {
    if (!localDate(values.start) || !localDate(values.end) || values.end <= values.start)
      throw Error('La fin du blocage doit suivre son début · heure Guadeloupe.');
    const body = {start:windowDate(values.start),end:windowDate(values.end)};
    const knownBlocks = new Set((v.availability.blocked || []).map(block=>block.id));
    modal('Bloquer cette période ?',`<p>Du ${safeDate(body.start)} au ${safeDate(body.end)} · heure de Guadeloupe.</p>`,() =>
      submit(managePath('block'),body,{
        matches: data => !!currentVehicle(data)?.availability?.blocked.some(block=>!knownBlocks.has(block.id)
          && Date.parse(block.start)===Date.parse(body.start) && Date.parse(block.end)===Date.parse(body.end)),
        focus:'calendar-title',month:values.start.slice(0,7),message:'Blocage manuel enregistré.'
      }));
  });
  bindActions('[data-unblock]', el => {
    const blockId = el.dataset.unblock;
    const block = (v.availability.blocked || []).find(item=>item.id===blockId);
    modal('Libérer ce blocage ?',`<p>Du ${safeDate(block.start)} au ${safeDate(block.end)} · heure de Guadeloupe.</p>`,() =>
      submit(managePath('unblock'),{id:blockId},{
        matches:data=>!!currentVehicle(data) && !currentVehicle(data).availability.blocked.some(item=>item.id===blockId),
        focus:'calendar-title',message:'Blocage manuel levé.'
      }));
  });
  bindActions('[data-document]', el => {
    const kind = el.dataset.document;
    const previous = docs.find(item=>item.kind===kind)?.version || 0;
    modal('Remplacer ce document ?',notice('Un justificatif synthétique sera créé pour '+escape(kind)+'. Sa nouvelle version devra être revue.'),() =>
      submit('/documents',{kind,vehicleId:id},{
        matches:data=>currentDocuments(data).some(item=>item.kind===kind && item.version>previous),
        focus:'owner-documents-title',message:'Nouvelle version soumise au contrôle.'
      }));
  });
  const transitions = {
    pause: ['Mettre cette annonce en pause ?','paused','Annonce mise en pause.'],
    resume: ['Remettre cette annonce en ligne ?','published','Annonce remise en ligne.'],
    remove: ['Retirer ce véhicule ?','withdrawn','Annonce retirée.']
  };
  bindActions('[data-manage]', el => {
    const action = el.dataset.manage;
    const [title,status,message] = transitions[action];
    modal(title,'<p>Les locations déjà acceptées restent à traiter. L’API vérifie les contrôles et les conflits.</p>',() =>
      submit(managePath(action),{},{
        matches:data=>currentVehicle(data)?.status===status,
        focus:'owner-vehicle-title',message
      }));
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !blocked) sameAccount().catch(() => {});
  });
  if (v) {
    bindCalendar(v,rs);
    try {
      const attempt = readAttempt();
      if (attempt) {
        const [path,body] = JSON.parse(attempt.signature);
        const form = document.getElementById('block-dates');
        if (path === managePath('block')) {
          form.elements.start.value = localRentalDate(body.start);
          form.elements.end.value = localRentalDate(body.end);
          document.getElementById('owner-context').textContent = 'Blocage à vérifier. Rouvrez le calendrier pour reprendre la période saisie.';
        }
      }
    } catch {
      document.getElementById('owner-context').textContent = 'La reprise est indisponible dans cet onglet. Vérifiez l’état de l’annonce.';
    }
  }
  const focus = history.state?.ownerFocus;
  if (focus) {
    const state = {...history.state};
    delete state.ownerFocus;
    history.replaceState(state,'');
    document.getElementById(focus)?.focus();
  } else if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
  }
}
