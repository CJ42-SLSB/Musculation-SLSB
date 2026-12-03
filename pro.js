/* Tableau de bord et carnet du binôme 2de pro. Les choix sont conservés par fiche et par mobile. */
(() => {
  'use strict';
  const STORE = 'slsb-seconde-pro-v1';
  const h = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const js = value => h(JSON.stringify(String(value)));
  const mainGroups = new Set(['jambes','bras','dos','abdos']);
  const data = () => window.SLSBProData;
  const modules = () => data()?.sessions ?? [];
  const formats = () => data()?.mobiles ?? [];
  const exFor = id => data()?.exercises?.[id];
  let cache;
  function read() {
    if (!cache) { try { cache = JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch (_) { cache = {}; } }
    cache.drafts ??= {};
    return cache;
  }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(read())); } catch (_) {} }
  let returnFocus = null;
  let privatePage = 'session';
  const lessons = () => modules();
  function current() {
    const st = read(), all = lessons();
    return all.find(s => s.id === st.session) || all.at(-1);
  }
  function fresh() { return {mobile:'',pupils:{A:'',B:''},selected:{},notes:{},records:{}}; }
  function draft() { const s = current(); return s ? (read().drafts[s.id] ??= fresh()) : fresh(); }
  function mobile() { return formats().find(m => m.id === draft().mobile); }
  function mode(m = mobile()) {
    const x = `${m?.id ?? ''} ${m?.method ?? ''} ${m?.name ?? ''}`.toLowerCase();
    return x.includes('emom') || x.includes('puissance') || m?.id === 'P' ? 'emom'
      : x.includes('amrap') || x.includes('développement') || m?.id === 'D' ? 'amrap'
      : m ? 'hold' : '';
  }
  function selectLesson(id) {
    if (!lessons().some(x => x.id === id)) return;
    read().session = id; privatePage = 'session'; save(); render();
  }
  function selectMobile(id) {
    if (!formats().some(x => x.id === id)) return;
    draft().mobile = id; save(); render();
  }
  function pick(group,id) {
    const g = current()?.groups?.find(g => g.id === group);
    if (!g?.options?.includes(id)) return;
    draft().selected[group] = id; save(); render();
    document.getElementById('pro-pick-'+group+'-'+id)?.focus({preventScroll:true});
  }
  function setPerson(who,value) {
    if (who !== 'A' && who !== 'B') return;
    draft().pupils[who] = String(value).slice(0,32); save();
  }
  function setNote(key,value) {
    if (!['coachA','coachB','bilanA','bilanB'].includes(key)) return;
    draft().notes[key] = String(value).slice(0,600); save();
  }
  function rowsFor(group,ex,who,create = true) {
    const d = draft(), key = [d.mobile,group,ex,who].join('|');
    return create ? (d.records[key] ??= [{},{},{},{}]) : d.records[key] ?? [];
  }
  function record(group,ex,who,i,k,value) {
    if (!mainGroups.has(group) || !['A','B'].includes(who) || ![0,1,2,3].includes(i)
        || !['done','value'].includes(k) || draft().selected[group] !== ex || !mobile()) return;
    rowsFor(group,ex,who)[i][k] = k === 'done' ? Boolean(value) : String(value).replace(/[^0-9]/g,'').slice(0,3);
    save();
  }
  function setView(page) {
    if (!['session','review'].includes(page)) return;
    privatePage = page; render(); window.scrollTo?.(0,0);
  }
  function clearDraft() {
    if (!window.confirm('Effacer les choix et les traces du binôme pour cette fiche seulement ?')) return;
    delete read().drafts[current().id]; privatePage = 'session'; save(); render();
  }
  function day(value) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) {
      const [y,m,d]=value.split('-'); return `${d}/${m}/${y}`;
    }
    return value || '';
  }
  function goSession() { privatePage = 'session'; go('session'); }
  function methodCue(kind) {
    return kind === 'emom' ? 'Au début de ta minute : 4 répétitions propres au total (2 par côté si tu alternes), sauf si la fiche précise un autre nombre ou une durée de 10 s, puis repose-toi jusqu’au relais.'
      : kind === 'amrap' ? 'Pendant 35 s : compte les répétitions propres, avec 3 s sur le retour ou la descente. Repose-toi 25 s avant le relais.'
      : kind === 'hold' ? 'Tiens 30 s sans bloquer ta respiration. Si le maintien est unilatéral : 15 s par côté. Repose-toi jusqu’au relais.' : '';
  }
  function modeText(e,k = mode()) {
    const v = e?.[k];
    return typeof v === 'string' ? v : v?.cue || v?.text || '';
  }
  function home() {
    return `<section class="hero"><p class="eyebrow">EPS · 2de PRO · RENFORCEMENT</p><h1>Renforcement musculaire</h1>
      <p>Un mobile par binôme. Un exercice parmi deux à chaque bloc.</p>
      <p>Séquence : <strong>2de pro</strong> <button class="secondary" onclick="changeSequence()">Changer</button></p>
      <button class="lime" onclick="SLSBPro.goSession()">Ouvrir ma séance →</button></section>
      <div class="grid two"><article class="card"><h2>Les trois mobiles</h2><p class="muted">Puissance, développement musculaire, renforcement santé.</p><button class="secondary" onclick="go('mobiles')">Voir les mobiles</button></article>
      <article class="card"><h2>Les exercices</h2><p class="muted">Consignes, variantes et positions de départ quand elles sont fiables.</p><button class="secondary" onclick="go('library')">Ouvrir le catalogue</button></article></div>
      <div class="notice">Aucun compte. Le brouillon reste dans cet onglet. Avant de le fermer, conserve la fiche avec le bouton « Imprimer / enregistrer en PDF ».</div>`;
  }
  function mobiles() {
    return `<p class="eyebrow">Choisir son effet</p><h1>Les mobiles de 2de pro</h1>
      <div class="grid">${formats().map(m => `<article class="card mobile" style="--c:var(--d)"><span class="tag">${h(m.name)}</span><p class="metric">${h(m.method)}</p><p>${h(m.short)}</p><p>${h(methodCue(mode(m)))}</p><p class="muted">${h(m.rule)}</p></article>`).join('')}</div>
      <div class="notice">Échauffement, mobilité et cardio ont leur propre rythme. Le mobile donne le format des quatre blocs de renforcement.</div>`;
  }
  function detailBtn(id,e,small = false) { return `<button class="secondary${small?' small':''}" data-pro-ex="${h(id)}" aria-label="${h('Fiche technique : '+e.name)}" onclick="SLSBPro.openDetail(${js(id)},this)">${small?'Fiche technique ↗':h(e.name)+' ↗'}</button>`; }
  function library() {
    const pool = new Map(), values = new Map();
    for (const s of lessons()) for (const g of s.groups || []) {
      pool.set(g.id,g.label); if (!values.has(g.id)) values.set(g.id,new Set());
      for (const id of g.options || []) if (exFor(id)) values.get(g.id).add(id);
    }
    return `<p class="eyebrow">Apprendre</p><h1>Exercices de 2de pro</h1><p class="muted">Ouvre une fiche pour consulter ses consignes. Certains gestes sont à voir avec l’enseignante.</p>
      <div class="grid two">${[...pool].map(([key,label])=>`<section class="card"><h2>${h(label)}</h2><div class="stack">${[...(values.get(key)||[])].map(id=>detailBtn(id,exFor(id))).join('')}</div></section>`).join('')}</div>`;
  }
  function closeDetail(restore = true) {
    const modal = document.getElementById('modal');
    if (modal?.querySelector('[data-pro-dialog]')) modal.innerHTML = '';
    if (restore && returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    returnFocus = null;
  }
  function openDetail(id,trigger) {
    const ex = exFor(id), modal=document.getElementById('modal');
    if (!ex || !modal) return;
    const figure = window.SLSBProVisuels?.[ex.art] ?? window.SLSBProVisuels?.[id];
    const reference = ex.source && /^https:\/\//.test(ex.source.url || '') ? `<p class="external-ref"><a href="${h(ex.source.url)}" target="_blank" rel="noopener noreferrer">${h(ex.source.name)} ↗</a><span> Référence du mouvement · Internet requis.</span></p>` : '';
    returnFocus=trigger || document.activeElement;
    modal.innerHTML = `<div class="dialog-back" onclick="if(event.target===this)SLSBPro.closeDetail()"><section class="dialog" data-pro-dialog role="dialog" aria-modal="true" aria-labelledby="pro-detail-name">
      <div class="row spread"><p class="eyebrow">2de PRO · FICHE TECHNIQUE</p><button id="pro-detail-close" class="secondary small" onclick="SLSBPro.closeDetail()">Fermer ✕</button></div>
      <h2 id="pro-detail-name">${h(ex.name)}</h2>
      ${figure ? `<div class="demo-panel"><div class="demo-header"><strong>Repères de placement</strong></div><div style="width:100%;display:grid">${figure.svg}</div><p class="demo-note">${h(figure.caption)}</p></div>` : '<p class="notice">Pas de schéma précis pour cette variante. Demande à l’enseignante de montrer le geste.</p>'}
      <div class="coach"><h3>À faire</h3>${h(ex.do)}</div><div class="coach bad"><h3>À éviter</h3>${h(ex.avoid)}</div>
      ${modeText(ex) ? `<div class="notice"><strong>${h(mobile()?.method)} :</strong> ${h(modeText(ex))}</div>` : ''}${reference}</section></div>`;
    document.getElementById('pro-detail-close')?.focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('[data-pro-dialog]')) closeDetail(); });
  function availableGroup(g,who,id,k) {
    return (g.options || []).includes(id) && Boolean(exFor(id)) && (!mainGroups.has(g.id) || Boolean(k));
  }
  function practiceBoxes(group,id,who) {
    const k=mode(), r=rowsFor(group,id,who,false);
    return `<div class="card" style="padding:12px"><h3>Élève ${who}${draft().pupils[who] ? ' · '+h(draft().pupils[who]) : ''}</h3>
      <div class="series-grid two">${[0,1,2,3].map(i=>{
        const q=r[i] || {}, args=[group,id,who].map(js).join(',');
        const unit = k==='hold' || k==='emom' && /(?:^|\s)10\s*s(?:\s|$|[.,])/.test(modeText(exFor(id),'emom')) ? 'Secondes tenues' : k==='amrap'?'Répétitions propres':'Répétitions';
        return `<div class="set"><strong>Passage ${i+1}</strong><label>${unit}<input aria-label="${unit}, élève ${who}, passage ${i+1}" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${h(q.value ?? '')}" oninput="SLSBPro.record(${args},${i},'value',this.value)"></label>
          <label style="display:flex;align-items:center;gap:8px;margin-top:8px;min-height:44px"><input aria-label="Passage ${i+1} réalisé, élève ${who}" type="checkbox" ${q.done?'checked':''} onchange="SLSBPro.record(${args},${i},'done',this.checked)"> Réalisé</label></div>`;
      }).join('')}</div></div>`;
  }
  function groupCard(g,noCardio) {
    const d=draft(), id=d.selected[g.id], ex=exFor(id), k=mode(), work=mainGroups.has(g.id);
    const isMob=g.id==='mobilite', isCardio=g.id==='cardio';
    const groupTitle = isMob?'Mobilité':isCardio?'Cardio':g.label;
    const time = work?(noCardio?'15 min':'12 min'):(isMob||isCardio?'8 min':'');
    const prep = isMob?'Choisissez un geste. Suivez le temps indiqué sur sa fiche et inversez les rôles entre chaque passage. Le reste du bloc sert à essayer et ajuster.'
      : isCardio?'Au début de chaque minute : 20 s d’effort, puis 40 s de récupération. A et B alternent, 4 passages chacun.'
      : noCardio
        ? '3 min pour voir et essayer le geste. Puis 8 min : A travaille, B observe ; à la minute suivante, on inverse. Garde 4 min pour le mini-défi technique, le conseil et la transition.'
        : '2 min d’essai. Puis 8 min : A travaille, B observe ; à la minute suivante, on inverse. Termine par 2 min de retour et de transition.';
    return `<section class="card" aria-labelledby="pro-title-${h(g.id)}">
      <div class="row spread"><h2 id="pro-title-${h(g.id)}">${h(groupTitle)}</h2><span class="pill">${time}</span></div>
      <p class="muted">${h(g.rule || prep)}</p>
      <div class="grid two">${(g.options||[]).map((eid,ix)=>{
        const e=exFor(eid); if (!e) return '';
        return `<div class="group"><button id="pro-pick-${h(g.id)}-${h(eid)}" class="choice${id===eid?' selected':''}" aria-pressed="${id===eid}" onclick="SLSBPro.pick(${js(g.id)},${js(eid)})">${h(e.name)} <span>${id===eid?'✓':'Choix '+(ix+1)}</span></button><div style="margin-top:5px">${detailBtn(eid,e,true)}</div></div>`;
      }).join('')}</div>
      ${ex && availableGroup(g,'A',id,k) ? `<div class="notice"><strong>${h(ex.name)}</strong><br>${h(work ? modeText(ex,k) || methodCue(k) : ex.setup || ex.do)}${work && modeText(ex,k) ? `<br><span class="help">${h(methodCue(k))}</span>` : ''}</div>
        ${work ? `<div class="grid two">${practiceBoxes(g.id,id,'A')}${practiceBoxes(g.id,id,'B')}</div>` : ''}` : (work && id ? '<p class="notice">Choisis le mobile du binôme pour ouvrir les passages.</p>' : '')}</section>`;
  }
  function warmup(s,d) {
    const args = {sequenceId:'seconde-pro', sessionNumber:Math.max(1,lessons().indexOf(s)+1), mobile:mobile()?.name || '', coupleNames:[], hasCardio:s.groups.some(g=>g.id==='cardio'),
      exerciseNames:(s.groups||[]).map(g=>exFor(d.selected[g.id])?.name).filter(Boolean)};
    return window.SLSBWarmup?.render(args) || '<section class="card"><h2>Échauffement · 10 min</h2><p>Monte progressivement en température. Mobilise tes articulations, puis teste les gestes du jour en amplitude courte.</p></section>';
  }
  function session() {
    const s=current(), d=draft();
    if (!s) return '<div class="notice">Aucune fiche 2de pro n’est disponible.</div>';
    if (privatePage === 'review') return review(s,d);
    const groups = s.groups || [];
    const moves = groups.filter(g=>!mainGroups.has(g.id));
    const work = groups.filter(g=>mainGroups.has(g.id));
    const noCardio = !moves.some(g=>g.id==='cardio');
    const label = s.label || s.title;
    const plan = Array.isArray(s.plan) ? s.plan : noCardio
      ? [['10 min','Échauffement'],['8 min','Mobilité'],['5 min','Essais et installation'],['4 × 15 min','Ateliers'],['7 min','Bilan et rangement']]
      : [['10 min','Échauffement'],['8 min','Mobilité'],['8 min','Cardio'],['8 min','Essais et installation'],['4 × 12 min','Ateliers'],['8 min','Bilan et rangement']];
    return `<p class="eyebrow">Carnet du binôme · 2de pro</p><h1>${h(label)}</h1>
    <section class="card"><div class="fields">
    <label>Fiche de séance<select onchange="SLSBPro.selectLesson(this.value)">${lessons().map(l=>`<option value="${h(l.id)}" ${l.id===s.id?'selected':''}>${h(l.label||l.title)}${l.date?' ('+h(day(l.date))+')':''}</option>`).join('')}</select></label>
    <div><p class="muted">${h(s.context)}</p></div>
    ${['A','B'].map(who=>`<label>Élève ${who} : code ou prénom (facultatif)<input maxlength="32" value="${h(d.pupils[who])}" oninput="SLSBPro.setPerson('${who}',this.value)" placeholder="Ex. ${who==='A'?'M12':'M13'}"></label>`).join('')}
    </div></section>${warmup(s,d)}
    <section class="card"><h2>Plan des 90 minutes</h2>
    <ul class="row" style="list-style:none;padding-left:0;margin:0">${plan.map(([duration,activity])=>`<li><strong>${h(duration)}</strong> ${h(activity)}</li>`).join('')}</ul></section>
    ${moves.map(g=>groupCard(g,noCardio)).join('')}
    <section class="card"><h2>Essais et installation <span class="pill">${noCardio?'5 min':'8 min'}</span></h2><p>Choisissez un mobile, vérifiez l’espace et testez chaque geste avant de lancer les minutes. Décidez du point technique que le coach observe.</p>
    <div class="grid">${formats().map(m=>`<button class="choice${d.mobile===m.id?' selected':''}" aria-pressed="${d.mobile===m.id}" onclick="SLSBPro.selectMobile(${js(m.id)})">${h(m.name)}<span>${h(m.method)}</span></button>`).join('')}</div>
    ${mobile()? `<div class="notice">${h(methodCue(mode()))}${mobile().rule?'<br>'+h(mobile().rule):''}</div>`:''}</section>
    ${work.map(g=>groupCard(g,noCardio)).join('')}
    <section class="card"><h2>Bilan et rangement <span class="pill">${noCardio?'7 min':'8 min'}</span></h2><div class="fields">
      ${['A','B'].map(who=>`<div><h3>Élève ${who}</h3><label>Le conseil de mon coach<textarea maxlength="600" oninput="SLSBPro.setNote('coach${who}',this.value)">${h(d.notes['coach'+who]||'')}</textarea></label><label>Ce que je garde ou j’ajuste<textarea maxlength="600" oninput="SLSBPro.setNote('bilan${who}',this.value)">${h(d.notes['bilan'+who]||'')}</textarea></label></div>`).join('')}</div>
      <div class="row spread" style="margin-top:14px"><button class="danger small" onclick="SLSBPro.clearDraft()">Effacer ce brouillon</button><button class="primary" onclick="SLSBPro.setView('review')">Voir mon compte rendu →</button></div></section>`;
  }
  function review(s,d) {
    const k=mode(), groups=s.groups||[];
    const choices=groups.map(g=>`<li><strong>${h(g.label)} :</strong> ${h(exFor(d.selected[g.id])?.name || 'non choisi')}</li>`).join('');
    const training=['A','B'].map(who=>`<section style="break-inside:avoid"><h3>Élève ${who}${d.pupils[who]?' · '+h(d.pupils[who]):''}</h3>
      <table><thead><tr><th>Atelier</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>${groups.filter(g=>mainGroups.has(g.id)).map(g=>{
        const id=d.selected[g.id], rr=id ? rowsFor(g.id,id,who,false):[];
        const unit = k==='hold' || k==='emom' && /(?:^|\s)10\s*s(?:\s|$|[.,])/.test(modeText(exFor(id),'emom')) ? ' s' : ' reps';
        return '<tr><th>'+h(g.label)+'</th>'+[0,1,2,3].map(i=>'<td>'+h((rr[i]?.done?'✓ ':'')+(rr[i]?.value?rr[i].value+unit:rr[i]?.done?'':'—'))+'</td>').join('')+'</tr>';
      }).join('')}</tbody></table>
      <p style="white-space:pre-wrap"><strong>Conseil du coach :</strong> ${h(d.notes['coach'+who]||'—')}</p><p style="white-space:pre-wrap"><strong>À retenir :</strong> ${h(d.notes['bilan'+who]||'—')}</p></section>`).join('');
    return `<section class="card review"><p class="eyebrow">EPS · 2de PRO</p><h1>Compte rendu du binôme</h1><h2>${h(s.label||s.title)}${s.date?' · '+h(day(s.date)):''}</h2><p><strong>Mobile :</strong> ${h(mobile()?.name||'non choisi')}${mobile()?' · '+h(mobile().method):''}</p>
      <ul>${choices}</ul>${training}</section><div class="row noprint"><button class="secondary" onclick="SLSBPro.setView('session')">← Retour à la séance</button>
      <button class="primary" onclick="window.print()">Imprimer / enregistrer en PDF</button></div><p class="help noprint">Sur iPad, utilise le menu de partage de l’aperçu d’impression pour enregistrer dans Fichiers.</p>`;
  }
  function renderPage(p) {
    if (!data()) return '<div class="notice">La séquence de 2de pro n’a pas pu être chargée.</div>';
    return p==='home'?home():p==='mobiles'?mobiles():p==='library'?library():session();
  }
  window.SLSBPro = {render:renderPage,closeDetail,openDetail,selectLesson,selectMobile,pick,setPerson,setNote,record,setView,clearDraft,goSession};
})();
