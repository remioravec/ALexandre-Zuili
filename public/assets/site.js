/* DRS Experience — tous les blocs de la page, dans l'ordre d'origine.
   Un bloc = une IIFE : portée isolée, sortie anticipée possible sur les
   pages qui n'ont pas l'élément visé. */

/* ── bloc 1 ───────────────────────────────────────────────────────── */
/* DONNÉES : injectées par `npm run pages` depuis content/catalogue.json.
   Ne pas corriger un prix ici, il serait écrasé au prochain passage. */
/*<donnees>*/window.DRS={"voitures":{"gt3":{"nom":"Porsche 911 GT3 992.2 Touring","court":"Porsche 911 GT3","paliers":{"A":[{"km":50,"format":"Demi-journée","nom":"Initiation","prix":860},{"km":70,"format":"Demi-journée","nom":"Découverte","prix":1190},{"km":120,"nom":"Performance","prix":1900},{"km":150,"nom":"Grand format","prix":2430},{"km":200,"nom":"VIP GT3 Touring","prix":3190}],"B":[{"km":90,"format":"Demi-journée","nom":"Découverte","prix":2430},{"km":140,"nom":"Performance","prix":3690},{"km":200,"format":"Duo","nom":"VIP GT3 Touring","prix":4890},{"km":300,"format":"Duo","nom":"Exclusive","prix":6500}],"C":[{"km":90,"nom":"Découverte","prix":3490},{"km":140,"nom":"Performance","prix":4990},{"km":200,"nom":"VIP GT3 Touring","prix":6790},{"km":300,"nom":"Exclusive","prix":8990}]}},"bmw":{"nom":"BMW M3 F80","court":"BMW M3","paliers":{"A":[{"km":30,"prix":370},{"km":50,"prix":690},{"km":70,"prix":860},{"km":120,"prix":1390},{"km":150,"prix":1690},{"km":200,"prix":2390}],"B":[{"km":90,"format":"Demi-journée","prix":1990},{"km":140,"prix":3100},{"km":200,"prix":3960},{"km":300,"prix":4990}]}}},"circuits":{"clastres":{"nom":"Clastres","court":"Clastres","palier":"A","longueur":2.4},"les-ecuyers":{"nom":"Les Écuyers","court":"Les Écuyers","palier":"A","longueur":3.5},"la-ferte-gaucher":{"nom":"La Ferté-Gaucher","court":"La Ferté-Gaucher","palier":"A","longueur":3.6},"dijon-prenois":{"nom":"Dijon-Prenois","court":"Dijon-Prenois","palier":"B","longueur":3.801},"le-mans-bugatti":{"nom":"Le Bugatti — Le Mans","court":"Le Mans Bugatti","palier":"B","longueur":4.185},"magny-cours":{"nom":"Magny-Cours","court":"Magny-Cours GP","palier":"B","longueur":4.411},"le-castellet":{"nom":"Paul Ricard — Le Castellet","court":"Paul Ricard","palier":"C","longueur":5.842},"spa-francorchamps":{"nom":"Spa-Francorchamps","court":"Spa-Francorchamps","palier":"C","longueur":7.004}},"compris_par":{"A":["Inscription piste","Assurance","Transport de la voiture","Carburant","Coaching embarqué","Consommables"],"B":["Inscription piste","Assurance","Transport de la voiture","Carburant","Coaching embarqué","Consommables"],"C":["Inscription piste","Transport de la voiture","Carburant","Coaching embarqué"]}};/*</donnees>*/
(function(){
  const D=window.DRS;
  D.eur=n=>n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g,' ')+' €';
  D.slug=nom=>Object.keys(D.circuits).find(k=>D.circuits[k].nom===nom)||null;
  /* Vide quand la voiture n'est pas proposée sur ce circuit (M3 à Spa). */
  D.offres=(voiture,slug)=>(D.circuits[slug]&&D.voitures[voiture].paliers[D.circuits[slug].palier])||[];
  D.compris=slug=>D.compris_par[D.circuits[slug].palier].join(' · ');
  /* « ≈ 21 tours » : calculé sur la longueur du circuit choisi. */
  D.tours=(km,slug)=>Math.round(km/D.circuits[slug].longueur);
  D.detail=(o,slug)=>'≈ '+D.tours(o.km,slug)+' tours'+(o.format?' · '+o.format.toLowerCase():'');

  /* Une seule requête /api/dates pour toute la page : tunnel, réservation
     rapide, cartes des circuits et pages circuit lisent la même réponse. */
  let enCours=null;
  D.dates=function(relire){
    if(relire)enCours=null;
    if(!enCours)enCours=fetch('/api/dates',{headers:{accept:'application/json'}})
      .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
      .then(d=>{
        const par={};
        (d.dates||[]).forEach(x=>{(par[x.circuit]=par[x.circuit]||[]).push(x);});
        return par;
      });
    return enCours;
  };
  D.jour=(iso,opts)=>new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',opts||{weekday:'short',day:'numeric',month:'long',year:'numeric'});
})();

