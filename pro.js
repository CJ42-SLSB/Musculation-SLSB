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
    return all.find(s => s.id === st.session) || all.find(s=>s.label==='S6') || all.at(-1);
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
  function personName(who) { return draft().pupils[who]?.trim() || 'Élève '+who; }
  function selectLesson(id) {
    if (!lessons().some(x => x.id === id)) return;
    if(id!==current()?.id) resetClock();
    read().session = id; privatePage = 'session'; save(); render();
  }
  function selectMobile(id) {
    if (!formats().some(x => x.id === id)) return;
    if(id!==draft().mobile && timer?.group!=='cardio') resetClock();
    draft().mobile = id; save(); render();
  }
  function pick(group,id) {
    const g = current()?.groups?.find(g => g.id === group);
    if (!g?.options?.includes(id)) return;
    if(timerMatches(group) && draft().selected[group]!==id) resetClock();
    draft().selected[group] = id; save(); render();
    document.getElementById('pro-pick-'+group+'-'+id)?.focus({preventScroll:true});
  }
  function setPerson(who,value) {
    if (who !== 'A' && who !== 'B') return;
    draft().pupils[who] = String(value).slice(0,32); save();
    const name=personName(who);
    document.querySelectorAll('[data-pro-name="'+who+'"]').forEach(el=>{el.textContent=name;});
    document.querySelectorAll('[data-pro-person="'+who+'"]').forEach(el=>{el.setAttribute('aria-label',name+', '+el.dataset.proField);});
    document.querySelectorAll('[data-pro-clock-starter]').forEach(el=>{if(who==='A')el.textContent=name;});
    tick();
  }
  function setNote(key,value) {
    if (!['coachA','coachB','bilanA','bilanB'].includes(key)) return;
    draft().notes[key] = String(value).slice(0,600); save();
  }
  function rowsFor(group,ex,who,create = true) {
    const d = draft();
    // Les anciens EMOM chronométrés et le squat horloge compté en cycles
    // ne sont pas convertibles en répétitions; on conserve les traces source.
    const redefined = d.mobile==='emom' && ['mountain','dead','pedalo','horloge'].includes(ex);
    const key = [group==='mobilite'?'':redefined?'emom-reps':d.mobile,group,ex,who].join('|');
    return create ? (d.records[key] ??= [{},{},{},{}]) : d.records[key] ?? [];
  }
  function record(group,ex,who,i,k,value) {
    if (!(mainGroups.has(group)||group==='mobilite') || !['A','B'].includes(who) || ![0,1,2,3].includes(i)
        || !['done','value'].includes(k) || draft().selected[group] !== ex || (group!=='mobilite'&&!mobile())) return;
    rowsFor(group,ex,who)[i][k] = k === 'done' ? Boolean(value) : String(value).replace(/[^0-9]/g,'').slice(0,3);
    save();
  }
  function setView(page) {
    if (!['session','review'].includes(page)) return;
    if(page==='review') suspend();
    privatePage = page; render(); window.scrollTo?.(0,0);
  }
  function clearDraft() {
    if (!window.confirm('Effacer les choix et les traces du binôme pour cette fiche seulement ?')) return;
    resetClock();
    delete read().drafts[current().id]; privatePage = 'session'; save(); render();
  }
  function goSession() { privatePage = 'session'; go('session'); }
  // Une minute par passage, huit passages alternés. Une horloge monotone
  // maintient le décompte si l’onglet perd brièvement le premier plan.
  const durations = {emom:60,amrap:30,hold:40,cardio:20};
  let timer = null, ticker = null, lastAnnouncement = '';
  const timeMs = () => performance.now();
  function config(group) {
    const k=group==='cardio'?'cardio':mode();
    const ex=exFor(draft().selected[group]);
    return k && ex && durations[k] ? {group,k,work:durations[k],split:k==='hold'&&Boolean(ex.splitHold)} : null;
  }
  function timerMatches(group) { return timer?.group===group; }
  function stopTicker() { if (ticker!==null) {clearInterval(ticker);ticker=null;} }
  function elapsed(t) { return Math.min(480000,t.offset+(t.started===null?0:timeMs()-t.started)); }
  function timerState(t) {
    const ms=elapsed(t), round=Math.min(7,Math.floor(ms/60000)), passed=(ms%60000)/1000;
    const complete=ms>=480000, rest=!complete && (t.early===round || passed>=t.work);
    const intervalEnd=rest||t.k==='emom'?60:t.work;
    return {complete,round,rest,paused:t.started===null&&!complete,seconds:complete?0:Math.ceil(intervalEnd-passed),
      who:round%2?'B':'A',series:1+Math.floor(round/2),phase:complete?'Atelier terminé':rest?'Récupération':t.k==='emom'?'10 répétitions':t.split?(passed<20?'Maintien · côté 1':'Change de côté · côté 2'):t.k==='hold'?'Maintien':t.k==='cardio'?'Effort cardio':'Répétitions propres'};
  }
  function tick() {
    if (!timer) return;
    const q=timerState(timer), prefix='pro-timer-'+timer.group;
    if (q.complete) {timer.offset=480000;timer.started=null;stopTicker();}
    const set=(suffix,text) => {const e=document.getElementById(prefix+suffix);if(e&&e.textContent!==text)e.textContent=text;};
    const display=document.getElementById(prefix);
    if(!display) return;
    display.dataset.state=q.complete?'done':q.paused?'paused':q.rest?'rest':'work';
    set('-time','00:'+String(q.seconds).padStart(2,'0'));
    if(q.seconds===60) set('-time','01:00');
    set('-phase',(q.paused?'En pause · ':'')+q.phase);
    const next=q.who==='A'?'B':'A';
    const meta=q.complete?'Les 4 séries de chacun sont terminées.':q.rest
      ? (q.round===7?'Dernière récupération · fin de l’atelier':'Relais ensuite : '+personName(next))
      : personName(q.who)+' · série '+q.series+'/4 · '+personName(next)+' observe';
    set('-meta',meta);
    const message=q.paused?'Pause. '+q.phase:q.phase+'. '+meta;
    if(message!==lastAnnouncement){set('-live',message);lastAnnouncement=message;}
    const main=document.getElementById(prefix+'-run'), early=document.getElementById(prefix+'-early');
    if(main) main.textContent=q.complete?'Relancer':q.paused?'Reprendre':'Pause';
    if(early) early.disabled=q.complete||q.paused||q.rest;
  }
  function timerAction(group, action) {
    const c=config(group); if(!c) return;
    if(action==='reset'){
      if(timerMatches(group)){stopTicker();timer=null;lastAnnouncement='';render();}
      return;
    }
    if(action==='early'){
      if(timerMatches(group)){const q=timerState(timer);if(!q.complete&&!q.paused&&!q.rest){timer.early=q.round;tick();}}
      return;
    }
    if(!timerMatches(group) || timerState(timer).complete){
      if(timer&&timer.started!==null&&!timerState(timer).complete
        && !window.confirm('Un chrono tourne déjà. Le remplacer par celui de cet atelier ?')) return;
      stopTicker();timer={...c,offset:0,started:timeMs(),early:-1};lastAnnouncement='';
      render();document.getElementById('pro-timer-'+group+'-run')?.focus({preventScroll:true});
    } else if(timer.started!==null){
      timer.offset=elapsed(timer);timer.started=null;stopTicker();tick();return;
    } else timer.started=timeMs();
    stopTicker();ticker=setInterval(tick,100);tick();
  }
  function suspend() {
    if(timer&&timer.started!==null){timer.offset=elapsed(timer);timer.started=null;stopTicker();tick();}
  }
  function resetClock() {stopTicker();timer=null;lastAnnouncement='';}
  function timerPanel(group) {
    const c=config(group); if (!c) return '';
    const p='pro-timer-'+group, args=js(group), isCurrent=timerMatches(group);
    const duration=c.k==='emom'?'01:00':'00:'+c.work;
    const start=c.k==='emom'?'Minute EMOM':c.k==='amrap'?'AMRAP · 30 s':c.k==='hold'?(c.split?'ISO · 40 s · 20 s par côté':'ISO · 40 s'):'Cardio · 20 s';
    return `<div class="pro-clock" id="${p}" data-state="ready" role="group" aria-label="Chrono de l’atelier">
      <div class="pro-clock-read"><span class="pro-clock-time" id="${p}-time" role="timer" aria-label="Temps restant">${duration}</span>
      <div><strong id="${p}-phase">${h(start)}</strong><div id="${p}-meta"><span data-pro-clock-starter>${h(personName('A'))}</span> commence · 4 séries chacun</div></div></div>
      <div class="pro-clock-actions"><button type="button" class="primary" id="${p}-run" onclick="SLSBPro.timerAction(${args},'run')">Démarrer</button>
      ${isCurrent?`<button type="button" class="secondary" id="${p}-early" onclick="SLSBPro.timerAction(${args},'early')">${c.k==='emom'?'Série terminée':'Arrêter la série'}</button>
      <button type="button" class="outline" onclick="SLSBPro.timerAction(${args},'reset')">Remettre à zéro</button>`:''}</div>
      <span class="pro-sr" id="${p}-live" aria-live="polite"></span></div>`;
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
      <div class="notice">Aucun compte. Le brouillon reste dans cet onglet. Avant de le fermer, conserve la fiche avec le bouton « Créer le PDF ».</div>`;
  }
  function mobiles() {
    return `<p class="eyebrow">Choisir son effet</p><h1>Les mobiles de 2de pro</h1>
      <div class="grid">${formats().map(m => `<article class="card mobile" style="--c:var(--d)"><span class="tag">${h(m.name)}</span><p class="metric">${h(m.short)}</p><p><strong>${h(m.method)}</strong> · ${h(m.rule)}</p></article>`).join('')}</div>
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
    const custom=window.SLSB_PRO_MEDIA?.[id]; const figure = window.SLSBProVisuels?.[ex.art] ?? window.SLSBProVisuels?.[id];
    const reference = ex.source && /^https:\/\//.test(ex.source.url || '') ? `<p class="external-ref"><a href="${h(ex.source.url)}" target="_blank" rel="noopener noreferrer">${h(ex.source.name)} ↗</a><span> Référence du mouvement · Internet requis.</span></p>` : '';
    returnFocus=trigger || document.activeElement;
    modal.innerHTML = `<div class="dialog-back" onclick="if(event.target===this)SLSBPro.closeDetail()"><section class="dialog pro-detail" data-pro-dialog role="dialog" aria-modal="true" aria-labelledby="pro-detail-name">
      <div class="row spread"><p class="eyebrow">2de PRO · FICHE TECHNIQUE</p><button id="pro-detail-close" class="secondary small" onclick="SLSBPro.closeDetail()">Fermer ✕</button></div>
      <h2 id="pro-detail-name">${h(ex.name)}</h2>
      ${custom ? `<div class="demo-panel"><div class="demo-header"><strong>Repères de placement</strong></div><img class="demo demo-poses" src="${h(custom.file)}" alt="${h(ex.name)}"><p class="demo-note">${h(custom.note)}</p><p class="media-credit">${h(custom.credit||'')}</p></div>` : figure ? `<div class="demo-panel"><div class="demo-header"><strong>Repères de placement</strong></div><div class="pro-figure">${figure.svg}</div><p class="demo-note">${h(figure.caption)}</p></div>` : '<p class="notice">Pas de schéma précis pour cette variante. Demande à l’enseignante de montrer le geste.</p>'}
      <div class="coach"><h3>À faire</h3>${h(ex.do)}</div><div class="coach bad"><h3>À éviter</h3>${h(ex.avoid)}</div>
      ${ex.setup&&['fenteTorsion','squatProfond','genou','gourde'].includes(id)?`<div class="notice"><strong>4 séries de 10 :</strong> ${h(ex.setup)}</div>`:''}
      ${modeText(ex) ? `<div class="notice"><strong>${h(mobile()?.method)} :</strong> ${h(modeText(ex))}</div>` : ''}${reference}</section></div>`;
    document.getElementById('pro-detail-close')?.focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('[data-pro-dialog]')) closeDetail(); });
  function nameTag(who) { return `<span data-pro-name="${who}">${h(personName(who))}</span>`; }
  function table(group,id,who) {
    const k=mode(), mobility=group==='mobilite', r=rowsFor(group,id,who,false);
    const unit=k==='hold'?'Secondes tenues':k==='amrap'?'Répétitions propres':'Répétitions';
    return `<div class="pro-log"><h3>${nameTag(who)}</h3>
      <table class="pro-table"><thead><tr><th scope="col">Série</th>${mobility?'':`<th scope="col">${unit}</th>`}<th scope="col">Fait</th></tr></thead><tbody>${[0,1,2,3].map(i=>{
        const q=r[i] || {}, args=[group,id,who].map(js).join(',');
        return `<tr><th scope="row">${i+1}</th>${mobility?'':`<td><input data-pro-person="${who}" data-pro-field="${unit}, série ${i+1}" aria-label="${h(personName(who))}, ${unit}, série ${i+1}" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${h(q.value ?? '')}" oninput="SLSBPro.record(${args},${i},'value',this.value)"></td>`}
          <td><label class="pro-check"><input data-pro-person="${who}" data-pro-field="Série ${i+1} réalisée" aria-label="${h(personName(who))}, série ${i+1} réalisée" type="checkbox" ${q.done?'checked':''} onchange="SLSBPro.record(${args},${i},'done',this.checked)"></label></td></tr>`;
      }).join('')}</tbody></table></div>`;
  }
  function groupCard(g,noCardio) {
    const d=draft(), id=d.selected[g.id], ex=exFor(id), k=mode(), work=mainGroups.has(g.id);
    const isMob=g.id==='mobilite', isCardio=g.id==='cardio';
    const time = work?(noCardio?'15 min':'12 min'):'8 min';
    const line = isMob?'4 séries de 10 répétitions chacun. Alternez : l’un réalise, l’autre observe.'
      : isCardio?'20 s d’effort, 40 s de récupération. Alternez à chaque minute, 4 séries chacun.'
      : `${noCardio?'3':'2'} min d’essai, puis 8 min d’alternance au chrono. Gardez ${noCardio?'4':'2'} min pour le retour du coach et la transition.`;
    const target = isMob?'4 × 10 reps':isCardio?'20 s / minute':mobile()?.short;
    const cue = ex && (work ? modeText(ex,k) : isMob ? ex.setup : ex.do);
    return `<section class="card pro-block" aria-labelledby="pro-title-${h(g.id)}">
      <header class="pro-section-head"><h2 id="pro-title-${h(g.id)}">${h(g.label)}</h2><div>${target?`<span class="pill pro-target">${h(target)}</span>`:''}<span class="pill">${time}</span></div></header>
      <p class="pro-description">${h(line)}</p>
      <div class="pro-options">${(g.options||[]).map((eid,ix)=>{
        const e=exFor(eid); if (!e) return '';
        return `<div class="pro-option${id===eid?' is-selected':''}"><button id="pro-pick-${h(g.id)}-${h(eid)}" class="pro-choice" aria-pressed="${id===eid}" onclick="SLSBPro.pick(${js(g.id)},${js(eid)})"><span class="pro-choice-letter" aria-hidden="true">${id===eid?'✓':ix?'B':'A'}</span>${h(e.name)}</button>${detailBtn(eid,e,true)}</div>`;
      }).join('')}</div>
      ${ex && (!work||k)?`
        <div class="pro-cue"><strong>Consigne</strong><p>${h(cue||ex.do)}</p><p><strong>Coach :</strong> ${h(ex.avoid)}</p></div>
        ${work||isCardio?timerPanel(g.id):''}
        ${work||isMob?`<div class="pro-logs">${table(g.id,id,'A')}${table(g.id,id,'B')}</div>`:''}`
        : (work && id ? '<p class="notice">Choisissez le mobile du binôme pour ouvrir le chrono et les tableaux.</p>' : '')}</section>`;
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
    const label = s.label;
    const plan = s.plan || [];
    return `<div class="pro-session">
    <section class="pro-hero"><div><p class="eyebrow">Carnet du binôme · 2de pro</p><h1>${h(label)}</h1>
      <p>Un mobile par binôme. Un exercice parmi deux à chaque bloc.</p></div>
      <label>Séance<select aria-label="Séance" onchange="SLSBPro.selectLesson(this.value)">${lessons().map(l=>`<option value="${h(l.id)}" ${l.id===s.id?'selected':''}>${h(l.label)}</option>`).join('')}</select></label></section>
    <section class="card pro-setup"><h2>Le binôme</h2><div class="fields">
    ${['A','B'].map(who=>`<label>Prénom ou code · élève ${who}<input maxlength="32" autocomplete="off" value="${h(d.pupils[who])}" oninput="SLSBPro.setPerson('${who}',this.value)" placeholder="Facultatif"></label>`).join('')}
    </div></section>
    <details class="card pro-plan"><summary>Plan des 90 minutes</summary><ul>${plan.map(([duration,activity])=>`<li><strong>${h(duration)}</strong> ${h(activity)}</li>`).join('')}</ul></details>
    ${warmup(s,d)}
    ${moves.map(g=>groupCard(g,noCardio)).join('')}
    <section class="card pro-setup"><header class="pro-section-head"><h2>Choisissez votre mobile</h2><span class="pill">${noCardio?'5 min':'8 min'}</span></header>
      <p class="pro-description">Essayez les gestes et choisissez ce que le coach va observer. Le chrono affiche le relais à chaque minute.</p>
      <div class="pro-mobiles">${formats().map(m=>`<button class="pro-mobile${d.mobile===m.id?' is-selected':''}" aria-pressed="${d.mobile===m.id}" onclick="SLSBPro.selectMobile(${js(m.id)})"><small>${h(m.method)} · ${h(m.short)}</small><strong>${h(m.name)}</strong></button>`).join('')}</div>
      ${mobile()? `<div class="pro-cue"><p>${h(mobile().rule)}</p></div>`:''}</section>
    ${work.map(g=>groupCard(g,noCardio)).join('')}
    <section class="card"><h2>Bilan et rangement <span class="pill">${noCardio?'7 min':'8 min'}</span></h2><div class="fields">
      ${['A','B'].map(who=>`<div><h3>${nameTag(who)}</h3><label>Le conseil de mon coach<textarea maxlength="600" oninput="SLSBPro.setNote('coach${who}',this.value)">${h(d.notes['coach'+who]||'')}</textarea></label><label>Ce que je garde ou j’ajuste<textarea maxlength="600" oninput="SLSBPro.setNote('bilan${who}',this.value)">${h(d.notes['bilan'+who]||'')}</textarea></label></div>`).join('')}</div>
      <div class="row spread" style="margin-top:14px"><button class="danger small" onclick="SLSBPro.clearDraft()">Effacer ce brouillon</button><button class="primary" onclick="SLSBPro.setView('review')">Voir mon compte rendu →</button></div></section></div>`;
  }
  function reportData(s,d) {
    const k=mode();
    return {lesson:s.label,mobile:mobile()?mobile().name+' · '+mobile().method:'Non choisi',
      pupils:['A','B'].map(who=>({name:personName(who),coach:d.notes['coach'+who]||'',bilan:d.notes['bilan'+who]||'',
        entries:s.groups.map(g=>{
          const id=d.selected[g.id], track=mainGroups.has(g.id)||g.id==='mobilite';
          const rows=id&&track?rowsFor(g.id,id,who,false):[];
          return {group:g.label,exercise:exFor(id)?.name||'Non choisi',rows:[0,1,2,3].map(i=>{
            const q=rows[i];if(!q?.done&&!q?.value)return '—';
            return (q.done?q.value?'✓ ':'Fait':'')+(q.value?q.value+(k==='hold'?' s':' reps'):'');
          })};
        })
      }))};
  }
  function pdfFilename(lesson,d) {
    const safePart = value => String(value??'').normalize('NFC').trim()
      .replace(/[^\p{L}\p{M}\p{N}-]+/gu,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
    const ids=['A','B'].map(who=>safePart(d.pupils[who])).filter(Boolean);
    return ['Compte-rendu','2PRO',safePart(lesson.label),...ids].join('-')+'.pdf';
  }
  let pdfUrl='';
  async function sharePDF() {
    const status=document.getElementById('pro-pdf-status'), links=document.getElementById('pro-pdf-links');
    const open=document.getElementById('pro-pdf-open'), download=document.getElementById('pro-pdf-download');
    const lesson=current();
    if(!status||!links||!open||!download||!lesson)return;
    if(!['A','B'].every(who=>String(draft().pupils[who]||'').trim())){status.textContent='Renseigne les deux prénoms (ou codes élèves) avant de créer le PDF.';links.hidden=true;return;}
    let file, share;
    try {
      const blob=window.SLSBProPDF.build(reportData(lesson,draft()));
      const filename=pdfFilename(lesson,draft());
      if(pdfUrl)URL.revokeObjectURL(pdfUrl);
      pdfUrl=URL.createObjectURL(blob);
      open.href=download.href=pdfUrl;
      download.download=filename;
      links.hidden=false;
      status.textContent='PDF prêt : '+filename;
      try {
        if(typeof File==='function' && typeof navigator.share==='function' && typeof navigator.canShare==='function') {
          file=new File([blob],filename,{type:'application/pdf'});
          if(navigator.canShare({files:[file]}))share=navigator.share({files:[file]});
        }
      } catch(_) { /* Les liens restent disponibles. */ }
    } catch (e) {
      status.textContent='Le PDF n’a pas pu être créé. Tes saisies sont toujours là.';
      return;
    }
    if(!share)return;
    try {await share;}
    catch(e){if(e?.name!=='AbortError')status.textContent='Le partage direct est indisponible. Ouvre ou télécharge le PDF.';}
  }
  function review(s,d) {
    const k=mode(), groups=s.groups||[];
    const choices=groups.map(g=>`<li><strong>${h(g.label)} :</strong> ${h(exFor(d.selected[g.id])?.name || 'non choisi')}</li>`).join('');
    const training=['A','B'].map(who=>`<section style="break-inside:avoid"><h3>${nameTag(who)}</h3>
      <table><thead><tr><th>Atelier</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>${groups.filter(g=>mainGroups.has(g.id)||g.id==='mobilite').map(g=>{
        const id=d.selected[g.id], rr=id ? rowsFor(g.id,id,who,false):[];
        const unit = k==='hold' ? ' s' : ' reps';
        return '<tr><th>'+h(g.label)+'</th>'+[0,1,2,3].map(i=>'<td>'+h((rr[i]?.done?'✓ ':'')+(rr[i]?.value?rr[i].value+unit:rr[i]?.done?'':'—'))+'</td>').join('')+'</tr>';
      }).join('')}</tbody></table>
      <p style="white-space:pre-wrap"><strong>Conseil du coach :</strong> ${h(d.notes['coach'+who]||'—')}</p><p style="white-space:pre-wrap"><strong>À retenir :</strong> ${h(d.notes['bilan'+who]||'—')}</p></section>`).join('');
    return `<section class="card review pro-review"><p class="eyebrow">EPS · 2de PRO</p><h1>Compte rendu du binôme</h1><h2>${h(s.label)}</h2><p><strong>Mobile :</strong> ${h(mobile()?.name||'non choisi')}${mobile()?' · '+h(mobile().method):''}</p>
      <ul>${choices}</ul>${training}</section><div class="row noprint"><button class="secondary" onclick="SLSBPro.setView('session')">← Retour à la séance</button>
      <button class="primary" onclick="SLSBPro.sharePDF()">Créer le PDF</button></div>
      <div id="pro-pdf-links" class="row noprint pro-pdf-exports" hidden><a id="pro-pdf-open" target="_blank" rel="noopener">Ouvrir le PDF</a><a id="pro-pdf-download">Télécharger le PDF</a></div>
      <div class="card noprint"><h3>Identification du binôme</h3><div class="fields">${['A','B'].map(who=>`<label>Prénom ou code ${who}<input value="${h(d.pupils[who]||'')}" maxlength="32" oninput="SLSBPro.setPerson('${who}',this.value)"></label>`).join('')}</div></div><p class="help noprint" id="pro-pdf-status" role="status">Sur iPad, choisis « Enregistrer dans Fichiers » dans le menu Partager. Pour imprimer, ouvre le PDF puis choisis « Imprimer ».</p>`;
  }
  function renderPage(p) {
    if (!data()) return '<div class="notice">La séquence de 2de pro n’a pas pu être chargée.</div>';
    return p==='home'?home():p==='mobiles'?mobiles():p==='library'?library():session();
  }
  window.SLSBPro = {render:renderPage,closeDetail,openDetail,selectLesson,selectMobile,pick,setPerson,setNote,record,setView,clearDraft,goSession,timerAction,suspend,sharePDF,afterRender:()=>{lastAnnouncement='';tick();}};
})();
