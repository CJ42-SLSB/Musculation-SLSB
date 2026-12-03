(function () {
  'use strict';
  const compact = value => String(value ?? '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const list = value => (Array.isArray(value) ? value : []).map(String)
    .map(x => x.trim()).filter(Boolean);

  function render({sequenceId, sessionNumber, mobile, coupleNames, exerciseNames, hasCardio} = {}) {
    const id = compact(sequenceId);
    const seconde = /2de|2nde|seconde/.test(id);
    const s = String(sessionNumber ?? '').match(/\d+/)?.[0] ?? '';
    const n = Number(s);
    const names = list(exerciseNames);
    const selected = compact([...list(coupleNames), ...names].join(' '));
    const key = compact(mobile).trim();
    const power = key === 'p' || /puissance/.test(key);
    const lower = /genou|cuisse|quadriceps|hanche|ischio|fessier|souleve|squat|fente|step|pont|curl ventral/.test(selected);
    const upper = /bras|coude|dos|pec|epaule|delto|elevation|poulie|tirage|row|pompe|developpe|curl|pike|superman|bird dog/.test(selected);
    const trunk = /tronc|abdo|lomb|gainage|crunch|pedalo|bug|bird|superman/.test(selected);
    const broad = !lower && !upper && !trunk;
    const drills = [];
    if (lower || broad) drills.push('4 squats sans charge et 4 bascules de hanches, lentement');
    if (upper || broad) drills.push('4 cercles d’épaules dans chaque sens, puis 4 poussées douces contre un mur ou en appui sur un banc stable');
    if (trunk) drills.push('4 mouvements bras/jambe opposés à quatre pattes en gardant le bassin stable');
    const lead = seconde
      ? 'Cet échauffement prépare le corps.' + (hasCardio ? ' Le bloc cardio de la séance vient après.' : '')
      : 'Prépare les zones que tu vas solliciter et répète les gestes avant de prendre ta charge de travail.';
    const step1 = seconde
      ? 'Marche active dans un espace dégagé, puis ajoute des pas latéraux et des montées de genoux sans saut. Accélère un peu à chaque minute sans être essoufflé.'
      : 'Commence par une marche active. Ajoute des pas latéraux et des mouvements de bras. Accélère progressivement : tu dois pouvoir parler.';
    const secondDrills = [/horloge|lateral|fente/.test(selected) ? '4 petits pas décalés de chaque côté, genou souple' : '4 flexions de jambes',
      /pike|pompe|burpee|bird dog/.test(selected) ? '4 transferts de poids doux à quatre pattes' : '4 rotations douces d’épaules dans chaque sens',
      '4 mouvements bras/jambe opposés à quatre pattes'];
    const mob = seconde
      ? 'Enchaîne : ' + secondDrills.join(' ; ') + '.'
      : 'Fais un passage, puis recommence si tu as le temps : ' + drills.join(' ; ') + '. Garde des amplitudes confortables.';
    const step3 = seconde
      ? (power
          ? 'Répète à tour de rôle un mouvement du bloc jambes et un du bloc bras. Fais d’abord 3 répétitions lentes, puis 3 montées plus vives si les appuis sont stables. Aucun saut imposé.'
          : 'Répète à tour de rôle un mouvement du bloc jambes et un du bloc bras : 5 répétitions lentes chacun. Pour un maintien, essaie 10 secondes en respirant.')
      : (power
          ? 'Avant le premier exercice de chaque zone, fais 4 répétitions à vide ou légères. Si le geste est stable, fais 3 montées vives avec une résistance légère et une descente contrôlée.'
          : 'Avant le premier exercice de chaque zone, fais 5 répétitions à vide ou légères. Pour un maintien, commence par 10 secondes en respirant. Monte la résistance progressivement sans te fatiguer.');
    const focus = seconde
      ? (n === 1 ? 'Le coach donne un seul repère de placement à son partenaire.' : 'Le coach vérifie les appuis et le placement avant le premier effort du circuit.')
      : (n === 1 || n === 2 ? 'Binôme : vérifiez le réglage et choisissez un premier repère de placement.'
          : (n === 8 ? 'Refais ton geste avec tes réglages habituels. Ce n’est pas le moment de tester une nouvelle charge.' : 'Coach : valide les appuis et l’amplitude avant la première série.'));
    if (seconde && n === 1) {
      return '<section class="card warmup" aria-label="Échauffement de la séance">'
        + '<div class="row spread"><h2>Échauffement · séance précédente</h2><strong>10 min</strong></div>'
        + '<ol><li><strong>2 min · mise en route.</strong> Course légère sur place, ou marche dynamique sans impact.</li>'
        + '<li><strong>2 tours.</strong> 10 squats, 8 rotations des bras, 6 pompes adaptées et 20 s de gainage. Mobilise aussi les chevilles avant les fentes.</li></ol>'
        + '<p class="help">Garde une intensité progressive. Le bloc mobilité vient ensuite.</p></section>';
    }
    return '<section class="card warmup" aria-label="Échauffement de la séance">'
      + '<div class="row spread"><h2>Échauffement' + (s ? ' · séance ' + esc(s) : '') + '</h2><strong>10 min</strong></div>'
      + '<p class="muted">' + esc(lead) + '</p>'
      + '<ol><li><strong>3 min · mise en route.</strong> ' + esc(step1) + '</li>'
      + '<li><strong>3 min · mobilisation.</strong> ' + esc(mob) + '</li>'
      + '<li><strong>4 min · répétition des gestes.</strong> ' + esc(step3) + '</li></ol>'
      + '<p class="help">' + esc(focus) + '</p></section>';
  }

  window.SLSBWarmup = Object.freeze({render});
}());