/* ── bloc 2 ───────────────────────────────────────────────────────── */
(function(){
  /* ═══ méga-menu ═══ */
  const navBar=document.getElementById('top'),veil=document.getElementById('veil');
    if(!navBar) return;
  const trigs=[...document.querySelectorAll('.navlink[data-mega]')];
  let openId=null,hoverTimer=null,survol=0;
  function showMega(id){
    document.querySelectorAll('.mega').forEach(m=>m.classList.toggle('on',m.id===id));
    trigs.forEach(t=>t.setAttribute('aria-expanded',String(t.dataset.mega===id)));
    veil.classList.add('on');navBar.classList.add('menu-open');openId=id;
  }
  function hideMega(){
    document.querySelectorAll('.mega').forEach(m=>m.classList.remove('on'));
    trigs.forEach(t=>t.setAttribute('aria-expanded','false'));
    veil.classList.remove('on');navBar.classList.remove('menu-open');openId=null;
  }
  trigs.forEach(t=>{
    t.addEventListener('click',e=>{e.stopPropagation();
      /* Le survol vient d'ouvrir ce panneau : le clic ne doit pas le refermer. */
      if(openId===t.dataset.mega&&Date.now()-survol<600)return;
      openId===t.dataset.mega?hideMega():showMega(t.dataset.mega);});
    t.addEventListener('mouseenter',()=>{if(matchMedia('(pointer:fine)').matches){clearTimeout(hoverTimer);if(openId!==t.dataset.mega)survol=Date.now();showMega(t.dataset.mega);}});
  });
  document.querySelectorAll('.mega').forEach(m=>{
    m.addEventListener('mouseenter',()=>clearTimeout(hoverTimer));
    m.addEventListener('mouseleave',()=>{if(matchMedia('(pointer:fine)').matches)hoverTimer=setTimeout(hideMega,180);});
    m.querySelectorAll('a').forEach(a=>a.addEventListener('click',hideMega));
  });
  navBar.addEventListener('mouseleave',()=>{if(matchMedia('(pointer:fine)').matches)hoverTimer=setTimeout(hideMega,180);});
  veil.addEventListener('click',hideMega);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideMega();closeDrawer();}});

  /* ═══ menu mobile ═══ */
  const burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dfoot=document.getElementById('dfoot');
  function closeDrawer(){drawer.classList.remove('on');dfoot.style.display='none';burger.setAttribute('aria-expanded','false');document.body.classList.remove('locked');}
  burger.addEventListener('click',()=>{
    const open=!drawer.classList.contains('on');
    drawer.classList.toggle('on',open);dfoot.style.display=open?'flex':'none';
    burger.setAttribute('aria-expanded',String(open));document.body.classList.toggle('locked',open);
    if(open)hideMega();
  });
  drawer.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeDrawer));

  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}})},{threshold:.1,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rise').forEach(el=>io.observe(el));

  const deck=document.getElementById('deck'),hero=document.getElementById('hero');
  if(deck&&hero&&matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    let raf=0;
    hero.addEventListener('mousemove',e=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
      const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      deck.style.setProperty('--ry',(x*6).toFixed(2)+'deg');deck.style.setProperty('--rx',(-y*2.6).toFixed(2)+'deg');});});
    hero.addEventListener('mouseleave',()=>{deck.style.setProperty('--ry','0deg');deck.style.setProperty('--rx','0deg');});
  }

  /* ═══ réservation rapide : voiture, circuit, distance ═══ */
  const rap=document.getElementById('rapide');
  if(rap){
    const D=window.DRS,selC=document.getElementById('rapC'),boxF=document.getElementById('rapF'),
          prix=document.getElementById('rapP'),det=document.getElementById('rapD'),
          cta=document.getElementById('rapCta'),note=document.getElementById('rapN');
    let par=null;
    const voiture=()=>rap.querySelector('input[name="rapv"]:checked').value;
    /* Un circuit où la voiture choisie ne roule pas est désactivé, et la
       sélection passe au premier circuit possible. */
    function circuits(){
      [...selC.options].forEach(o=>{
        const n=par?(par[o.value]||[]).length:null, ok=D.offres(voiture(),o.value).length>0;
        o.disabled=!ok;
        o.textContent=D.circuits[o.value].court+(!ok?' (GT3 uniquement)':n===null?'':n?' ('+n+' date'+(n>1?'s':'')+')':' (sur demande)');
      });
      if(selC.selectedOptions[0].disabled)selC.value=[...selC.options].find(o=>!o.disabled).value;
    }
    function formules(){
      const l=D.offres(voiture(),selC.value),c=boxF.querySelector('input:checked');
      const km=c&&l.some(o=>o.km===+c.value)?+c.value:l[0].km;
      boxF.innerHTML=l.map(o=>'<label><input type="radio" name="rapf" value="'+o.km+'"'+(o.km===km?' checked':'')+'><span>'+o.km+' km</span></label>').join('');
    }
    function total(){
      const km=+boxF.querySelector('input:checked').value,s=selC.value,
            o=D.offres(voiture(),s).find(x=>x.km===km);
      prix.textContent=D.eur(o.prix);
      det.textContent=D.detail(o,s);
      const l=par&&(par[s]||[]);
      /* Sans date ouverte, le tunnel n'a rien à proposer : le bouton appelle. */
      if(l&&!l.length){
        cta.textContent='Demander une date par téléphone';cta.setAttribute('href','tel:+33638685961');
        note.textContent='Pas de date en ligne sur ce circuit pour le moment : nous en cherchons une avec vous.';
      }else{
        cta.textContent='Choisir ma date';cta.setAttribute('href','#reserver');
        note.textContent=l?'Prochaine date : '+D.jour(l[0].date)+'. Aucun paiement en ligne.':'Aucun paiement en ligne. Réponse sous 24 heures.';
      }
      cta.dataset.voiture=voiture();cta.dataset.circuit=s;cta.dataset.km=km;
    }
    function tout(){circuits();formules();total();}
    rap.addEventListener('change',e=>{if(e.target.name==='rapf')total();else tout();});
    tout();
    D.dates().then(d=>{par=d;tout();}).catch(()=>{});
    /* Le bouton d'appel flottant ne recouvre pas le prix. */
    const fab=document.querySelector('.callfab');
    if(fab)new IntersectionObserver(es=>fab.classList.toggle('efface',es[0].isIntersecting)).observe(rap);
  }

  /* ═══ dates en direct : cartes des circuits, compteur, pages circuit ═══ */
  (function(){
    const D=window.DRS,
          nb=document.querySelectorAll('[data-nb-dates]'),
          pro=document.querySelectorAll('[data-prochaine]'),
          lis=document.querySelectorAll('[data-dates]');
    /* Le tunnel n'a rien à proposer sur un circuit sans date : le bouton
       appelle, au lieu d'ouvrir un calendrier vide. */
    const liens=document.querySelectorAll('main a[href$="#reserver"][data-circuit]:not(#rapCta)');
    if(!nb.length&&!pro.length&&!lis.length&&!liens.length)return;
    D.dates().then(par=>{
      const total=Object.values(par).reduce((a,l)=>a+l.length,0);
      if(total)nb.forEach(e=>{e.textContent=total;const t=e.nextElementSibling;if(t&&t.dataset.apres)t.textContent=t.dataset.apres;});
      pro.forEach(e=>{
        const l=par[e.dataset.prochaine]||[];
        e.textContent=l.length?l.length+' date'+(l.length>1?'s':'')+' · dès le '+D.jour(l[0].date,{day:'numeric',month:'short',year:'numeric'}):'Dates sur demande';
      });
      liens.forEach(a=>{
        if((par[a.dataset.circuit]||[]).length)return;
        const voisin=a.previousElementSibling;
        if(voisin&&voisin.matches('.btn[href^="tel:"]')){a.remove();return;}
        const suite=a.nextElementSibling;
        a.href='tel:+33638685961';a.textContent='Appeler pour une date';a.removeAttribute('aria-label');
        if(suite&&suite.matches('.btn[href^="tel:"]'))suite.remove();
      });
      lis.forEach(e=>{
        const s=e.dataset.dates,l=par[s]||[];
        e.innerHTML=l.length
          ?l.map(x=>'<a class="jour" href="#reserver" data-circuit="'+s+'" data-date="'+x.date+'"><b>'+D.jour(x.date,{weekday:'long',day:'numeric',month:'long'})+'</b><span>'+x.date.slice(0,4)+' · Réserver</span></a>').join('')
          :'<p class="sans-date">Aucune date ouverte en ligne pour le moment. Appelez-nous au <a href="tel:+33638685961">06 38 68 59 61</a> : nous en cherchons une avec vous.</p>';
      });
    }).catch(()=>{
      pro.forEach(e=>{e.textContent='Dates sur demande';});
      lis.forEach(e=>{e.innerHTML='<p class="sans-date">Le calendrier ne répond pas. Appelez-nous au <a href="tel:+33638685961">06 38 68 59 61</a>.</p>';});
    });
  })();
})();

