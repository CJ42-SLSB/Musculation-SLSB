/* Parcours 2de pro, données élèves et repères pour le coach. */
(function () {
  'use strict';
  const ref = (name, url) => ({name, url});
  const ace = (n, slug) => ref('ACE : démonstration du mouvement de référence', 'https://www.acefitness.org/resources/everyone/exercise-library/'+n+'/'+slug+'/');
  const nhs = ref('NHS Devon : exercices de stabilité du tronc', 'https://childrenandfamilyhealthdevon.nhs.uk/resources/core-stability-activities/');
  const exercises = {
    fenteTorsion:{
      name:'Fente avec rotation du buste', do:'Pose le pied avant en entier. En fente, ouvre la poitrine vers la jambe avant puis reviens. Tourne sans forcer et garde le bassin stable.',
      avoid:'Forcer la rotation du genou ou perdre l’équilibre.', setup:'2 fois 30 s par côté. Bouge lentement.'
    },
    squatProfond:{
      name:'Squat profond', do:'Descends seulement jusqu’à la profondeur où les talons restent au sol et où tu peux respirer. Remonte lentement.',
      avoid:'Forcer la profondeur ou rebondir en bas.', setup:'2 fois 40 s. Alterne descente, maintien confortable et remontée.'
    },
    bulgare:{
      name:'Fente bulgare', do:'Pied avant bien posé, pied arrière sur un appui bas et stable. Plie et tends la jambe avant. Sans support stable, fais une fente arrière.',
      avoid:'Pousser surtout avec la jambe arrière ou laisser le genou d’appui rentrer.',
      emom:'4 répétitions au total : 2 par côté, remontée vive sans saut.',
      amrap:'35 s : change de côté à chaque répétition au format fente arrière, ou à mi-parcours en fente bulgare. Descends en 3 s.',
      hold:'Fente statique : 15 s par côté. Garde une amplitude que tu contrôles.'
    },
    squat:{
      name:'Squat', do:'Pieds stables, hanches vers l’arrière et le bas. Les genoux suivent les orteils. Remonte en poussant le sol.',
      avoid:'Décoller les talons, rentrer les genoux ou rebondir.',
      emom:'4 squats sautés si tu maîtrises une réception silencieuse ; sinon 4 squats avec remontée vive sans saut.',
      amrap:'35 s de squats, descente en 3 s et remontée contrôlée.',
      hold:'Chaise : 30 s, dos au mur, profondeur confortable.'
    },
    pompes:{
      name:'Pompes', do:'Garde tête, tronc et bassin dans le même axe. Prends un support fixe pour alléger, ou utilise la variante sur les genoux.',
      avoid:'Creuser les lombaires, écarter les coudes à angle droit ou lâcher les mains.',
      emom:'4 pompes avec poussée vive, sans décoller les mains.',
      amrap:'35 s de pompes adaptées, descente en 3 s.',
      hold:'30 s en appui incliné, coudes légèrement fléchis. Ajuste la hauteur du support.'
    },
    militaire:{
      name:'Développé militaire', do:'Depuis les épaules, pousse vers le haut sans hausser les épaules. Sans barre vide ni élastique adapté, fais le geste sans charge en gardant les bras actifs.',
      avoid:'Cambrer, pousser avec les jambes ou descendre brutalement.',
      emom:'4 poussées vives et contrôlées.',amrap:'35 s : redescends les mains en 3 s.',
      hold:'30 s bras levés dans une position confortable, sans laisser les côtes s’ouvrir.'
    },
    bird:{
      name:'Bird dog', art:'bird', source:ace(14,'bird-dog'),
      do:'Mains sous les épaules, genoux sous les hanches. Allonge un bras et la jambe opposée jusqu’à l’alignement du tronc, puis alterne.',
      avoid:'Monter le pied trop haut, cambrer ou tourner le bassin.',
      emom:'4 répétitions alternées au total. Allonge-toi franchement, sans lancer les membres.',
      amrap:'35 s en alternant, retour contrôlé en 3 s.',
      hold:'15 s de chaque côté, sur appuis opposés. Si le bassin tourne, allonge seulement une jambe.'
    },
    superman:{
      name:'Superman', art:'superman', source:ace(9,'supermans'),
      do:'Allonge-toi sur le ventre. Décolle légèrement les bras et les jambes, regard vers le tapis. Redescends sans laisser tomber.',
      avoid:'Chercher à monter haut, relever la tête ou forcer la cambrure.',
      emom:'4 petites montées dynamiques et contrôlées, sans à-coup.',
      amrap:'35 s de petites élévations, retour en 3 s.',
      hold:'2 maintiens de 10 s séparés par 10 s relâché. Bras le long du corps si nécessaire.'
    },
    mountain:{
      name:'Mountain climber', do:'Mains sous les épaules, ramène alternativement un genou vers l’avant. Pousse le sol et garde le bassin à la même hauteur.',
      avoid:'Rebondir, laisser tomber le bassin ou tirer le genou trop loin.',
      emom:'10 s d’alternance vive et stable.',
      amrap:'35 s : avance un genou, puis recule-le en 3 s.',
      hold:'Planche haute : 30 s. Si besoin, élève les mains sur un support fixe.'
    },
    dead:{
      name:'Dead bug', do:'Sur le dos, bras vers le plafond et genoux fléchis. Éloigne un bras et la jambe opposée tant que ton dos reste stable.',
      avoid:'Descendre la jambe trop bas ou décoller les lombaires.',
      emom:'10 s d’alternance tonique sans précipitation.',
      amrap:'35 s, éloigne les membres en 3 s et alterne.',
      hold:'15 s par côté. Réduis le levier en gardant le genou plus plié.'
    },
    genou:{
      name:'Squat + genou rentré en alternance', do:'Prends le squat neutre de départ. Après la remontée, reproduis le petit geste alterné montré en cours, sans forcer la rotation.',
      avoid:'Faire rentrer le genou sous charge pendant la descente, tordre le pied fixé au sol ou chercher une grande amplitude.', setup:'2 fois 40 s, en alternant les côtés. Démonstration de la variante exacte par l’enseignante.'
    },
    gourde:{
      name:'Jambe tendue par-dessus une gourde', art:'bottle',
      source:ref('Elite Performance Institute : franchissement assis à une jambe','https://elite-performance-institute.com/exercise-library/hip-flexor-exercises/seated-hip-flexor-lift-over-exercise/'),
      do:'Assieds-toi jambes tendues. Passe une jambe au-dessus d’une gourde basse et stable, puis ramène-la. Change de jambe.',
      avoid:'Basculer le buste en arrière ou lancer la jambe. Choisis un obstacle plus bas si besoin.',
      setup:'2 fois 30 s par côté. Montrer en classe si la variante recherchée diffère.'
    },
    burpee:{
      name:'Burpee', art:'burpee',
      source:ref('CrossFit : burpee standard, à distinguer de la variante scolaire','https://www.crossfit.com/essentials/the-burpee'),
      do:'Mains au sol, passe en appui tendu, ramène les pieds puis redresse-toi. Commence en reculant et avançant un pied à la fois. Saut et pompe non obligatoires.',
      avoid:'Laisser tomber le bassin ou accélérer si tu perds tes appuis.',
      setup:'20 s d’effort dans ta minute, puis 40 s pour souffler. Pas de course au score.'
    },
    stepjump:{
      name:'Step-up jump', do:'Utilise un step bas, bloqué et stable. Pars avec le pied entier sur le step. Reproduis l’impulsion et la réception montrées en cours. Commence par un step-up sans saut.',
      avoid:'Prendre appui sur le bord, sauter à la descente ou poursuivre si la réception est bruyante ou instable.',
      setup:'20 s d’effort dans ta minute, puis 40 s pour souffler. Si aucun step sûr, choisis le burpee adapté.'
    },
    horloge:{
      name:'Squat horloge', do:'Avec le même pied mobile : fente avant, reviens au centre et fais un squat, puis fente arrière. Reviens au centre ; change de pied.',
      avoid:'Changer de pied entre les deux fentes, précipiter les retours ou laisser le genou d’appui rentrer.',
      emom:'2 cycles complets, un par pied. Un cycle = fente avant, squat, fente arrière.',
      amrap:'35 s : enchaîne les séquences ; freine chaque descente en 3 s.',
      hold:'30 s dans le squat central, à profondeur confortable. Pas de fentes pendant le maintien.'
    },
    glisse:{
      name:'Squat avec glissement latéral',
      source:ref('Étude : modèle de glissement latéral en appui unilatéral','https://pmc.ncbi.nlm.nih.gov/articles/PMC7575153/'),
      do:'Pose le poids sur une jambe. Recule légèrement les hanches et laisse l’autre pied coulisser sur le côté. Reviens au centre, puis alterne. Sans matériel de glisse adapté, pose le pied sur le côté sans le faire glisser.',
      avoid:'Glisser sur une surface instable, partir trop loin ou laisser le genou d’appui rentrer.',
      emom:'4 répétitions alternées. Remonte vivement, sans précipiter le glissement.',
      amrap:'35 s : glisse et descends en 3 s, puis alterne.',
      hold:'15 s de chaque côté en appui latéral bas. Les pieds restent fixes.'
    },
    curl:{
      name:'Curl à l’élastique', art:'curl',
      source:ref('THERABAND : placement du curl avec élastique','https://theraband.com/blogs/news/resistance-band-exercises-for-beginners-start-your-fitness-journey'),
      do:'Bloque le milieu de l’élastique sous les pieds. Plie les coudes sans les avancer et contrôle le retour. Vérifie que l’élastique est intact.',
      avoid:'Se balancer, arracher le départ ou relâcher l’élastique d’un coup.',
      emom:'4 flexions rapides mais contrôlées. Retour freiné.',
      amrap:'35 s, redescends les mains en 3 s.',
      hold:'30 s coudes fléchis vers 90°, résistance légère.'
    },
    pike:{
      name:'Pike push-up', art:'pike',
      source:ref('CrossFit : progression pike push-up','https://www.crossfit.com/essentials/hspu-and-you-master-the-movement'),
      do:'Mains et pieds au sol, monte les hanches. Plie les coudes pour descendre la tête légèrement devant les mains, sans prendre appui dessus.',
      avoid:'Plonger sur la tête, creuser le dos ou forcer une amplitude que tu ne contrôles pas.',
      emom:'4 petites poussées vives, mains au sol. Réduis l’amplitude si besoin.',
      amrap:'35 s : descends en 3 s, remonte sans à-coup.',
      hold:'30 s dans la position haute, mains actives et hanches hautes.'
    },
    crunch:{
      name:'Crunch', art:'crunch', source:ace(52,'crunch'),
      do:'Sur le dos, pieds à plat. Décolle légèrement les omoplates en rapprochant les côtes du bassin, puis redescends.',
      avoid:'Tirer la tête, donner de l’élan ou chercher à t’asseoir.',
      emom:'4 petites montées toniques et retours contrôlés.',
      amrap:'35 s : redescends les épaules en 3 s.',
      hold:'30 s, omoplates légèrement décollées et respiration continue.'
    },
    pedalo:{
      name:'Pédalo', art:'pedalo', source:nhs,
      do:'Sur le dos, hanches et genoux fléchis. Pédale lentement, un genou revient pendant que l’autre jambe s’éloigne. Garde le bassin stable.',
      avoid:'Cambrer, abaisser les jambes trop bas ou ajouter une torsion coude-genou.',
      emom:'10 s d’alternance tonique sans bouger le bassin.',
      amrap:'35 s, éloigne chaque jambe en 3 s. Garde les pieds plus hauts si besoin.',
      hold:'Fige une position 15 s de chaque côté, sans décoller les lombaires.'
    }
  };
  const G=(id,label,a,b)=>({id,label,options:[a,b]});
  const sessions = [
    {id:'precedente',title:'Apprendre à doser son effort',date:'2026-11-19',context:'Séance du 19 novembre. Reprends les choix de la fiche et applique le format de ton mobile.',
      plan:[['10 min','Échauffement'],['8 min','Mobilité'],['5 min','Découverte de la méthode et répartition des postes'],['4 × 15 min','Jambes, bras, dos, abdos : essais, 4 passages chacun et retour du coach'],['7 min','Bilan et rangement']],
      groups:[G('mobilite','Mobilité','fenteTorsion','squatProfond'),G('jambes','Jambes','bulgare','squat'),G('bras','Bras','pompes','militaire'),G('dos','Dos','bird','superman'),G('abdos','Abdos','mountain','dead')]},
    {id:'3-decembre',title:'Essayer les choix du groupe',date:'2026-12-03',context:'Salle de gym au sol. Pas de charges : tapis, gourde, élastique et step bas selon le poste.',
      plan:[['10 min','Échauffement'],['8 min','Mobilité'],['8 min','Cardio : alternez, 20 s d’effort dans la minute'],['8 min','Démonstrations, choix et installation'],['4 × 12 min','Jambes, bras, dos, abdos : 2 min de préparation, 8 min de passages, 2 min de retour et transition'],['8 min','Bilan et rangement']],
      groups:[G('mobilite','Mobilité','genou','gourde'),G('cardio','Cardio','burpee','stepjump'),G('jambes','Jambes','horloge','glisse'),G('bras','Bras','curl','pike'),G('dos','Dos','superman','bird'),G('abdos','Abdos','crunch','pedalo')]}
  ];
  const mobiles = [
    {id:'emom',name:'Puissance',method:'EMOM',short:'4 répétitions propres au début de la minute',rule:'4 répétitions, sauf consigne spécifique sur la fiche. Remontée vive si le geste s’y prête, retour maîtrisé. Souffle le reste de la minute.'},
    {id:'amrap',name:'Développement musculaire',method:'AMRAP contrôlé',short:'35 s de travail, 25 s de pause',rule:'Marque 3 s dans la phase lente indiquée. Compte uniquement les répétitions propres. Arrête-toi si le placement se dégrade.'},
    {id:'hold',name:'Renforcement / santé',method:'Isométrie',short:'30 s sur la minute',rule:'Garde la posture indiquée sans bloquer la respiration. Pour un exercice d’un seul côté, fais 15 s puis change. Certaines fiches indiquent un maintien fractionné.'}
  ];
  window.SLSBProData={sessions,exercises,mobiles};
})();
