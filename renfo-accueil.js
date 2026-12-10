/* Ajout ciblé au parcours 2de pro, sans changement du code Terminale. */
(()=>{'use strict';if(window.MUSCU_DATA)window.MUSCU_DATA.revision='0.9.1';const pro=window.SLSBPro;if(!pro)return;const old=pro.render;
 // S5/S6 restent dans leur carnet initial. L’ancienne proposition S7 est masquée, sans effacer les brouillons stockés.
 if(window.SLSBProData?.sessions)window.SLSBProData.sessions=window.SLSBProData.sessions.filter(s=>s.id!=='S7');
 const banner=`<section class="card noprint" style="border:2px solid #287e88;background:#eef8f7;margin-bottom:18px"><p class="eyebrow" style="color:#176568">2DE PRO · NOUVEAU PARCOURS</p><h2>S7 à S10 · Renforcement guidé</h2><p>Choix du mobile, coach, chronos sonores et compte rendu nominatif. Poids du corps, bande et step.</p><a class="primary" style="display:inline-flex;min-height:44px;align-items:center;padding:11px 15px;border-radius:12px;text-decoration:none" href="renfo-s7-s10.html">Ouvrir S7–S10 →</a><p class="help">Les anciennes fiches S5 et S6 restent disponibles dans le carnet ci-dessous. Pour S7 et suivantes, utilise le nouveau parcours.</p></section>`;
 pro.render=function(page){const original=old.call(this,page);return page==='home'||page==='session'?banner+original:original};
})();