/* ── bloc 3 ───────────────────────────────────────────────────────── */
(function(){
  /* ═══ tunnel de réservation ═══ */
  (function(){
    const rv=document.getElementById('rv'),rvVeil=document.getElementById('rvVeil');
    if(!rv) return;
    const panes=[...rv.querySelectorAll('.rv-pane')],sts=[...rv.querySelectorAll('.rv-st')];
    const bar=document.getElementById('rvBar'),bPrev=document.getElementById('rvPrev'),bNext=document.getElementById('rvNext');
    let step=0,sent=false,lastFocus=null,picked=null;
    /* ── branchement /api/dates : creneaux[nom du circuit] = Map(AAAA-MM-JJ -> entrée) ── */
    let creneaux=null,idem=null,ouverture=0,chargement=null;
    /* `datesPretes` passe à true dès que /api/dates a répondu — succès OU
       échec. Tant qu'il est faux, l'étape 1 ne montre pas une liste de
       circuits qu'elle va corriger sous les yeux du visiteur. */
    let datesPretes=false;
    let cur=new Date();cur.setDate(1);cur.setHours(0,0,0,0);
    const today=new Date();today.setHours(0,0,0,0);
    const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];

    function iso(dt){
      return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
    }
    const D=window.DRS;
    function voitureChoisie(){
      return rv.querySelector('input[name="rvv"]:checked').value;
    }
    function circuitChoisi(){
      const r=rv.querySelector('input[name="rvc"]:checked');
      return r?r.value:null;
    }
    function creneau(nom,dt){
      if(!creneaux||!dt)return null;
      const m=creneaux[nom];
      return m?(m.get(iso(dt))||null):null;
    }
    /* Les jours absents de /api/dates sont désactivés ; les circuits sans date
       ouverte sortent du sélecteur. Si l'API ne répond pas, le calendrier reste
       ouvert et la note le dit : mieux vaut une demande à vérifier qu'un tunnel
       mort. Passer STRICT à true pour refuser toute date sans confirmation. */
    const STRICT=false;
    function chargerDates(){
      if(chargement)return chargement;
      chargement=window.DRS.dates()
        .then(function(d){
          const par={};
          Object.keys(d).forEach(function(s){
            par[window.DRS.circuits[s].nom]=new Map(d[s].map(function(x){return [x.date,x];}));
          });
          creneaux=par;
          datesPretes=true;finAttente();
          filtrerCircuits();
          majNote();
          drawCal();
        })
        .catch(function(e){
          creneaux=null;
          datesPretes=true;finAttente();
          filtrerCircuits();
          console.warn('[dates] disponibilités indisponibles :',e.message);
          majNote();
          drawCal();
        });
      return chargement;
    }
    /* On demande les disponibilités dès que la page est libre, sans attendre le
       clic sur « Réserver » : la liste des circuits est alors juste du premier
       coup, et le préchargement ne retarde rien d'autre. */
    if('requestIdleCallback' in window)requestIdleCallback(function(){chargerDates();},{timeout:3000});
    else setTimeout(chargerDates,1500);

    /* ── Anti-saut de l'étape 1 ──
       Le HTML porte les 8 circuits et pré-coche Le Mans ; /api/dates décide
       ensuite lesquels sont ouverts. Si la liste est peinte avant la réponse,
       le visiteur voit les 8 circuits puis la liste s'effondrer et la
       sélection sauter. On ne montre donc rien avant de savoir. */
    function debutAttente(){
      const c=document.getElementById('rvC');if(!c)return;
      c.classList.add('attente');
      let p=document.getElementById('rvAttente');
      if(!p){
        p=document.createElement('p');p.id='rvAttente';p.className='rv-hint';
        p.style.cssText='margin:0;padding:18px;border:1px solid var(--line);color:var(--bone)';
        p.textContent='Chargement des dates ouvertes…';
        c.parentNode.insertBefore(p,c.nextSibling);
      }
      p.style.display='block';
      bNext.disabled=true;
    }
    function finAttente(){
      const c=document.getElementById('rvC');if(c)c.classList.remove('attente');
      const p=document.getElementById('rvAttente');if(p)p.style.display='none';
      bNext.disabled=false;
    }
    function filtrerCircuits(){
      const radios=[...rv.querySelectorAll('input[name="rvc"]')];
      let coche=null;
      radios.forEach(function(r){
        const couvert=D.offres(voitureChoisie(),D.slug(r.value)).length>0;
        const ouvert=couvert&&(!creneaux||!!creneaux[r.value]);
        const lab=r.closest('label');
        /* Un circuit sans date ouverte reste AFFICHÉ, grisé, non
           sélectionnable, avec la mention « Nous consulter » (ou
           « GT3 uniquement » si la M3 n'y roule pas) : le visiteur voit les 8 circuits du catalogue et sait quoi faire, au lieu de
           voir la liste se réduire sans explication. */
        if(lab){lab.style.display='';lab.classList.toggle('ferme',!ouvert);lab.classList.toggle('gt3seul',!couvert);}
        r.disabled=!ouvert;
        if(ouvert&&!coche)coche=r;
      });
      const actuel=radios.find(function(r){return r.checked;});
      if((!actuel||actuel.disabled)&&coche){coche.checked=true;rvOptions();}
      /* Aucune date ouverte nulle part : sans ce message, l'étape 1 est un
         écran vide sans explication (fin de saison, base non remplie). */
      let vide=document.getElementById('rvVide');
      if(!coche){
        if(!vide){
          vide=document.createElement('p');
          vide.id='rvVide';vide.className='rv-hint';
          vide.style.cssText='margin:0;padding:18px;border:1px solid var(--line);color:var(--bone)';
          vide.innerHTML='Aucune date n\'est ouverte à la réservation en ligne pour le moment.<br>'+
            'Appelez-nous au <b>06 38 68 59 61</b> : nous regardons ensemble les prochaines disponibilités.';
          document.getElementById('rvC').appendChild(vide);
        }
        vide.style.display='block';
        bNext.disabled=true;
      }else if(vide){
        vide.style.display='none';bNext.disabled=false;
      }
    }
    function majNote(){
      const n=document.getElementById('calNote');
      if(!n)return;
      if(!creneaux){
        n.textContent='Disponibilités non vérifiées — votre demande sera confirmée sous 24 h.';
        n.style.display='block';return;
      }
      const nom=circuitChoisi();
      const m=nom?creneaux[nom]:null;
      const nb=m?m.size:0;
      n.textContent=nb?(nb>1?nb+' dates ouvertes sur ce circuit.':'1 date ouverte sur ce circuit.')
                      :'Aucune date ouverte sur ce circuit pour le moment.';
      n.style.display='block';
    }

    function drawCal(){
      const y=cur.getFullYear(),m=cur.getMonth();
      document.getElementById('calMonth').textContent=MOIS[m]+' '+y;
      document.getElementById('calPrev').disabled=(y===today.getFullYear()&&m<=today.getMonth())||new Date(y,m,1)<=new Date(today.getFullYear(),today.getMonth(),1);
      const first=(new Date(y,m,1).getDay()+6)%7, days=new Date(y,m+1,0).getDate();
      const g=document.getElementById('calGrid');g.innerHTML='';
      for(let i=0;i<first;i++){const s=document.createElement('span');s.className='void';g.appendChild(s);}
      for(let dd=1;dd<=days;dd++){
        const dt=new Date(y,m,dd),b=document.createElement('button');
        b.type='button';b.textContent=dd;
        const dow=dt.getDay();
        if(dow===0||dow===6)b.classList.add('wk');
        if(dt<today)b.disabled=true;
        if(creneaux){
          const e=creneau(circuitChoisi(),dt);
          if(!e||e.places<=0)b.disabled=true;
          else b.title=e.nom+' — '+(e.places>1?e.places+' places':'1 place');
        }else if(STRICT){b.disabled=true;}
        if(picked&&dt.getTime()===picked.getTime())b.classList.add('sel');
        b.addEventListener('click',()=>{picked=dt;document.getElementById('errDate').classList.remove('on');drawCal();});
        g.appendChild(b);
      }
    }
    function fmt(dt){return dt?dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'—';}

    function openRV(pre){
      pre=pre||{};
      lastFocus=document.activeElement;
      rv.classList.add('on');rvVeil.classList.add('on');document.body.classList.add('locked');
      picked=null;
      if(pre.voiture){const r=rv.querySelector('input[name="rvv"][value="'+pre.voiture+'"]');if(r)r.checked=true;}
      if(pre.circuit&&D.circuits[pre.circuit]){const r=[...rv.querySelectorAll('input[name="rvc"]')].find(x=>x.value===D.circuits[pre.circuit].nom);if(r)r.checked=true;}
      if(!datesPretes)debutAttente();
      filtrerCircuits();rvOptions();
      if(pre.km){const r=rv.querySelector('input[name="rvf"][value="'+pre.km+'"]');if(r)r.checked=true;}
      go(0,true);majNote();drawCal();
      /* Circuit déjà choisi ailleurs sur la page : on ouvre directement sur
         le calendrier, au mois de la date demandée ou de la première ouverte. */
      chargerDates().then(function(){
        const nom=circuitChoisi(),m=creneaux&&creneaux[nom];
        if(!m||step!==0)return;
        const jour=pre.date&&m.has(pre.date)?pre.date:[...m.keys()].sort()[0];
        cur=new Date(jour+'T00:00:00');cur.setDate(1);
        if(pre.date&&m.has(pre.date))picked=new Date(pre.date+'T00:00:00');
        drawCal();
        if(pre.circuit&&D.circuits[pre.circuit].nom===nom)go(1,true);
      });
      idem=(crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2);
      ouverture=Date.now();
      sent=false;
      document.getElementById('rvRecap').style.display='';
      document.getElementById('rvDone').style.display='none';
      document.getElementById('errEnvoi').classList.remove('on');
      setTimeout(()=>document.getElementById('rvClose').focus(),340);
    }
    function closeRV(){
      rv.classList.remove('on');rvVeil.classList.remove('on');document.body.classList.remove('locked');
      if(lastFocus)lastFocus.focus();
    }
    function go(n,silent){
      const back=n<step;step=n;
      panes.forEach(p=>p.classList.remove('on','back'));
      panes[n].classList.add('on');if(back&&!silent)panes[n].classList.add('back');
      sts.forEach((s,i)=>{s.classList.toggle('act',i===n);s.classList.toggle('done',i<n);});
      bar.style.width=((n+1)/4*100)+'%';
      bPrev.style.visibility=(n===0||sent)?'hidden':'visible';
      bNext.textContent=n===3?(sent?'Fermer':'Envoyer ma demande'):'Continuer';
      if(n===3&&!sent)recap();
      rv.querySelector('.rv-body').scrollTop=0;
    }
    /* #errEnvoi vit dans le panneau 3 : invisible dès qu'on renvoie
       l'utilisateur au calendrier. Les messages qui ramènent à l'étape date
       passent donc par #errDate, qui est sur le bon panneau. */
    const ERR_DATE_DEFAUT=document.getElementById('errDate').textContent;
    function erreurDate(txt){
      const e=document.getElementById('errDate');
      e.textContent=txt||ERR_DATE_DEFAUT;
      e.classList.add('on');
    }
    function bad(id,is){document.getElementById(id).closest('.fld').classList.toggle('bad',is);return !is;}
    function valid(n){
      if(n===1){
        const ok=!!picked,e=document.getElementById('errDate');
        e.textContent=ERR_DATE_DEFAUT;
        e.classList.toggle('on',!ok);
        return ok;
      }
      if(n===2){
        let ok=true;
        ok=bad('rvPre',!document.getElementById('rvPre').value.trim())&&ok;
        ok=bad('rvNom',!document.getElementById('rvNom').value.trim())&&ok;
        ok=bad('rvMail',!/^\S+@\S+\.\S+$/.test(document.getElementById('rvMail').value))&&ok;
        ok=bad('rvTel',document.getElementById('rvTel').value.replace(/\D/g,'').length<9)&&ok;
        return ok;
      }
      return true;
    }

    function rvOptions(){
      const box=document.getElementById('rvF');
      const slug=D.slug(circuitChoisi()),l=D.offres(voitureChoisie(),slug);
      const garde=box.querySelector('input:checked');
      const km=garde?parseInt(garde.value,10):null;
      box.innerHTML=l.map((x,i)=>{
        const on=(km!==null&&x.km===km)||(km===null&&i===0);
        return '<label class="wide"><input type="radio" name="rvf" value="'+x.km+'"'+(on?' checked':'')+'>'+
          '<span class="face"><span class="tx"><b>'+x.km+' km</b><span>'+D.detail(x,slug)+'</span></span>'+
          '<span class="px">'+D.eur(x.prix)+'</span><span class="rd"></span></span></label>';
      }).join('');
      document.getElementById('rvCompris').textContent='Compris : '+D.compris(slug).toLowerCase()+'.';
      if(!box.querySelector('input:checked')) box.querySelector('input').checked=true;
    }
    rv.querySelectorAll('input[name="rvv"]').forEach(r=>r.addEventListener('change',function(){
      filtrerCircuits();rvOptions();
      if(creneaux&&picked&&!creneau(circuitChoisi(),picked))picked=null;
      moisOuvert();majNote();drawCal();
    }));
    /* Changer de circuit mène au mois de sa première date : sinon le
       calendrier s'ouvre sur un mois vide et semble en panne. */
    function moisOuvert(){
      const m=creneaux&&creneaux[circuitChoisi()];
      if(m&&m.size&&!picked){cur=new Date([...m.keys()].sort()[0]+'T00:00:00');cur.setDate(1);}
    }
    rv.querySelectorAll('input[name="rvc"]').forEach(r=>r.addEventListener('change',function(){
      rvOptions();
      /* une date retenue sur le circuit précédent peut ne pas exister ici */
      if(creneaux&&picked&&!creneau(circuitChoisi(),picked))picked=null;
      moisOuvert();majNote();drawCal();
    }));
    rv.querySelectorAll('.fld input').forEach(el=>el.addEventListener('input',()=>el.closest('.fld').classList.remove('bad')));

    function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
    function recap(){
      const c=circuitChoisi(),slug=D.slug(c),v=voitureChoisie();
      const km=parseInt(rv.querySelector('input[name="rvf"]:checked').value,10);
      const x=D.offres(v,slug).find(o=>o.km===km);
      const rows=[
        ['Voiture',esc(D.voitures[v].nom)],
        ['Circuit',esc(c)],
        ['Distance au volant',x.km+' km<br>'+D.detail(x,slug)],
        ['Date souhaitée',fmt(picked)],
        ['Flexibilité',esc(document.getElementById('rvFlex').value)],
        ['Accompagnants',esc(document.getElementById('rvPax').value)],
        ['Compris',esc(D.compris(slug))],
        ['Pilote',esc(document.getElementById('rvPre').value)+' '+esc(document.getElementById('rvNom').value)],
        ['Expérience',esc(document.getElementById('rvNiv').value)],
        ['Contact',esc(document.getElementById('rvMail').value)+'<br>'+esc(document.getElementById('rvTel').value)]
      ];
      const msg=document.getElementById('rvMsg').value.trim();
      if(msg)rows.push(['Message',esc(msg)]);
      document.getElementById('rvBox').innerHTML=
        rows.map(r=>'<div class="rw"><span class="k">'+r[0]+'</span><span class="v">'+r[1]+'</span></div>').join('')+
        '<div class="rw tt"><span class="k">Tarif TTC</span><span class="v">'+D.eur(x.prix)+'</span></div>';
    }
    function confirmer(){
      sent=true;
      /* Demande comptée comme une page vue, sans aucune donnée du formulaire.
         Sans accord de mesure, window.va n'existe pas et rien ne part. */
      if(window.va)window.va('pageview',{route:'/demande-envoyee',path:'/demande-envoyee'});
      document.getElementById('rvRecap').style.display='none';
      document.getElementById('rvDone').style.display='block';
      document.getElementById('rvDoneMsg').textContent=
        'Merci '+document.getElementById('rvPre').value.trim()+'. Nous vérifions la disponibilité de la '+D.voitures[voitureChoisie()].court+' pour le '+fmt(picked)+' et revenons vers vous sous 24 heures à '+document.getElementById('rvMail').value.trim()+'.';
      bPrev.style.visibility='hidden';bNext.textContent='Fermer';bNext.disabled=false;
    }
    function messageErreur(code,d){
      if(code===422&&d&&d.erreur==='km_incompatible')return 'Cette distance n\'est pas proposée sur ce circuit.';
      if(code===422)return 'Une information du formulaire est invalide. Vérifiez vos coordonnées.';
      if(code===429)return 'Trop de tentatives. Patientez quelques minutes avant de réessayer.';
      if(code===503)return 'Le service de réservation est momentanément indisponible. Appelez-nous au 06 38 68 59 61.';
      return 'Envoi impossible pour le moment. Appelez-nous au 06 38 68 59 61.';
    }
    bNext.addEventListener('click',function(){
      if(step<3){if(valid(step))go(step+1);return;}
      if(sent){closeRV();return;}

      const err=document.getElementById('errEnvoi');
      err.classList.remove('on');
      const nom=circuitChoisi();
      const km=parseInt(rv.querySelector('input[name="rvf"]:checked').value,10);
      const entree=creneau(nom,picked);

      /* Sans créneau identifié, le serveur ne peut ni relire la date dans Notion
         ni la verrouiller : on renvoie l'utilisateur à l'étape du calendrier. */
      if(!entree){
        if(creneaux){
          picked=null;go(1);
          erreurDate('Cette date n\'est plus ouverte sur ce circuit. Choisissez-en une autre.');
        }else{
          err.textContent='Les disponibilités n\'ont pas pu être vérifiées. Appelez-nous au 06 38 68 59 61.';
          err.classList.add('on');
        }
        return;
      }

      bNext.disabled=true;bNext.textContent='Envoi…';
      fetch('/api/reservation',{
        method:'POST',
        headers:{'content-type':'application/json','idempotency-key':idem},
        body:JSON.stringify({
          trackdayId:entree.id,
          voiture:voitureChoisie(),
          km:km,
          prenom:document.getElementById('rvPre').value.trim(),
          nom:document.getElementById('rvNom').value.trim(),
          email:document.getElementById('rvMail').value.trim(),
          telephone:document.getElementById('rvTel').value.trim(),
          experience:document.getElementById('rvNiv').value,
          flexibilite:document.getElementById('rvFlex').value,
          accompagnants:document.getElementById('rvPax').value,
          message:document.getElementById('rvMsg').value.trim()||undefined,
          hp:document.getElementById('rvHp').value,
          ouvertureMs:ouverture
        })
      }).then(function(r){
        if(r.status===201){confirmer();return null;}
        if(r.status===409){
          picked=null;
          chargement=null;creneaux=null;D.dates(true);
          chargerDates().then(function(){
            go(1);
            erreurDate('Ce créneau vient d\'être pris. Choisissez une autre date.');
          });
          return null;
        }
        return r.json().catch(function(){return {};}).then(function(d){
          err.textContent=messageErreur(r.status,d);
          err.classList.add('on');
        });
      }).catch(function(){
        err.textContent='Envoi impossible. Vérifiez votre connexion et réessayez.';
        err.classList.add('on');
      }).then(function(){
        if(!sent){bNext.disabled=false;bNext.textContent='Envoyer ma demande';}
      });
    });
    bPrev.addEventListener('click',()=>{if(step>0)go(step-1);});
    document.getElementById('rvClose').addEventListener('click',closeRV);
    rvVeil.addEventListener('click',closeRV);
    document.getElementById('calPrev').addEventListener('click',()=>{cur.setMonth(cur.getMonth()-1);drawCal();});
    document.getElementById('calNext').addEventListener('click',()=>{cur.setMonth(cur.getMonth()+1);drawCal();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rv.classList.contains('on'))closeRV();});

    /* tous les CTA de réservation ouvrent le tunnel */
    /* Délégation : les dates des pages circuit arrivent après coup. La voiture,
       le circuit, la distance et la date voulus voyagent en data-*. */
    document.addEventListener('click',function(e){
      const a=e.target.closest('a[href="#reserver"],a[href="/#reserver"]');
      if(!a)return;
      e.preventDefault();
      const d=a.dataset;
      openRV({voiture:d.voiture,circuit:d.circuit,km:d.km,date:d.date});
    });
    /* Lien reçu avec #reserver : le tunnel s'ouvre à l'arrivée. */
    if(location.hash==='#reserver')openRV({});

    drawCal();
  })();
})();

