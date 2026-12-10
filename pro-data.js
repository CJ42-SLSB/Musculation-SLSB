/* Parcours 2de pro, données élèves et repères pour le coach. */
(function () {
  'use strict';
  const ref = (name, url) => ({name, url});
  const ace = (n, slug) => ref('ACE : démonstration du mouvement de référence', 'https://www.acefitness.org/resources/everyone/exercise-library/'+n+'/'+slug+'/');
  const nhs = ref('NHS Devon : exercices de stabilité du tronc', 'https://childrenandfamilyhealthdevon.nhs.uk/resources/core-stability-activities/');
  const exercises = {
    pontFessier:{name:'Pont fessier au sol',do:'Sur le dos, pieds proches du bassin, genoux pliés. Monte le bassin en poussant sur les talons, puis reviens.',avoid:'Cambrer en haut ou déplacer les pieds.',emom:'10 montées vives et contrôlées.',amrap:'Descends en 3 s, sans reposer complètement si tu gardes le contrôle.',hold:'Tiens en haut, bassin stable, respire.'},
    pontIschios:{name:'Pont ischios à leviers longs',do:'Sur le dos, éloigne les pieds du bassin, genoux peu fléchis. Monte le bassin sans cambrer. Commence à deux pieds.',avoid:'Replier fortement les genoux, cambrer ou laisser tourner le bassin.',emom:'10 montées toniques sans à-coup.',amrap:'Redescends en 3 s, arrête si le bassin bouge.',hold:'Tiens le bassin levé, pieds éloignés, sans retenir la respiration.'},
    wVentral:{name:'Relevé des bras en W, allongé sur le ventre',do:'Sur le ventre, front près du tapis, coudes pliés en W. Décolle légèrement les bras en gardant les épaules basses.',avoid:'Cambrer, hausser les épaules ou lancer les bras.',emom:'10 répétitions contrôlées : activation, pas recherche de vitesse.',amrap:'Repose doucement les bras en 3 s.',hold:'Maintiens les bras légèrement levés, sans crispation.'},
    extensionCourte:{name:'Extension ventrale courte du tronc',do:'Sur le ventre, jambes au sol, mains près des épaules. Décolle légèrement le haut du tronc, nuque longue.',avoid:'Lever haut les jambes ou la tête, ou cambrer fortement.',emom:'10 petites montées maîtrisées, sans à-coup.',amrap:'Descends lentement en 3 s.',hold:'Tiens une petite amplitude confortable en respirant.'},

    fenteTorsion:{
      name:'Fente avec rotation du buste', do:'Pose le pied avant en entier. En fente, ouvre la poitrine vers la jambe avant puis reviens. Tourne sans forcer et garde le bassin stable.',
      avoid:'Forcer la rotation du genou ou perdre l’équilibre.', setup:'10 répétitions au total : 5 de chaque côté. Une fente avec rotation, puis retour debout = 1 répétition.'
    },
    squatProfond:{
      name:'Squat profond', art:'squat', source:ace(135,'bodyweight-squat'), do:'Descends seulement jusqu’à la profondeur où les talons restent au sol et où tu peux respirer. Remonte lentement.',
      avoid:'Forcer la profondeur ou rebondir en bas.', setup:'Une descente contrôlée et une remontée = 1 répétition. Choisis une profondeur où tes talons restent au sol.'
    },
    bulgare:{
      splitHold:true,
      name:'Fente bulgare', do:'Pied avant bien posé, pied arrière sur un appui bas et stable. Plie et tends la jambe avant. Sans support stable, fais une fente arrière.',
      avoid:'Pousser surtout avec la jambe arrière ou laisser le genou d’appui rentrer.',
      emom:'5 répétitions par côté. Remonte vivement, sans saut.',
      amrap:'Descends en 3 s. En fente bulgare, change de côté à mi-temps ; en fente arrière, alterne à chaque répétition.',
      hold:'Tiens en fente statique à une profondeur que tu contrôles.'
    },
    squat:{
      name:'Squat', source:ace(135,'bodyweight-squat'), do:'Pieds stables, hanches vers l’arrière et le bas. Les genoux suivent les orteils. Remonte en poussant le sol.',
      avoid:'Décoller les talons, rentrer les genoux ou rebondir.',
      emom:'Remonte vivement, sans saut si la réception n’est pas maîtrisée.',
      amrap:'Descends en 3 s et remonte sans à-coup.',
      hold:'Tiens la chaise, dos au mur, à une profondeur confortable.'
    },
    pompes:{
      name:'Pompes', source:ace(41,'push-up'), do:'Garde tête, tronc et bassin dans le même axe. Prends un support fixe pour alléger, ou utilise la variante sur les genoux.',
      avoid:'Creuser les lombaires, écarter les coudes à angle droit ou lâcher les mains.',
      emom:'Pousse vite, mains au sol. Allège avec un support fixe ou les genoux pour tenir les 10.',
      amrap:'Descends en 3 s. Choisis la variante qui te permet de garder le corps aligné.',
      hold:'Tiens en appui incliné, coudes légèrement fléchis. Ajuste la hauteur du support.'
    },
    militaire:{
      name:'Développé militaire', do:'Depuis les épaules, pousse vers le haut sans hausser les épaules. Sans barre vide ni élastique adapté, fais le geste sans charge en gardant les bras actifs.',
      avoid:'Cambrer, pousser avec les jambes ou descendre brutalement.',
      emom:'Pousse vivement sans prendre d’élan avec les jambes.',amrap:'Redescends les mains en 3 s.',
      hold:'Garde les bras levés dans une position confortable, sans ouvrir les côtes.'
    },
    bird:{
      splitHold:true,
      name:'Bird dog', art:'bird', source:ace(14,'bird-dog'),
      do:'Mains sous les épaules, genoux sous les hanches. Allonge un bras et la jambe opposée jusqu’à l’alignement du tronc, puis alterne.',
      avoid:'Monter le pied trop haut, cambrer ou tourner le bassin.',
      emom:'5 répétitions par côté. Alterne, sans lancer les membres.',
      amrap:'Alterne les côtés et ramène bras et jambe en 3 s.',
      hold:'Garde le bassin face au sol. Si le bassin tourne, allonge seulement la jambe.'
    },
    superman:{
      name:'Superman', art:'superman', source:ace(9,'supermans'),
      do:'Allonge-toi sur le ventre. Décolle légèrement les bras et les jambes, regard vers le tapis. Redescends sans laisser tomber.',
      avoid:'Chercher à monter haut, relever la tête ou forcer la cambrure.',
      emom:'Fais de petites montées vives et contrôlées, sans à-coup.',
      amrap:'Fais de petites élévations et redescends en 3 s.',
      hold:'Garde une élévation très basse. Pour alléger, rapproche les bras du corps ou garde les jambes posées.'
    },
    mountain:{
      name:'Mountain climber', source:ace(258,'mountain-climbers'), do:'Mains sous les épaules, ramène alternativement un genou vers l’avant. Pousse le sol et garde le bassin à la même hauteur.',
      avoid:'Rebondir, laisser tomber le bassin ou tirer le genou trop loin.',
      emom:'5 montées de genou par côté. Alterne vivement, bassin stable.',
      amrap:'Avance un genou, puis recule-le en 3 s. Alterne.',
      hold:'Tiens en planche haute. Si besoin, élève les mains sur un support fixe.'
    },
    dead:{
      splitHold:true,
      name:'Dead bug', source:ref('Sheffield Children’s NHS : stabilité du tronc','https://library.sheffieldchildrens.nhs.uk/core-and-hip-stability-exercises/'), do:'Sur le dos, bras vers le plafond et genoux fléchis. Éloigne un bras et la jambe opposée tant que ton dos reste stable.',
      avoid:'Descendre la jambe trop bas ou décoller les lombaires.',
      emom:'5 répétitions par côté. Alterne bras et jambe opposés sans précipiter le mouvement.',
      amrap:'Éloigne le bras et la jambe en 3 s, puis alterne.',
      hold:'Réduis le levier en gardant le genou plus plié si le dos se creuse.'
    },
    genou:{
      name:'Squat + genou rentré en alternance', do:'Prends le squat neutre de départ. Après la remontée, reproduis le petit geste alterné montré en cours, sans forcer la rotation.',
      avoid:'Faire rentrer le genou sous charge pendant la descente, tordre le pied fixé au sol ou chercher une grande amplitude.', setup:'10 répétitions au total : 5 de chaque côté. Fais le geste montré en cours après chaque remontée.'
    },
    gourde:{
      name:'Jambe tendue par-dessus une gourde', art:'bottle',
      source:ref('Elite Performance Institute : franchissement assis à une jambe','https://elite-performance-institute.com/exercise-library/hip-flexor-exercises/seated-hip-flexor-lift-over-exercise/'),
      do:'Assieds-toi jambes tendues. Passe une jambe au-dessus d’une gourde basse et stable, puis ramène-la. Change de jambe.',
      avoid:'Basculer le buste en arrière ou lancer la jambe. Choisis un obstacle plus bas si besoin.',
      setup:'10 répétitions au total : 5 par jambe. Un aller-retour par-dessus la gourde = 1 répétition.'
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
      emom:'Chaque fente ou squat compte pour 1 répétition. Change de pied après la fente arrière ; arrête-toi à 10 mouvements. Change de pied de départ à la série suivante.',
      amrap:'Freine chaque descente en 3 s. Chaque fente ou squat compte pour 1 répétition.',
      hold:'Tiens le squat central, à profondeur confortable. Pas de fentes pendant le maintien.'
    },
    glisse:{
      splitHold:true,
      name:'Squat avec glissement latéral',
      source:ref('Étude : modèle de glissement latéral en appui unilatéral','https://pmc.ncbi.nlm.nih.gov/articles/PMC7575153/'),
      do:'Pose le poids sur une jambe. Recule légèrement les hanches et laisse l’autre pied coulisser sur le côté. Reviens au centre, puis alterne. Sans matériel de glisse adapté, pose le pied sur le côté sans le faire glisser.',
      avoid:'Glisser sur une surface instable, partir trop loin ou laisser le genou d’appui rentrer.',
      emom:'5 répétitions par côté. Remonte vivement, sans précipiter le glissement.',
      amrap:'Glisse et descends en 3 s, puis alterne.',
      hold:'Tiens en appui latéral bas. Les pieds restent fixes pendant le maintien.'
    },
    curl:{
      name:'Curl à l’élastique', art:'curl',
      source:ref('THERABAND : placement du curl avec élastique','https://theraband.com/blogs/news/resistance-band-exercises-for-beginners-start-your-fitness-journey'),
      do:'Bloque le milieu de l’élastique sous les pieds. Plie les coudes sans les avancer et contrôle le retour. Vérifie que l’élastique est intact.',
      avoid:'Se balancer, arracher le départ ou relâcher l’élastique d’un coup.',
      emom:'Fléchis les coudes vivement sans te balancer. Freine le retour.',
      amrap:'Redescends les mains en 3 s.',
      hold:'Garde les coudes fléchis vers 90°, avec une résistance légère.'
    },
    pike:{
      name:'Pike push-up', art:'pike',
      source:ref('CrossFit : progression pike push-up','https://www.crossfit.com/essentials/hspu-and-you-master-the-movement'),
      do:'Mains et pieds au sol, monte les hanches. Plie les coudes pour descendre la tête légèrement devant les mains, sans prendre appui dessus.',
      avoid:'Plonger sur la tête, creuser le dos ou forcer une amplitude que tu ne contrôles pas.',
      emom:'Fais de petites poussées vives, mains au sol. Réduis l’amplitude si besoin.',
      amrap:'Descends en 3 s, remonte sans à-coup.',
      hold:'Tiens en position haute, mains actives et hanches hautes.'
    },
    crunch:{
      name:'Crunch', art:'crunch', source:ace(52,'crunch'),
      do:'Sur le dos, pieds à plat. Décolle légèrement les omoplates en rapprochant les côtes du bassin, puis redescends.',
      avoid:'Tirer la tête, donner de l’élan ou chercher à t’asseoir.',
      emom:'Fais de petites montées toniques et des retours contrôlés.',
      amrap:'Redescends les épaules en 3 s.',
      hold:'Garde les omoplates légèrement décollées et respire en continu.'
    },
    pedalo:{
      splitHold:true,
      name:'Pédalo', art:'pedalo', source:nhs,
      do:'Sur le dos, hanches et genoux fléchis. Pédale lentement, un genou revient pendant que l’autre jambe s’éloigne. Garde le bassin stable.',
      avoid:'Cambrer, abaisser les jambes trop bas ou ajouter une torsion coude-genou.',
      emom:'5 extensions par jambe. Alterne sans bouger le bassin.',
      amrap:'Éloigne chaque jambe en 3 s. Garde les pieds plus hauts si besoin.',
      hold:'Fige la position. Garde le dos stable, genoux un peu plus pliés si nécessaire.'
    }
  };
  const G=(id,label,a,b)=>({id,label,options:[a,b]});
  const sessions = [
    {id:'precedente',label:'S5',context:'',
      plan:[['10 min','Échauffement'],['8 min','Mobilité'],['5 min','Essais et installation'],['4 × 15 min','Renforcement'],['7 min','Bilan et rangement']],
      groups:[G('mobilite','Mobilité','fenteTorsion','squatProfond'),G('jambes','Jambes','bulgare','squat'),G('bras','Bras','pompes','militaire'),G('dos','Dos','bird','superman'),G('abdos','Abdos','mountain','dead')]},
    {id:'3-decembre',label:'S6',context:'Salle de gym au sol. Pas de charges : tapis, gourde, élastique et step bas selon le poste.',
      plan:[['10 min','Échauffement'],['8 min','Mobilité'],['8 min','Cardio'],['8 min','Essais et installation'],['4 × 12 min','Renforcement'],['8 min','Bilan et rangement']],
      groups:[G('mobilite','Mobilité','genou','gourde'),G('cardio','Cardio','burpee','stepjump'),G('jambes','Jambes','horloge','glisse'),G('bras','Bras','curl','pike'),G('dos','Dos','superman','bird'),G('abdos','Abdos','crunch','pedalo')]},
    {id:'S7',label:'S7',context:'Nouvelle proposition : renforcement sans charge. Sélectionne la fiche indiquée par ton enseignante.',plan:[['10 min','Échauffement'],['8 min','Mobilité'],['5 min','Essais et installation'],['4 × 15 min','Renforcement'],['7 min','Bilan et rangement']],groups:[G('mobilite','Mobilité','genou','gourde'),G('jambes','Jambes','pontFessier','pontIschios'),G('bras','Pecs / épaules','pompes','pike'),G('dos','Dos','wVentral','extensionCourte'),G('abdos','Abdos','crunch','dead')]}
  ];
  const mobiles = [
    {id:'emom',name:'Puissance',method:'EMOM',short:'10 répétitions',rule:'Fais 10 répétitions propres au début de ta minute, puis récupère jusqu’au relais. Bouge vite quand tu maîtrises le geste.'},
    {id:'amrap',name:'Développement musculaire',method:'AMRAP',short:'30 s maximum',rule:'Compte tes répétitions propres. Si le placement se dégrade trop, arrête la série avant les 30 s. Le relais reste à la minute suivante.'},
    {id:'hold',name:'Renforcement / santé',method:'ISO',short:'40 s de maintien',rule:'Tiens 40 s en respirant. Pour les gestes indiqués, change de côté à 20 s. Récupère jusqu’au relais.'}
  ];
  window.SLSBProData={sessions,exercises,mobiles};
})();
