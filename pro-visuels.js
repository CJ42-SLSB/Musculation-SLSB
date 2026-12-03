(function () {
  'use strict';
  const ink='#192b43', kit='#3d748d', skin='#c17751', far='#8098ad', green='#14786c';
  const line=(p,c,w)=>'<polyline points="'+p+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const near=(p)=>line(p,ink,13)+line(p,kit,9);
  const limb=(p)=>line(p,ink,10)+line(p,skin,6);
  const back=(p)=>line(p,far,8);
  const ground='<path d="M17 120H223" stroke="#abc2c4" stroke-width="1.5"/>';
  const mark=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ffffff" stroke="'+green+'" stroke-width="2"/>';
  const guide=(p)=>'<polyline points="'+p+'" fill="none" stroke="'+green+'" stroke-width="1.3" stroke-dasharray="3 4" stroke-linecap="round"/>';
  const arrow=(x,y,angle)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')"><path d="M-7 0H7M2-4L7 0L2 4" fill="none" stroke="'+green+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>';
  const head=(x,y,angle)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')"><path d="M-8 9Q-14 3-10-6Q-8-12-2-12Q6-13 9-6L12 0L9 2L8 9Q3 13-4 12Z" fill="'+skin+'" stroke="'+ink+'" stroke-width="2"/><path d="M-9 5Q-14-2-10-8Q-4-15 5-11L8-7Q4-8-1-6Q-3-1-6 2Z" fill="'+ink+'"/><circle cx="7" cy="-2" r="1.1" fill="'+ink+'"/></g>';
  const cap=(c)=>'<text x="120" y="145" text-anchor="middle" fill="'+ink+'" font-family="system-ui,sans-serif" font-size="11.5" font-weight="680">'+c+'</text>';
  const wrap=(key,title,desc,frames,caption)=>{
    const height=frames.length===1?162:322;
    const digest=frames.map(([art,label],i)=>'<g transform="translate(0 '+(i*160)+')"><rect x="2" y="2" width="236" height="154" rx="13" fill="#f3f8f8" stroke="#d7e5e5"/><path d="M14 131H226" stroke="#dae8e8"/>'+ground+art+cap(label)+'</g>').join('');
    return {svg:'<svg class="pro-technique-svg" xmlns="http://www.w3.org/2000/svg" width="240" height="'+height+'" viewBox="0 0 240 '+height+'" role="img" aria-label="'+title+'"><title>'+title+'</title><desc>'+desc+'</desc>'+digest+'</svg>',caption};
  };
  const quadruped=()=>{
    return back('83,64 82,91 81,115 69,117')+back('135,66 137,114 167,116')
      +near('76,64 103,65 132,69')+limb('76,64 76,91 76,114 65,117')
      +near('132,69 130,112 150,115')+limb('150,115 167,115')+limb('77,64 67,63')+head(58,63,130);
  };
  const birdLong=()=>{
    return guide('19,63 217,63')+back('133,66 164,65 194,65 204,68')+back('81,66 81,91 79,115 69,117')
      +near('76,63 104,63 132,66')+near('132,66 131,112 150,115')+limb('150,115 165,115')
      +limb('76,63 49,63 27,63 21,63')+limb('77,62 65,62')+head(55,64,129)
      +arrow(27,48,180)+arrow(195,49,0)+mark(71,119)+mark(133,118);
  };
  const superman=(up)=>{
    const q=up?8:0;
    return back('70,'+(112-q)+' 44,'+(114-q)+' 30,'+(115-q))
      +back('139,113 172,'+(113-q)+' 204,'+(115-q))
      +near('77,'+(111-q)+' 101,113 137,113')
      +near('137,113 170,'+(112-q)+' 194,'+(112-q))
      +limb('195,'+(112-q)+' 207,'+(116-q))
      +limb('77,'+(111-q)+' 51,'+(113-q)+' 26,'+(116-q))
      +limb('78,'+(109-q)+' 66,'+(106-q))+head(56,105-q,103)
      +(up?arrow(29,93,-90)+arrow(204,93,-90):'');
  };
  const curl=(up)=>{
    const f=up?'87,63 83,59':'108,96 107,102';
    const y=up?60:102, x=up?83:107;
    return line(up?'138,118 132,93 103,62':'138,118 134,106 129,88','#78a9a0',2)+back('132,47 131,69 '+(up?'103,62':'129,88'))+back('132,76 136,96 136,114 153,116')
      +near('119,45 122,62 122,78')+near('122,78 120,96 118,115')+limb('118,115 100,116')
      +line('106,117 105,111 '+x+','+y,green,3)+limb('121,47 124,70 '+f)
      +limb('120,45 119,39')+head(118,27,180)+mark(106,117)+(up?arrow(75,68,-120):'');
  };
  const pike=(down)=>{
    return back(down?'74,75 86,95 65,113 54,115':'92,78 77,96 65,113 54,115')
      +back(down?'122,43 153,78 182,111 195,116':'132,39 158,76 182,111 195,116')
      +near(down?'70,74 94,58 120,43':'89,78 109,58 130,39')
      +near(down?'120,43 151,77 179,112':'130,39 157,77 179,112')+limb('179,112 193,117')
      +limb(down?'70,74 81,94 56,111 50,116':'89,78 74,97 61,115 50,116')
      +limb(down?'69,75 56,82':'89,79 81,85')+head(down?45:74,down?89:92,107)
      +mark(51,119)+mark(190,119)+(down?guide('22,111 46,111'):'');
  };
  const crunch=(up)=>{
    const sh=up?[80,97]:[77,111];
    return back('136,112 163,82 188,113 202,116')
      +near(sh.join(',')+' '+(up?'106,106':'103,112')+' 135,112')
      +near('135,112 158,83 182,115')+limb('182,115 198,117')
      +limb(sh.join(',')+' '+(up?'94,91 100,103':'92,103 95,111'))
      +limb(sh.join(',')+' '+(up?'68,91':'65,108'))+head(up?57:55,up?89:105,-80)
      +mark(193,118);
  };
  const pedalo=(out)=>{
    return back(out?'131,110 151,91 182,84 191,79':'131,110 134,76 169,76 176,70')
      +near('75,111 105,112 132,112')+near('132,112 132,70 167,70')+limb('167,70 176,65')
      +limb('77,108 100,116 123,116')+limb('76,111 65,110')+head(55,105,-80)
      +mark(129,119)+(out?arrow(193,69,0):'');
  };
  const burpee=()=>{
    return back('76,74 78,94 78,114 67,116')+back('133,94 159,103 191,114 190,117')
      +near('74,75 104,85 132,94')+near('132,94 158,103 189,114')+limb('189,114 188,118')
      +limb('74,75 74,96 73,115 60,117')+limb('73,76 62,72')+head(52,69,130)
      +mark(63,119)+mark(188,119);
  };
  const bottle=()=>{
    return '<path d="M66 89H164L207 122H31Z" fill="#d2e8e5" stroke="#93b3b0" stroke-width="1"/>'
      +near('117,50 119,72 120,89')
      +near('113,88 104,101 94,113')+limb('94,113 87,117')
      +near('127,88 137,101 151,113')+limb('151,113 156,117')
      +limb('113,51 94,69 87,84 82,91')+limb('124,51 143,69 150,84 155,91')
      +limb('118,50 118,43')+head(118,34,4)
      +'<g stroke="#14786c" stroke-width="2" fill="#c6ece4"><rect x="171" y="109" width="17" height="10" rx="4"/><path d="M188 111H192V117H188Z" stroke-linejoin="round"/></g>'
      +mark(95,120)+mark(154,120);
  };
  const squat=(bottom)=>{
    return back(bottom?'143,84 110,85 131,113 110,117':'139,72 135,93 139,113 119,117')
      +near(bottom?'116,59 128,72 144,86':'121,48 126,62 130,76')
      +near(bottom?'144,86 104,86 125,114':'130,76 129,94 127,114')+limb(''+(bottom?125:127)+',114 105,117')
      +limb(bottom?'116,60 97,65 79,63':'123,48 122,72 119,94')
      +limb(bottom?'118,60 110,54':'122,49 118,40')+head(bottom?100:115,bottom?46:27,bottom?194:180)
      +mark(116,119)+(bottom?arrow(154,76,45):'');
  };
  const pumpKnees=()=>{
    return back('74,68 77,92 80,113 67,116')+back('130,85 160,111 181,102 195,98')
      +near('71,70 103,79 134,88')
      +near('134,88 159,113 180,101')+limb('180,101 192,94')
      +limb('71,70 72,92 74,115 60,117')+limb('70,71 60,67')+head(50,63,131)
      +mark(63,119)+mark(159,119);
  };
  const mountain=()=>{
    return back('76,74 78,94 78,114 67,116')+back('133,94 159,103 191,114 190,117')
      +near('74,75 104,85 132,94')
      +near('132,94 105,99 131,111')+limb('131,111 136,112')
      +limb('74,75 74,96 73,115 60,117')+limb('73,76 62,72')+head(52,69,130)
      +mark(63,119)+mark(188,119)+arrow(106,88,174);
  };
  const dead=(reach)=>{
    return back(reach?'130,110 151,96 184,91 195,88':'130,110 134,76 169,76 176,70')
      +back('77,110 78,83 78,63')+near('75,111 105,112 132,112')
      +near('132,112 132,70 167,70')+limb('167,70 176,65')
      +limb(reach?'77,110 53,94 27,91':'75,110 74,83 74,60')
      +limb('76,111 65,110')+head(55,105,-80)
      +mark(129,119)+(reach?arrow(28,78,180)+arrow(188,77,0):'');
  };
  window.SLSBProVisuels=Object.freeze({
    bird:wrap('bird','Bird dog : appuis et extension opposée','À quatre pattes. Puis une main et le genou opposé restent posés tandis que le bras et la jambe libres s’allongent en opposition.',[[quadruped(),'1. À quatre pattes'],[birdLong(),'2. Bras et jambe opposés']],'Vue de profil. Tends le bras et la jambe opposés sans tourner le bassin ni chercher à monter haut.'),
    superman:wrap('superman','Superman : départ et petite élévation','Allongé sur le ventre. Puis les bras et les jambes décollent légèrement. Le regard reste vers le tapis.',[[superman(false),'1. Allongé sur le ventre'],[superman(true),'2. Décollement léger']],'Regarde le tapis. Soulève légèrement les bras et les jambes, sans chercher une grande cambrure.'),
    curl:wrap('curl','Curl debout à l’élastique','Élastique bloqué sous le pied. Les coudes restent proches du corps ; les avant-bras montent puis redescendent.',[[curl(false),'1. Bras presque tendus'],[curl(true),'2. Coudes fléchis']],'Élastique calé sous le pied. Garde les coudes près des côtes et freine la descente.'),
    pike:wrap('pike','Pike push-up : position haute et flexion','Les mains et les pieds restent posés. Le bassin reste haut. La tête avance devant les mains en descendant sans prendre appui sur le sol.',[[pike(false),'1. Bras tendus, bassin haut'],[pike(true),'2. Tête devant les mains']],'Le bassin reste haut aux deux positions. La tête ne prend jamais appui au sol.'),
    crunch:wrap('crunch','Crunch : départ et enroulement court','Sur le dos, pieds posés et genoux pliés. Puis les omoplates décollent légèrement sans soulever le bassin.',[[crunch(false),'1. Pieds au sol'],[crunch(true),'2. Omoplates décollées']],'Enroule le haut du dos sans tirer sur la tête, puis redescends sous contrôle.'),
    pedalo:wrap('pedalo','Pédalo sur le dos : départ et alternance','Sur le dos, tête posée, hanches et genoux fléchis. Un pied s’éloigne tandis que l’autre genou reste près du bassin. Les jambes alternent.',[[pedalo(false),'1. Départ : genoux fléchis'],[pedalo(true),'2. Un pied s’éloigne']],'Alterner les jambes sans tourner le bassin. Si le bas du dos cambre, ne descends pas le pied aussi loin.'),
    burpee:wrap('burpee','Burpee : repère de la planche haute','Position intermédiaire. Les mains sont sous les épaules, les orteils au sol et le tronc gainé.',[[burpee(),'Repère : planche haute']],'Repère commun aux variantes. Les mains sont sous les épaules ; garde le bassin dans l’alignement du tronc.'),
    bottle:wrap('bottle','Lever de jambe assis : position de départ','Assis au sol avec les jambes tendues vers l’avant et les mains en appui près du bassin. Une gourde basse et stable est placée à côté du pied.',[[bottle(),'Départ : gourde à côté du pied']],'Vue de départ uniquement. Installe la gourde à côté du pied. Passe une jambe tendue par-dessus sans élan, puis repose-la en contrôle.'),
    squat:wrap('squat','Squat : départ debout et flexion','Debout, pieds stables. Plie les hanches et les genoux, sans décoller les pieds. La profondeur est adaptée à la maîtrise.',[[squat(false),'1. Départ debout'],[squat(true),'2. Hanches vers l’arrière et le bas']],'Garde le pied entier au sol. Les genoux suivent les orteils. Adapte la profondeur ; ce schéma ne fixe pas une amplitude obligatoire.'),
    pompes:wrap('pompes','Pompes : appui tendu, deux variantes','En haut d’une pompe, mains sous les épaules, aligne la tête, le bassin et les talons. Pour alléger, prends appui sur les genoux en gardant la ligne épaules, bassin, genoux.',[[burpee(),'Départ : appui sur les pieds'],[pumpKnees(),'Variante : appui sur les genoux']],'Les deux dessins montrent le départ, pas les phases d’une répétition. Pendant la descente, épaules et bassin bougent ensemble.'),
    mountain:wrap('mountain','Mountain climber : appui et montée de genou','Pars en planche haute. Ramène un genou vers l’avant sans changer la hauteur du bassin, puis alterne.',[[burpee(),'1. Départ : planche haute'],[mountain(),'2. Un genou vers l’avant']],'Alterne les côtés, mains sous les épaules, bassin stable.'),
    dead:wrap('dead','Dead bug : bras et jambe opposés','Sur le dos, bras vers le plafond et genoux au-dessus des hanches. Éloigne un bras et la jambe opposée sans creuser le bas du dos.',[[dead(false),'1. Bras levés, genoux fléchis'],[dead(true),'2. Bras et jambe opposés']],'Allonge le bras et la jambe opposée. Réduis le mouvement si le bassin bouge ou si le dos se creuse.')
  });
}());