/* ── bloc 4 ───────────────────────────────────────────────────────── */
(function(){
  /* ═══ carrousel d'avis ═══ */
  (function(){
    const view=document.getElementById('avView'),track=document.getElementById('avTrack');
    if(!view||!track) return;
    const slides=[...track.children],dots=[...document.getElementById('avDots').children];
    const prog=document.getElementById('avProg');
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const DUR=6000;
    let i=0,timer=null,paused=false;

    function perView(){return Math.max(1,Math.round(view.clientWidth/slides[0].getBoundingClientRect().width));}
    function maxIndex(){return Math.max(0,slides.length-perView());}
    function render(){
      i=Math.min(i,maxIndex());
      track.style.transform='translateX(-'+(i*100/perView())+'%)';
      dots.forEach((d,k)=>{
        const on=k===i; d.setAttribute('aria-current',on?'true':'false');
        d.style.display=k>maxIndex()?'none':'grid';
      });
      slides.forEach((s,k)=>s.setAttribute('aria-hidden',(k<i||k>=i+perView())?'true':'false'));
      restart();
    }
    function restart(){
      if(calm) return;
      prog.classList.remove('run');void prog.offsetWidth;
      prog.style.setProperty('--dur',DUR+'ms');
      if(!paused)prog.classList.add('run');
      clearTimeout(timer);
      if(!paused)timer=setTimeout(()=>{i=i>=maxIndex()?0:i+1;render();},DUR);
    }
    function goto(n){i=n<0?maxIndex():(n>maxIndex()?0:n);render();}

    document.getElementById('avNext').addEventListener('click',()=>goto(i+1));
    document.getElementById('avPrev').addEventListener('click',()=>goto(i-1));
    dots.forEach(d=>d.addEventListener('click',()=>goto(+d.dataset.i)));

    function pause(){paused=true;clearTimeout(timer);prog.classList.remove('run');}
    function play(){if(paused){paused=false;restart();}}
    view.addEventListener('mouseenter',pause);view.addEventListener('mouseleave',play);
    view.addEventListener('focusin',pause);view.addEventListener('focusout',play);
    document.addEventListener('visibilitychange',()=>document.hidden?pause():play());

    /* glissé tactile */
    let x0=null,dx=0;
    view.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;dx=0;pause();},{passive:true});
    view.addEventListener('touchmove',e=>{if(x0!==null)dx=e.touches[0].clientX-x0;},{passive:true});
    view.addEventListener('touchend',()=>{
      if(x0!==null&&Math.abs(dx)>46)goto(i+(dx<0?1:-1));else{paused=false;restart();}
      x0=null;
    });

    let rt=null;
    addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{track.classList.add('nodur');render();setTimeout(()=>track.classList.remove('nodur'),50);},160);});
    render();
  })();
})();

/* ── bloc 5 ───────────────────────────────────────────────────────── */
(function(){
  /* ═══ moteur de parallaxe : un seul rAF, transform uniquement ═══ */
  (function(){
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(calm) return;
    const items=[...document.querySelectorAll('[data-par]')].map(el=>({el,s:parseFloat(el.dataset.par)||20,vis:false}));
    const hero=document.getElementById('hero');
    const frame=document.querySelector('.frame');
    if(!items.length && !hero) return;

    const io=new IntersectionObserver(es=>es.forEach(e=>{
      const it=items.find(x=>x.el===e.target); if(it) it.vis=e.isIntersecting;
    }),{rootMargin:'120px 0px'});
    items.forEach(i=>io.observe(i.el));

    let ticking=false;
    function frameFn(){
      const vh=innerHeight;
      /* plans indépendants du hero */
      if(hero){
        const r=hero.getBoundingClientRect();
        if(r.bottom>-100){
          const p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height)));   /* 0 en haut, 1 quand le hero sort */
          if(frame) frame.style.setProperty('--pyf',(p*-90).toFixed(1)+'px');
          const bg=hero.querySelector('.bg img');
          if(bg) bg.style.setProperty('--pyb',(p*r.height*0.30).toFixed(1)+'px');
        }
      }
      /* éléments génériques */
      for(const it of items){
        if(!it.vis) continue;
        const r=it.el.getBoundingClientRect();
        const off=((r.top+r.height/2)-vh/2)/vh;      /* ≈ -1 … 1 */
        it.el.style.setProperty('--py',(off*it.s).toFixed(1)+'px');
      }
      ticking=false;
    }
    function onScroll(){ if(!ticking){ ticking=true; requestAnimationFrame(frameFn); } }
    addEventListener('scroll',onScroll,{passive:true});
    addEventListener('resize',onScroll,{passive:true});
    frameFn();
  })();
})();

/* ── bloc 6 ───────────────────────────────────────────────────────── */
(function(){
  /* page courante dans le menu */
  const ici=location.pathname.replace(/\/*$/,'/');
  document.querySelectorAll('.top nav a').forEach(a=>{if(a.getAttribute('href')===ici){a.classList.add('cur');a.setAttribute('aria-current','page');}});
})();

/* ── bloc 7 ───────────────────────────────────────────────────────── */
(function(){
  /* ── Mesure d'audience ─────────────────────────────────────────────────
     Rien ne se charge sans accord. L'accord active Vercel Web Analytics
     (sans cookie) et, si GA4_ID est renseigné (G-XXXXXXXXXX), Google
     Analytics 4 — à déclarer alors dans le bandeau et la page légale.     */
  (function(){
    var GA4_ID='';
    /* Clé propre à cet outil : un accord ne vaut que pour ce qu'il décrit. */
    var CLE='drs-mesure-1', boite=document.getElementById('cookie'), choix=null;
    try{ choix=localStorage.getItem(CLE); }catch(e){}

    function charge(){
      if(document.getElementById('va-src')) return;
      window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
      var s=document.createElement('script');
      s.defer=true; s.id='va-src'; s.src='/_vercel/insights/script.js';
      document.head.appendChild(s);

      if(!GA4_ID) return;
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){window.dataLayer.push(arguments);};
      var g=document.createElement('script');
      g.async=true; g.src='https://www.googletagmanager.com/gtag/js?id='+GA4_ID;
      document.head.appendChild(g);
      window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
      window.gtag('js',new Date());
      window.gtag('config',GA4_ID);
    }
    function repond(ok){
      var avant=choix;
      choix=ok?'ok':'non';
      try{ localStorage.setItem(CLE,choix); }catch(e){}
      boite.hidden=true;
      if(ok) charge();
      /* Retrait de l'accord : on recharge pour que l'outil ne tourne plus. */
      else if(avant==='ok') location.reload();
    }

    if(boite){
      document.getElementById('ckOk').addEventListener('click',function(){repond(true);});
      document.getElementById('ckNo').addEventListener('click',function(){repond(false);});
      var revoir=document.getElementById('ckRevoir');
      if(revoir) revoir.addEventListener('click',function(){ boite.hidden=false; document.getElementById('ckNo').focus(); });
      if(choix!=='ok'&&choix!=='non') boite.hidden=false;
    }
    if(choix==='ok') charge();
  })();

  /* ═══ vidéos Instagram ════════════════════════════════════════════════
     Bloc autonome : il vit sur l'accueil et sur /le-moniteur/, et sort
     sans rien faire ailleurs. L'iframe n'est construite qu'au clic — tant
     que le visiteur n'ouvre rien, aucune requête ne part chez Instagram. */
  (function(){
    const boutons=document.querySelectorAll('.ig-go[data-ig]');
    const boite=document.getElementById('igbox');
    if(!boutons.length||!boite)return;
    const cadre=document.getElementById('igboxF'),croix=document.getElementById('igboxX');
    if(!cadre||!croix)return;
    let appelant=null;

    function ouvrir(code,titre,source){
      const f=document.createElement('iframe');
      f.src='https://www.instagram.com/p/'+code+'/embed/';
      f.title=titre||'Vidéo Instagram';
      f.loading='lazy';
      f.allowFullscreen=true;
      f.setAttribute('scrolling','no');
      f.setAttribute('allow','encrypted-media; picture-in-picture; fullscreen');
      cadre.textContent='';
      cadre.appendChild(f);
      boite.classList.add('on');
      document.body.classList.add('locked');
      appelant=source;
      croix.focus();
    }
    /* Vider la boîte détruit l'iframe : le son s'arrête et la connexion
       chez Instagram se ferme, au lieu de tourner en arrière-plan. */
    function fermer(){
      if(!boite.classList.contains('on'))return;
      boite.classList.remove('on');
      document.body.classList.remove('locked');
      cadre.textContent='';
      if(appelant){appelant.focus();appelant=null;}
    }

    for(let i=0;i<boutons.length;i++){
      boutons[i].addEventListener('click',function(){
        ouvrir(this.getAttribute('data-ig'),this.getAttribute('aria-label'),this);
      });
    }
    croix.addEventListener('click',fermer);
    boite.addEventListener('click',function(e){
      if(e.target.hasAttribute('data-ig-fermer'))fermer();
    });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape')fermer(); });
  })();

})();
