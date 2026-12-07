{
/* ================= utilitaires ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>Number(n||0).toLocaleString('fr-FR');
const pct=(a,b)=>b?Math.round(100*a/b):0;
const med=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:Math.round((s[m-1]+s[m])/2)};
const roll=(a,k)=>{const m=new Map();a.forEach(x=>{const y=k(x);m.set(y,(m.get(y)||0)+1)});return[...m]};
const pathOf=u=>{try{const x=new URL(u);return x.pathname+x.search}catch(e){return String(u)}};
const short=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
const normC=u=>{try{const x=new URL(u);return(x.origin+x.pathname).replace(/\/$/,'')+x.search}catch(e){return String(u)}};
const ST={ok:['Conforme','✓'],warn:['À surveiller','!'],err:['Défaillance','✕'],info:['Info','i'],na:['Non applicable','·']};
const STATUS={good:'#0aac23',warning:'#fbb315',serious:'#f18a59',critical:'#dc3c3d'};
const HEALTH=[['good','Saine'],['warning','Avertissements'],['serious','Non indexable'],['critical','Erreur HTTP']];
const CAT=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2'],CAT_D=['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23','#9887ef'];
const SEQ=['#cce3fd','#9dc8f7','#6aabf1','#338ced','#2370cd','#1757ac','#0e3d7e'];
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
const PILLARS=[['idx','Indexabilité et crawl'],['onp','On-page'],['geo','GEO : lisibilité IA'],['eeat','Confiance et E-E-A-T']];
const BOTS=[['OAI-SearchBot','OpenAI','recherche'],['ChatGPT-User','OpenAI','agent'],['GPTBot','OpenAI','entraînement'],['Claude-SearchBot','Anthropic','recherche'],['Claude-User','Anthropic','agent'],['ClaudeBot','Anthropic','entraînement'],['PerplexityBot','Perplexity','recherche'],['Perplexity-User','Perplexity','agent'],['Google-Extended','Google','entraînement Gemini'],['Applebot-Extended','Apple','entraînement'],['CCBot','Common Crawl','entraînement'],['meta-externalagent','Meta','entraînement'],['Bytespider','ByteDance','entraînement']];
const GENERIC=/^(en savoir plus|lire la suite|cliquez ici|ici|voir plus|plus|découvrir|decouvrir|voir|lire plus|read more|learn more|click here|more|suite|>|»|→)$/i;
const SOCIAL=[['facebook.com','Facebook'],['instagram.com','Instagram'],['linkedin.com','LinkedIn'],['youtube.com','YouTube'],['tiktok.com','TikTok'],['x.com','X'],['twitter.com','X'],['pinterest.','Pinterest']];
const CLS={ok:'Indexable',redirect:'Redirigée',noindex:'Noindex',canon:'Canonicalisée',blocked:'Bloquée robots.txt','4xx':'Erreur 4xx','5xx':'Erreur 5xx',neterr:'Erreur réseau',nonhtml:'Non HTML'};
const CLS_ORDER=['ok','redirect','canon','noindex','blocked','nonhtml','4xx','5xx','neterr'];
const CLS_COL={ok:STATUS.good,redirect:'#8f8a83',canon:'#b3aca3',noindex:STATUS.warning,blocked:'#6f6a64',nonhtml:'#cfc9c0','4xx':STATUS.critical,'5xx':'#9e2425',neterr:'#5b1414'};

/* ================= modèle ================= */
function folderOf(p){const s=p.split('?')[0].split('/').filter(Boolean);return s.length>1||(s.length===1&&p.split('?')[0].endsWith('/'))?'/'+s[0]+'/':'/'}
function model(D){
  const U=D.urls,A=D.anchors||[];
  const pg=D.pages.map(p=>Object.assign({},p,{url:U[p.u],path:pathOf(U[p.u])}));
  const byU=new Map(pg.map(p=>[p.u,p]));
  const home=byU.get(0)||pg[0];
  const inl=new Map(),inA=new Map(),anchorCount=new Map();let links=0,nfl=0,emptyA=0,generic=0;
  pg.forEach(p=>{(p.l||[]).forEach(([t,a,f])=>{if(t===p.u)return;links++;if(f)nfl++;
    if(!inl.has(t)){inl.set(t,new Set());inA.set(t,[])}inl.get(t).add(p.u);inA.get(t).push([p.u,a]);
    const txt=A[a]||'';if(!txt)emptyA++;else if(GENERIC.test(txt))generic++;anchorCount.set(txt,(anchorCount.get(txt)||0)+1)})});
  const sm=new Set((D.sitemap&&D.sitemap.ids)||[]);
  pg.forEach(p=>{
    p.ex=p.wc!==undefined;p.inl=inl.has(p.u)?inl.get(p.u).size:0;
    p.noidx=/noindex/i.test((p.ro||'')+' '+(p.xr||''));
    p.canOther=!!(p.can&&normC(p.can)!==normC(p.url));
    p.cls=p.s===-1?'blocked':p.s===0?'neterr':p.s>=500?'5xx':p.s>=400?'4xx':p.rd!=null?'redirect':!p.ex?'nonhtml':p.noidx?'noindex':p.canOther?'canon':'ok';
    p.idx=p.cls==='ok';p.inSm=sm.has(p.u);p.folder=folderOf(p.path);p.issues=[];
  });
  /* PageRank interne */
  const nodes=pg.filter(p=>p.ex),ix=new Map(nodes.map((p,i)=>[p.u,i])),n=nodes.length;
  if(n){let pr=new Array(n).fill(1/n);
    const out=nodes.map(p=>[...new Set((p.l||[]).map(l=>l[0]).filter(t=>ix.has(t)&&t!==p.u))].map(t=>ix.get(t)));
    for(let it=0;it<40;it++){const nx=new Array(n).fill(.15/n);let dang=0;
      out.forEach((o,i)=>{if(!o.length)dang+=pr[i];else{const s=.85*pr[i]/o.length;o.forEach(j=>{nx[j]+=s})}});
      const dd=.85*dang/n;for(let i=0;i<n;i++)nx[i]+=dd;pr=nx}
    const mx=Math.max(...pr);nodes.forEach((p,i)=>{p.pr=Math.round(100*pr[i]/mx)})}
  pg.forEach(p=>{if(p.pr==null)p.pr=0});
  const R=RP(D.robots&&D.robots.t);const rOk=!!(D.robots&&D.robots.s===200&&D.robots.t);
  const hd=(home&&home.h)||{};
  const M={D,pg,byU,home,inl,inA,anchorCount,links,nfl,emptyA,generic,sm,R,rOk,hd,checks:[],
    origin:D.origin,host:(()=>{try{return new URL(D.origin).hostname}catch(e){return D.origin}})()};
  M.I=pg.filter(p=>p.idx);M.H=pg.filter(p=>p.ex);M.C=pg.filter(p=>p.s!==-1);
  M.notCrawled=U.length-pg.length;
  runChecks(M);score(M);
  return M;
}

/* ================= contrôles ================= */
function dupGroups(list,key){const m=new Map();list.forEach(p=>{const k=key(p);if(!k)return;if(!m.has(k))m.set(k,[]);m.get(k).push(p)});return[...m.values()].filter(g=>g.length>1)}
function runChecks(M){
  const{pg,I,H,C,byU,home,R,rOk,D,sm}=M;
  const add=o=>{o.pages=o.pages||null;M.checks.push(o);if(o.pages&&o.sev!=='info')o.pages.forEach(p=>p.issues.push(o.id))};
  const pageChk=(id,pil,sev,w,t,den,pred,why,fix)=>{const pages=den.filter(pred);add({id,pil,sev,w,t,den:den.length,pages,why,fix})};
  const siteChk=(id,pil,sev,w,t,pass,val,why,fix)=>add({id,pil,sev,w,t,site:true,pass,val,why,fix});
  const nonHome=I.filter(p=>p!==home);
  const linksTo=pred=>H.filter(p=>(p.l||[]).some(([t])=>{const q=byU.get(t);return q&&q!==p&&pred(q)}));

  /* ---- Indexabilité ---- */
  let O=null;try{O=new URL(D.origin)}catch(e){}
  siteChk('https','idx','err',3,'HTTPS',O&&O.protocol==='https:',O?O.protocol.replace(':',''):'inconnu','Sans HTTPS, Chrome affiche « non sécurisé » et Google déclasse.','Passer tout le site en HTTPS avec redirections 301.');
  pageChk('e4xx','idx','err',3,'Pages en erreur 4xx',C,p=>p.cls==='4xx','Pages introuvables : liens cassés, budget de crawl perdu, mauvaise expérience.','Rediriger en 301 vers l\'équivalent le plus proche ou corriger les liens.');
  pageChk('e5xx','idx','err',3,'Erreurs serveur et réseau',C,p=>p.cls==='5xx'||p.cls==='neterr','Le serveur ne répond pas correctement : Google ralentit le crawl.','Vérifier logs serveur, timeouts, pare-feu.');
  pageChk('l4xx','idx','err',2,'Liens internes cassés',H,p=>(p.l||[]).some(([t])=>{const q=byU.get(t);return q&&(q.cls==='4xx'||q.cls==='5xx')}),'Ces pages envoient visiteurs et robots vers des erreurs.','Corriger ou supprimer les liens (liste dans la fiche de chaque page).');
  M.checks[M.checks.length-1].targets=pg.filter(q=>(q.cls==='4xx'||q.cls==='5xx')&&q.inl>0);
  pageChk('lrd','idx','warn',2,'Liens vers des redirections',H,p=>(p.l||[]).some(([t])=>{const q=byU.get(t);return q&&q.cls==='redirect'}),'Chaque redirection ajoute un saut et dilue le signal.','Pointer directement vers l\'URL finale.');
  M.checks[M.checks.length-1].targets=pg.filter(q=>q.cls==='redirect'&&q.inl>0);
  pageChk('noidx','idx','warn',1,'Pages en noindex',H,p=>p.noidx,'Exclues de Google : à vérifier si c\'est voulu.','Retirer le noindex sur les pages qui doivent ranker.');
  pageChk('canon','idx','warn',2,'Canonical vers une autre URL',H,p=>p.canOther&&!p.noidx,'La page cède son classement à une autre URL.','Vérifier que la canonical pointe vers la bonne version.');
  pageChk('nocan','idx','warn',1,'Canonical absente',I,p=>!p.can,'Sans canonical, Google choisit seul la version de référence.','Ajouter une canonical auto-référente.');
  pageChk('blk','idx','warn',2,'Liens vers des pages bloquées par robots.txt',pg.filter(p=>p.s===-1||p.ex),p=>p.cls==='blocked'&&p.inl>0,'Google voit des liens vers des pages qu\'il n\'a pas le droit de lire.','Ajouter rel="nofollow" ou retirer ces liens si ces pages sont privées.');
  pageChk('deep','idx','warn',2,'Pages profondes (4 clics ou plus)',I,p=>p.d!=null&&p.d>=4,'Plus une page est loin de l\'accueil, moins elle est crawlée et moins elle pèse.','Remonter ces pages : maillage depuis catégories, hubs, pagination plus courte.');
  pageChk('weak','idx','warn',2,'Pages faiblement maillées (1 lien entrant ou moins)',nonHome,p=>p.inl<=1,'Peu de liens internes : peu de popularité transmise.','Ajouter des liens contextuels depuis des pages proches.');
  const smOk=!!(D.sitemap&&D.sitemap.found&&D.sitemap.found.length);
  siteChk('smx','idx','err',3,'Sitemap XML',smOk,smOk?D.sitemap.found.length+' fichier(s), '+nf(sm.size)+' URL':'Introuvable','Le sitemap aide Google à découvrir et prioriser les pages.','Générer un sitemap des pages indexables et le déclarer dans robots.txt.');
  if(smOk){
    siteChk('smdecl','idx','warn',1,'Sitemap déclaré dans robots.txt',R.sm.length>0,R.sm.length?R.sm.length+' déclaration(s)':'Non déclaré','Facilite la découverte du sitemap par tous les moteurs.','Ajouter « Sitemap: URL » dans robots.txt.');
    pageChk('smbad','idx','err',2,'URLs non indexables dans le sitemap',pg.filter(p=>p.inSm),p=>!p.idx,'Le sitemap doit lister uniquement des pages indexables en 200 : sinon Google perd confiance.','Retirer redirections, 404, noindex et pages canonicalisées du sitemap.');
    pageChk('nosm','idx','warn',2,'Pages indexables absentes du sitemap',I,p=>!p.inSm,'Pages utiles que le sitemap ne signale pas.','Ajouter ces pages au sitemap.');
    pageChk('orph','idx','warn',2,'Pages orphelines (sitemap, sans lien interne)',pg.filter(p=>p.inSm&&p.ex),p=>p.inl===0&&p!==home,'Aucun lien interne n\'y mène : elles ne reçoivent aucune popularité.'+(D.capped?' Crawl limité : certaines peuvent être liées depuis des pages non crawlées.':''),'Les relier depuis le menu, une catégorie ou un article.');
  }
  pageChk('slow','idx','warn',1,'Pages lentes à répondre (plus de 1 s)',C.filter(p=>p.ms!=null),p=>p.ms>1000,'Temps mesuré depuis ton navigateur : ordre de grandeur. Une réponse lente freine crawl et conversion.','Cache serveur, CDN, requêtes lourdes, hébergement.');
  pageChk('nfi','idx','warn',1,'Liens internes en nofollow',H,p=>(p.l||[]).some(l=>l[2]),'Le nofollow interne bloque la transmission de popularité.','Retirer le nofollow des liens internes.');
  const thr=C.filter(p=>p.s===429||p.s===403||p.s===503).length;
  if(thr)add({id:'thr',pil:'idx',sev:'info',w:0,t:'Réponses 403 / 429 / 503 pendant le crawl',site:true,pass:true,val:nf(thr)+' réponse(s)',why:'Un pare-feu ou une limite de débit a peut-être freiné le crawl : ces statuts peuvent ne pas refléter ce que voit Googlebot.',fix:'Relancer avec moins de pages, ou vérifier les règles du pare-feu.'});
  if(M.D.paramLinks)add({id:'params',pil:'idx',sev:'info',w:0,t:'Liens vers des URLs à paramètres',site:true,pass:true,val:nf(M.D.paramLinks)+' lien(s), non suivis'+(M.D.opts&&M.D.opts.params?'':' (option désactivée)'),why:'Filtres, tris, tracking : source de duplication si indexables.',fix:'Vérifier canonical / noindex sur les URLs à paramètres.'});

  /* ---- On-page ---- */
  pageChk('tmiss','onp','err',3,'Title absent',H,p=>!p.ti,'Le title est le premier signal de pertinence et le titre affiché dans Google.','Rédiger un title unique par page.');
  const td=dupGroups(I,p=>p.ti&&p.ti.toLowerCase());add({id:'tdup',pil:'onp',sev:'warn',w:2,t:'Titles dupliqués',den:I.length,pages:td.flat(),groups:td,why:'Plusieurs pages se battent sur la même requête (cannibalisation).',fix:'Différencier chaque title (produit, ville, variante).'});
  pageChk('tlen','onp','warn',1,'Title trop court ou trop long',I.filter(p=>p.ti),p=>p.ti.length<30||p.ti.length>65,'Court : potentiel inexploité. Long : tronqué dans Google.','Viser 50 à 60 caractères avec le mot-clé au début.');
  pageChk('dmiss','onp','warn',2,'Meta description absente',I,p=>!p.de,'Google génère un extrait au hasard : taux de clic moins maîtrisé.','Rédiger une meta orientée clic : bénéfice, preuve, appel à l\'action.');
  const dd=dupGroups(I,p=>p.de&&p.de.toLowerCase());add({id:'ddup',pil:'onp',sev:'warn',w:1,t:'Meta descriptions dupliquées',den:I.length,pages:dd.flat(),groups:dd,why:'Extraits identiques : aucune différenciation dans les résultats.',fix:'Une meta unique par page.'});
  pageChk('h1miss','onp','err',3,'H1 absent',I,p=>!p.n1,'Le H1 annonce le sujet de la page à Google et aux LLM.','Ajouter un H1 unique avec la requête principale.');
  pageChk('h1multi','onp','warn',1,'Plusieurs H1',I,p=>p.n1>1,'Signal de sujet dilué.','Garder un seul H1, passer les autres en H2.');
  const hd1=dupGroups(I,p=>p.h1&&p.h1[0]&&p.h1[0].toLowerCase());add({id:'h1dup',pil:'onp',sev:'warn',w:1,t:'H1 dupliqués',den:I.length,pages:hd1.flat(),groups:hd1,why:'Pages au sujet affiché identique.',fix:'Différencier les H1.'});
  pageChk('hskip','onp','warn',1,'Hiérarchie Hn cassée',I,p=>p.sk>0,'Sauts de niveau (H2 puis H4) : structure moins lisible pour les moteurs.','Respecter H2 > H3 > H4.');
  pageChk('thin','onp','warn',2,'Contenu mince (moins de 300 mots)',I,p=>p.wc<300,'Peu de texte : peu de requêtes couvertes et peu de matière citable.','Enrichir avec du contenu utile : usages, FAQ, comparatifs, preuves.');
  const dc=dupGroups(I.filter(p=>p.wc>50),p=>p.hash);add({id:'dupc',pil:'onp',sev:'err',w:2,t:'Contenu dupliqué à l\'identique',den:I.length,pages:dc.flat(),groups:dc,why:'Textes strictement identiques : Google n\'en garde qu\'une.',fix:'Réécrire, fusionner ou canonicaliser.'});
  pageChk('alt','onp','warn',1,'Images sans attribut alt',I.filter(p=>p.im>0),p=>p.na>0,'Accessibilité et SEO image perdus.','Décrire les images utiles, alt="" pour le décoratif.');
  if(home&&home.ex){siteChk('lang','onp','warn',1,'Langue déclarée',!!home.la,home.la||'Attribut lang absent','Aide moteurs et lecteurs d\'écran.','Ajouter lang="fr" sur <html>.');
    siteChk('vp','onp','err',2,'Viewport mobile',!!home.vp,home.vp?'Présent':'Absent','Sans viewport, le site n\'est pas mobile-friendly.','Ajouter la meta viewport.')}
  const gr=M.links?M.generic/M.links:0;
  siteChk('anch','onp','warn',1,'Ancres génériques',gr<.05,pct(M.generic,M.links)+' % des liens internes ('+nf(M.generic)+')','« En savoir plus », « Lire la suite » : aucun signal sémantique.','Écrire des ancres descriptives : « luminaires en laiton », pas « voir plus ».');
  siteChk('anch0','onp','warn',1,'Liens sans texte d\'ancre',M.links?M.emptyA/M.links<.02:true,nf(M.emptyA)+' lien(s) vide(s), '+pct(M.emptyA,M.links)+' %','Liens image sans alt ou icônes sans libellé : ancre vide.','Ajouter un alt à l\'image liée ou un aria-label.');

  /* ---- GEO ---- */
  if(rOk){
    const st=b=>!RA(R,'/',b)?'bloqué':R.g.some(g=>g.ua.includes(b.toLowerCase())&&g.r.some(r=>!r[0]&&r[1]))?'partiel':'autorisé';
    M.bots=BOTS.map(([b,o,c])=>({b,o,c,s:st(b)}));
    const bs=M.bots.filter(x=>x.c!=='entraînement'&&!/entraînement/.test(x.c)&&x.s==='bloqué');
    siteChk('aisearch','geo','err',3,'Bots de recherche IA',!bs.length,bs.length?'Bloqués : '+bs.map(x=>x.b).join(', '):'Autorisés','Ces robots alimentent ChatGPT, Claude et Perplexity en temps réel : bloqués, le site ne peut pas être cité.','Autoriser OAI-SearchBot, Claude-SearchBot, PerplexityBot et les agents utilisateurs.');
    const bt=M.bots.filter(x=>/entraînement/.test(x.c)&&x.s==='bloqué');
    add({id:'aitrain',pil:'geo',sev:'info',w:0,t:'Bots d\'entraînement IA',site:true,pass:true,val:(bt.length?'Bloqués : '+bt.map(x=>x.b).join(', '):'Aucun bloqué')+(R.cs.length?' · Content-Signal : '+R.cs.join(' ; '):''),why:'Choix éditorial : bloquer l\'entraînement limite la présence dans la mémoire des modèles, pas la citation en recherche IA.',fix:''});
  }else{M.bots=BOTS.map(([b,o,c])=>({b,o,c,s:'autorisé'}));siteChk('aisearch','geo','err',3,'Bots de recherche IA',true,'Pas de robots.txt : tout est autorisé','','')}
  if(/cloudflare/i.test(M.hd.server||'')||M.hd['cf-ray'])add({id:'cf',pil:'geo',sev:'info',w:0,t:'Cloudflare détecté',site:true,pass:true,val:'En-têtes Cloudflare sur la page d\'accueil',why:'Un blocage des bots IA peut être actif côté Cloudflare, invisible dans robots.txt.',fix:'Vérifier le réglage des crawlers IA dans le dashboard Cloudflare.'});
  if(home&&home.ex&&D.rendered&&D.rendered.chars>0&&D.start===home.url){const r=Math.min(1,home.tl/D.rendered.chars);
    add({id:'js',pil:'geo',sev:r<.5?'err':'warn',w:3,t:'Contenu dépendant du JavaScript',site:true,pass:r>=.8,val:Math.round(r*100)+' % du texte visible présent dans le HTML brut (page de départ)',why:'La plupart des crawlers IA n\'exécutent pas le JavaScript : ce qui manque au HTML brut leur est invisible.',fix:'Rendu serveur (SSR / pré-rendu) pour le contenu clé.'})}
  pageChk('nold','geo','warn',2,'Pages sans données structurées',I,p=>!p.ld||!p.ld.length,'Le balisage Schema.org aide moteurs et LLM à comprendre entités et offres.','Baliser par template : Product, Article, LocalBusiness, BreadcrumbList, FAQPage.');
  pageChk('ldbad','geo','warn',1,'JSON-LD invalide',H.filter(p=>p.lb>0),p=>p.bad>0,'Un JSON invalide est ignoré en entier.','Corriger la syntaxe (Rich Results Test).');
  const ENT=/^(Organization|LocalBusiness|Corporation|OnlineStore|Store|Restaurant|Hotel|ProfessionalService|MedicalBusiness|LegalService|HealthAndBeautyBusiness|AutomotiveBusiness|HomeAndConstructionBusiness)$/i;
  const ent=H.filter(p=>(p.ld||[]).some(t=>ENT.test(t)));const sa=ent.some(p=>p.sa);
  siteChk('entity','geo','warn',2,'Entité de marque déclarée',ent.length>0&&sa,!ent.length?'Pas de schéma Organization ou LocalBusiness':(sa?'Déclarée avec sameAs':'Déclarée sans sameAs'),'Les LLM relient la marque à ses profils via sameAs : base de la reconnaissance d\'entité.',!ent.length?'Déclarer Organization / LocalBusiness : nom, logo, adresse, contact, sameAs.':'Ajouter sameAs : réseaux, fiche Google, Wikidata.');
  pageChk('bc','geo','warn',1,'Fil d\'Ariane non balisé',nonHome,p=>!(p.ld||[]).some(t=>/^BreadcrumbList$/i.test(t)),'BreadcrumbList clarifie l\'arborescence pour Google et les LLM.','Ajouter le schéma BreadcrumbList.');
  add({id:'qa',pil:'geo',sev:'info',w:0,t:'Titres formulés en questions',site:true,pass:true,val:pct(I.filter(p=>p.qn>0).length,I.length)+' % des pages indexables','why':'Format question / réponse : le plus repris par les moteurs génératifs.',fix:'Formuler des H2 avec les vraies questions clients, réponse directe dessous.'});
  add({id:'struct',pil:'geo',sev:'info',w:0,t:'Listes et tableaux dans le contenu',site:true,pass:true,val:pct(I.filter(p=>p.li+p.tb>0).length,I.length)+' % des pages indexables',why:'Formats que les LLM extraient et citent facilement.',fix:''});
  add({id:'fresh',pil:'geo',sev:'info',w:0,t:'Date de mise à jour exposée',site:true,pass:true,val:pct(I.filter(p=>p.md).length,I.length)+' % des pages indexables',why:'La fraîcheur pèse dans la sélection des sources IA.',fix:'Exposer dateModified sur les contenus éditoriaux.'});
  const ll=D.llms;const llOk=ll&&ll.s===200&&!/html/i.test(ll.ct||'')&&!/^\s*</.test(ll.t||'');
  add({id:'llms',pil:'geo',sev:'info',w:0,t:'llms.txt',site:true,pass:true,val:llOk?'Présent ('+nf((ll.t||'').length)+' car. lus)':'Absent',why:'Standard proposé, adoption encore limitée, ignoré par Google.',fix:llOk?'':'Optionnel, coût faible.'});

  /* ---- Confiance ---- */
  const hay=[...new Set([...(D.anchors||[]),...D.urls.map(pathOf)])].join(' | ').toLowerCase();
  const has=re=>re.test(hay);
  siteChk('legal','eeat','err',2,'Mentions légales',has(/mentions[-_\s]?l[ée]gales|legal[-_\s]?notice|imprint|impressum/),has(/mentions[-_\s]?l[ée]gales|legal[-_\s]?notice|imprint|impressum/)?'Lien trouvé':'Aucun lien détecté','Obligation légale (LCEN) et signal de confiance.','Lien « Mentions légales » en pied de page.');
  siteChk('cgv','eeat','warn',1,'CGV / CGU',has(/\bcgv\b|\bcgu\b|conditions[-_\s]g[ée]n[ée]rales|terms/),has(/\bcgv\b|\bcgu\b|conditions[-_\s]g[ée]n[ée]rales|terms/)?'Lien trouvé':'Aucun lien détecté','Obligatoire en vente en ligne.','Publier et lier les CGV.');
  siteChk('priv','eeat','warn',1,'Politique de confidentialité',has(/confidentialit|privacy|donn[ée]es[-_\s]personnelles|rgpd/),has(/confidentialit|privacy|donn[ée]es[-_\s]personnelles|rgpd/)?'Lien trouvé':'Aucun lien détecté','RGPD et confiance.','Publier et lier la politique.');
  const tel=H.some(p=>p.tel),mail=H.some(p=>p.mail),cp=has(/contact/);
  siteChk('contact','eeat','warn',2,'Contact visible',tel||mail||cp,[tel&&'téléphone',mail&&'e-mail',cp&&'page contact'].filter(Boolean).join(', ')||'Rien détecté','Signal de confiance et chemin de conversion.','Téléphone cliquable et page contact accessibles partout.');
  siteChk('about','eeat','warn',1,'Page À propos',has(/qui[-_\s]sommes|[àa][-_\s]propos|about|notre[-_\s]histoire|l[’']?[ée]quipe/),has(/qui[-_\s]sommes|[àa][-_\s]propos|about|notre[-_\s]histoire/)?'Lien trouvé':'Aucun lien détecté','Montre qui est derrière le site : expertise, équipe, preuves.','Créer une page À propos incarnée.');
  const ext={};H.forEach(p=>{for(const d in(p.ext||{}))ext[d]=(ext[d]||0)+p.ext[d]});M.ext=ext;
  const soc=[...new Set(SOCIAL.filter(([d])=>Object.keys(ext).some(x=>x.includes(d))).map(s=>s[1]))];
  siteChk('social','eeat','warn',1,'Profils sociaux liés',soc.length>0,soc.join(', ')||'Aucun','Signal de marque réelle, à relier aussi dans sameAs.','Lier les profils officiels.');
  const ed=I.filter(p=>/\/(blog|actualites?|articles?|conseils?|guides?|magazine|news|journal)\//i.test(p.path)&&p.path.split('?')[0].split('/').filter(Boolean).length>1&&!/\/(page\/\d+|p\d+)\/?$/i.test(p.path.split('?')[0])&&!/[?&](page|p)=/i.test(p.path));
  if(ed.length)pageChk('author','eeat','warn',1,'Articles sans auteur identifié',ed,p=>!p.au,'Auteur nommé et expert : critère E-E-A-T central sur l\'éditorial.','Auteur, bio, schéma Person sur chaque article.');
  pageChk('og','eeat','warn',1,'Partage social incomplet (Open Graph)',I,p=>(p.og&3)!==3||!(p.og&4),'Aperçu pauvre quand la page est partagée.','og:title, og:description, og:image en URL absolue 1200×630.');
}

/* ================= score ================= */
function score(M){
  M.checks.forEach(c=>{
    if(c.sev==='info'){c.st='info';c.loss=0;return}
    if(c.site){c.st=c.pass?'ok':c.sev;c.pen=c.pass?0:1}
    else if(!c.den){c.st='na';c.pen=0}
    else{const sh=c.pages.length/c.den;c.share=sh;c.st=c.pages.length?c.sev:'ok';c.pen=c.pages.length?Math.max(c.sev==='err'?.35:.1,Math.min(1,sh*(c.sev==='err'?4:2))):0}
    c.loss=c.w*c.pen;
  });
  M.sc={};PILLARS.forEach(([k])=>{const xs=M.checks.filter(c=>c.pil===k&&c.st!=='info'&&c.st!=='na');const tw=xs.reduce((a,c)=>a+c.w,0);M.sc[k]=tw?Math.round(100*(1-xs.reduce((a,c)=>a+c.loss,0)/tw)):null});
  const v=Object.values(M.sc).filter(x=>x!=null);M.global=v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0;
  M.prio=M.checks.filter(c=>c.st==='err'||c.st==='warn').sort((a,b)=>b.loss-a.loss||(a.st==='err'?-1:1));
  M.checks.forEach(c=>{c.sitewide=!!(c.pages&&c.den>=10&&c.pages.length/c.den>=.8&&c.st!=='ok')});
  const major=new Set(M.checks.filter(c=>c.pages&&(c.sev==='err'||c.w>=2)&&!c.sitewide).map(c=>c.id));
  M.template=M.checks.filter(c=>c.sitewide&&c.st!=='info');
  M.pg.forEach(p=>{p.major=p.issues.filter(i=>major.has(i));p.health=['4xx','5xx','neterr'].includes(p.cls)?'critical':!p.idx?'serious':p.major.length?'warning':'good'});
}
const labelFor=g=>g>=80?'Solide':g>=60?'Correct, à consolider':g>=40?'Fragile':'Critique';
const colorFor=v=>v>=80?STATUS.good:v>=60?STATUS.warning:v>=40?STATUS.serious:STATUS.critical;

/* ================= rendu ================= */
let M=null;
function render(m){
  M=m;
  $('#app').hidden=false;
  renderVerdict();renderMap();renderIssues();renderCharts();renderExplorer();if(LG)renderLogs();
  $('#aiOut').textContent='';$('#mdOut').hidden=true;
}
function counts(){const n=s=>M.checks.filter(c=>c.st===s).length;return{ok:n('ok'),warn:n('warn'),err:n('err'),info:n('info')}}
function renderVerdict(){
  const D=M.D;
  $('#vDom').textContent=M.host+(D.demo?' · exemple fictif':'')+(D.at?' · '+new Date(D.at).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'}):'');
  $('#vScore').innerHTML=esc(M.global)+'<small>/100</small>';
  $('#vLabel').textContent=labelFor(M.global);
  const c=counts();
  $('#vCounts').innerHTML=[['ok','conformes'],['warn','à surveiller'],['err','défaillances']].map(([s,l])=>'<span><i class="dot d-'+s+'"></i>'+c[s]+' '+l+'</span>').join('');
  const ms=M.C.filter(p=>p.ms!=null).map(p=>p.ms),depths=M.I.filter(p=>p.d!=null).map(p=>p.d);
  const pIss=M.pg.filter(p=>p.health!=='good').length;
  const k=[[nf(M.pg.length),'pages crawlées',(D.capped?'limite atteinte':'crawl complet')+(M.notCrawled>0?' · '+nf(M.notCrawled)+' URL vues non crawlées':'')],
    [pct(M.I.length,M.pg.length)+' %','indexables',nf(M.I.length)+' sur '+nf(M.pg.length)+' URL crawlées'],
    [depths.length?Math.max(...depths):'n/a','profondeur max','médiane '+med(depths)+' clic(s)'],
    [nf(med(ms))+' ms','réponse médiane','mesurée depuis le navigateur'],
    [pct(pIss,M.pg.length)+' %','pages à corriger',nf(pIss)+' avec un problème propre à la page']];
  $('#kpis').innerHTML=k.map(x=>'<div class="kpi"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span><small>'+esc(x[2])+'</small></div>').join('');
  $('#meters').innerHTML=PILLARS.map(([k,name])=>{const v=M.sc[k];return '<a class="meter" href="#problemes" data-pil="'+k+'"><b>'+esc(name)+'</b><div class="bar"><i data-w="'+(v??0)+'" style="background:'+colorFor(v??0)+'"></i></div><span>'+(v==null?'n/a':esc(v))+'</span></a>'}).join('');
  requestAnimationFrame(()=>$$('.meter .bar i').forEach(i=>{i.style.width=i.dataset.w+'%'}));
  $('#prioList').innerHTML=M.prio.slice(0,6).map(c=>'<li><button class="plink" data-chk="'+esc(c.id)+'"><b>'+esc(c.t)+'</b>'+(c.pages?' <span class="pc">'+nf(c.pages.length)+' page'+(c.pages.length>1?'s':'')+'</span>':'')+'</button><span>'+esc(c.fix)+'</span></li>').join('')||'<li>Aucune défaillance relevée.</li>';
}

/* ---------- carte radiale ---------- */
let mapMode='health';
function renderMap(){
  const fig=$('#map'),W=fig.clientWidth,H=fig.clientHeight;if(!W||!window.d3){fig.innerHTML='<p class="mut" style="padding:20px">Carte indisponible (bibliothèque non chargée).</p>';return}
  const pg=M.pg,root=M.home;
  const tree=pg.filter(p=>p.d!=null),inTree=new Set(tree.map(p=>p.u));
  const orphans=pg.filter(p=>p.d==null);
  let h;try{h=d3.stratify().id(p=>String(p.u)).parentId(p=>p===root?null:String(inTree.has(p.pa)?p.pa:root.u))(tree)}catch(e){fig.innerHTML='<p class="mut" style="padding:20px">Structure non représentable.</p>';return}
  const maxD=d3.max(tree,p=>p.d)||1,Rr=Math.min(W,H)/2-(orphans.length?46:22);
  d3.tree().size([2*Math.PI,1]).separation((a,b)=>(a.parent===b.parent?1:2)/Math.max(1,a.depth))(h);
  const rOf=d=>d<=0?0:Rr*Math.pow(d/maxD,.72);
  h.each(n=>{n.y=rOf(n.depth)});
  const folders=roll(pg,p=>p.folder).sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]);
  const cat=dark()?CAT_D:CAT;
  const col=p=>mapMode==='health'?STATUS[p.health]:mapMode==='depth'?(p.d==null?'#8f8a83':SEQ[Math.min(SEQ.length-1,Math.round(1+p.d*(SEQ.length-2)/Math.max(1,maxD)))]):(folders.indexOf(p.folder)>=0?cat[folders.indexOf(p.folder)]:'#8f8a83');
  const rad=p=>Math.max(p.health==='good'||p.health==='warning'?2.6:3.6,2.6+Math.sqrt(p.pr)*.75);
  const pt=(a,r)=>[r*Math.cos(a-Math.PI/2),r*Math.sin(a-Math.PI/2)];
  const ink=getComputedStyle(document.documentElement).getPropertyValue('--rule').trim()||'#999';
  let s='<svg viewBox="'+(-W/2)+' '+(-H/2)+' '+W+' '+H+'" role="img" aria-label="Carte radiale du site : chaque point est une page, chaque anneau un niveau de profondeur"><g id="zg">';
  for(let d=1;d<=maxD;d++){const r=rOf(d);s+='<circle r="'+r.toFixed(1)+'" fill="none" stroke="'+ink+'" stroke-dasharray="2 4"/><text class="ring" x="4" y="'+(-r-4).toFixed(1)+'">'+d+' clic'+(d>1?'s':'')+'</text>'}
  const link=d3.linkRadial().angle(d=>d.x).radius(d=>d.y);
  h.links().forEach(l=>{s+='<path class="ln" data-t="'+l.target.data.u+'" d="'+link(l)+'"/>'});
  h.descendants().forEach(n=>{const[x,y]=pt(n.x,n.y),p=n.data;n.data._xy=[x,y];s+='<circle class="nd" data-u="'+p.u+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+rad(p).toFixed(1)+'" fill="'+col(p)+'"/>'});
  const lab=[...tree].filter(p=>p!==root).sort((a,b)=>b.pr-a.pr).slice(0,W<600?5:12);
  const boxes=[];lab.forEach(p=>{const[x,y]=p._xy||[0,0];const t=short(p.path.split('?')[0].replace(/\/$/,'')||'/',22);const bw=t.length*6.6,bx=x>=0?x+9:x-9-bw;if(boxes.some(b=>bx<b[0]+b[2]&&bx+bw>b[0]&&Math.abs(y-b[1])<15))return;boxes.push([bx,y,bw]);s+='<text class="lab" x="'+(x+(x>=0?9:-9)).toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="'+(x>=0?'start':'end')+'">'+esc(t)+'</text>'});
  s+='<text class="lab root" x="0" y="'+(-rad(root)-8).toFixed(1)+'" text-anchor="middle">Départ</text>';
  if(orphans.length){const ro=Rr+30;s+='<circle r="'+ro+'" fill="none" stroke="'+STATUS.serious+'" stroke-opacity=".45" stroke-dasharray="1 5"/><text class="ring" x="4" y="'+(-ro-5)+'">'+(W<600?'Sitemap seul : ':'Hors maillage (sitemap seul) : ')+orphans.length+'</text>';
    orphans.forEach((p,i)=>{const[x,y]=pt(2*Math.PI*(i+.5)/orphans.length,ro);p._xy=[x,y];s+='<circle class="nd orph" data-u="'+p.u+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+Math.max(3.5,rad(p)).toFixed(1)+'" fill="'+col(p)+'"/>'})}
  s+='</g></svg>';fig.innerHTML=s;
  const svg=d3.select(fig).select('svg'),g=svg.select('#zg');
  const zoom=d3.zoom().scaleExtent([.7,8]).filter(e=>e.type!=='wheel'||e.ctrlKey||e.metaKey).on('zoom',e=>g.attr('transform',e.transform));
  svg.call(zoom);fig._zoom=[svg,zoom];
  const byNode=new Map(h.descendants().map(n=>[n.data.u,n]));
  fig.onmouseover=e=>{const c=e.target.closest('.nd');if(!c)return;const p=M.byU.get(+c.dataset.u);
    const n=byNode.get(p.u);const anc=new Set(n?n.ancestors().map(a=>a.data.u):[]);
    fig.querySelectorAll('.ln').forEach(l=>l.classList.toggle('hi',anc.has(+l.dataset.t)));
    showTip(e,'<b>'+esc(short(p.path,70))+'</b><br>'+esc(CLS[p.cls])+(p.s>0?' · HTTP '+p.s:'')+'<br>Profondeur : '+(p.d==null?'hors maillage':p.d)+' · Liens entrants : '+p.inl+' · PageRank interne : '+p.pr+(p.issues.length?'<br>'+p.issues.length+' problème(s)':''))};
  fig.onmouseout=e=>{if(e.target.closest('.nd')){hideTip();fig.querySelectorAll('.ln.hi').forEach(l=>l.classList.remove('hi'))}};
  fig.onclick=e=>{const c=e.target.closest('.nd');if(c)openPage(+c.dataset.u)};
  /* légende */
  let lg='';
  if(mapMode==='health')lg=HEALTH.map(([k,l])=>'<span><i class="sw" style="background:'+STATUS[k]+'"></i>'+l+' ('+pg.filter(p=>p.health===k).length+')</span>').join('');
  else if(mapMode==='depth')lg='<span>Profondeur</span>'+Array.from({length:maxD+1},(_,d)=>'<span><i class="sw" style="background:'+SEQ[Math.min(SEQ.length-1,Math.round(1+d*(SEQ.length-2)/Math.max(1,maxD)))]+'"></i>'+d+'</span>').join('')+(orphans.length?'<span><i class="sw" style="background:#8f8a83"></i>hors maillage</span>':'');
  else lg=folders.map((f,i)=>'<span><i class="sw" style="background:'+cat[i]+'"></i>'+esc(short(f,22))+'</span>').join('')+'<span><i class="sw" style="background:#8f8a83"></i>autres</span>';
  $('#mapLegend').innerHTML=lg+'<span class="mut">Taille du point : PageRank interne</span>'+(mapMode==='health'&&M.template.length?'<span class="mut">Problèmes de gabarit exclus de la couleur : '+esc(M.template.map(c=>c.t.toLowerCase()).join(', '))+'</span>':'');
  $('#mapNote').textContent=nf(tree.length)+' pages placées par chemin de découverte depuis la page de départ'+(orphans.length?', '+orphans.length+' hors maillage sur l\'anneau extérieur':'')+'. Survole pour le chemin, clique pour la fiche.';
}

/* ---------- problèmes ---------- */
let issueFilter='all';
function renderIssues(){
  const f=issueFilter;
  const list=M.checks.filter(c=>f==='all'?c.st!=='na':f==='open'?(c.st==='err'||c.st==='warn'):c.pil===f);
  $('#issues').innerHTML=PILLARS.map(([k,name])=>{
    const xs=list.filter(c=>c.pil===k).sort((a,b)=>({err:0,warn:1,ok:2,info:3}[a.st]-{err:0,warn:1,ok:2,info:3}[b.st])||b.loss-a.loss);
    if(!xs.length)return'';
    return '<div class="ipil"><div class="ph"><h3>'+esc(name)+'</h3><span>'+(M.sc[k]==null?'n/a':M.sc[k]+'/100')+'</span></div>'+xs.map(c=>{
      const share=c.pages&&c.den?c.pages.length/c.den:null;
      return '<details class="iss st-'+c.st+'" data-chk="'+esc(c.id)+'"><summary><span class="badge b-'+c.st+'"><i>'+ST[c.st][1]+'</i>'+ST[c.st][0]+'</span><span class="it">'+esc(c.t)+(c.sitewide?' <span class="tag">gabarit</span>':'')+'</span>'+
        (c.pages?'<span class="ic">'+nf(c.pages.length)+' / '+nf(c.den)+'</span><span class="ib"><i style="width:'+(share*100).toFixed(1)+'%;background:'+(c.st==='err'?STATUS.critical:c.st==='warn'?STATUS.warning:STATUS.good)+'"></i></span>':'<span class="iv">'+esc(c.val||'')+'</span>')+'</summary>'+
        '<div class="ibody">'+(c.why?'<p><b>Pourquoi :</b> '+esc(c.why)+'</p>':'')+(c.fix&&c.st!=='ok'?'<p><b>Action :</b> '+esc(c.fix)+'</p>':'')+(c.pages&&c.val?'<p>'+esc(c.val)+'</p>':'')+(c.sitewide?'<p class="tw">Touche '+pct(c.pages.length,c.den)+' % des pages : la cause est dans un gabarit commun (menu, pied de page, template). Une seule correction règle tout.</p>':'')+
        (c.targets&&c.targets.length&&c.st!=='ok'?'<p><b>URL cibles :</b></p><div class="urls">'+c.targets.slice(0,20).map(q=>'<span class="lk">'+urlBtn(q)+' <span class="mut small">'+esc(CLS[q.cls])+(q.rd!=null&&typeof q.rd==='number'?' vers '+esc(pathOf(M.D.urls[q.rd])):'')+', liée depuis '+q.inl+' page'+(q.inl>1?'s':'')+'</span></span>').join('')+'</div><p><b>Pages qui contiennent ces liens :</b></p>':'')+
        (c.groups&&c.groups.length?'<div class="groups">'+c.groups.slice(0,8).map(g=>'<div class="grp"><b>« '+esc(short(c.id==='dupc'?(g[0].ti||'texte identique'):c.id==='tdup'?g[0].ti:c.id==='ddup'?g[0].de:g[0].h1[0],90))+' »</b> · '+g.length+' pages<div>'+g.slice(0,6).map(urlBtn).join('')+'</div></div>').join('')+'</div>'
        :c.pages&&c.pages.length?'<div class="urls">'+c.pages.slice(0,c.sitewide?12:40).map(urlBtn).join('')+(c.pages.length>(c.sitewide?12:40)?'<span class="mut small">+ '+(c.pages.length-(c.sitewide?12:40))+' autres (voir l\'explorateur)</span>':'')+'</div>':'')+'</div></details>'}).join('')+'</div>'}).join('');
}
function openIssue(id){
  let d=document.querySelector('details.iss[data-chk="'+id+'"]');
  if(!d){issueFilter='all';$$('#issueF button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f==='all'));renderIssues();d=document.querySelector('details.iss[data-chk="'+id+'"]')}
  if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'center'})}
}
const urlBtn=p=>'<button class="u" data-u="'+p.u+'" title="'+esc(p.url)+'">'+esc(short(p.path,64))+'</button>';

/* ---------- graphiques ---------- */
function rows(items,max,opt={}){return items.map(it=>'<div class="hrow" data-tip="'+esc(it.tip||it.l+' : '+nf(it.v))+'"><span class="hl">'+esc(it.l)+'</span><span class="hb"><i style="width:'+(max?(100*it.v/max):0).toFixed(1)+'%;background:'+(it.c||'var(--s1)')+'"></i></span><span class="hv">'+esc(opt.fmt?opt.fmt(it.v):nf(it.v))+'</span></div>').join('')}
function stack(segs,total){return '<div class="stk">'+segs.filter(s=>s.v>0).map(s=>'<i style="flex:'+s.v+';background:'+s.c+'" data-tip="'+esc(s.l+' : '+nf(s.v)+' ('+pct(s.v,total)+' %)')+'"></i>').join('')+'</div><div class="lg">'+segs.filter(s=>s.v>0).map(s=>'<span><i class="sw" style="background:'+s.c+'"></i>'+esc(s.l)+' '+nf(s.v)+'</span>').join('')+'</div>'}
function renderCharts(){
  const pg=M.pg,I=M.I;
  /* indexabilité */
  const byC=CLS_ORDER.map(k=>({l:CLS[k],v:pg.filter(p=>p.cls===k).length,c:CLS_COL[k]}));
  $('#cIdx').innerHTML='<p class="big">'+pct(M.I.length,pg.length)+' %<small> des URL crawlées sont indexables</small></p>'+stack(byC,pg.length);
  /* profondeur */
  const ds=[...new Set(pg.filter(p=>p.d!=null).map(p=>p.d))].sort((a,b)=>a-b);
  const dItems=ds.map(d=>({l:d===0?'Départ':d+' clic'+(d>1?'s':''),v:pg.filter(p=>p.d===d&&p.idx).length,tip:'Profondeur '+d+' : '+pg.filter(p=>p.d===d&&p.idx).length+' indexables, '+pg.filter(p=>p.d===d&&!p.idx).length+' autres',c:d>=4?STATUS.serious:'var(--s1)'}));
  const orph=pg.filter(p=>p.d==null&&p.idx).length;if(orph)dItems.push({l:'Hors maillage',v:orph,c:STATUS.critical});
  $('#cDepth').innerHTML=rows(dItems,Math.max(1,...dItems.map(x=>x.v)))+'<p class="note2">Pages indexables par nombre de clics depuis la page de départ. Au-delà de 3 : en orange.</p>';
  /* sitemap */
  const smOk=M.D.sitemap&&M.D.sitemap.found&&M.D.sitemap.found.length;
  if(!smOk)$('#cSm').innerHTML='<p class="big crit">Aucun sitemap</p><p class="mut">Testé : '+esc(((M.D.sitemap&&M.D.sitemap.tried)||[]).map(t=>pathOf(t[0])+' ('+t[1]+')').join(', ')||'/sitemap.xml')+'</p>';
  else{const a=I.filter(p=>p.inSm&&p.inl>0).length,b=pg.filter(p=>p.inSm&&p.ex&&p.inl===0&&p!==M.home).length,c=I.filter(p=>!p.inSm).length,d=pg.filter(p=>p.inSm&&!p.idx).length;
    const notChecked=M.sm.size-pg.filter(p=>p.inSm).length;
    $('#cSm').innerHTML='<p class="big">'+nf(M.sm.size)+'<small> URL dans le sitemap</small></p>'+stack([{l:'Sitemap et maillage',v:a,c:STATUS.good},{l:'Orphelines',v:b,c:STATUS.serious},{l:'Non indexables dans le sitemap',v:d,c:STATUS.critical},{l:'Indexables hors sitemap',v:c,c:STATUS.warning}],a+b+c+d)+(notChecked>0?'<p class="note2">'+nf(notChecked)+' URL du sitemap non contrôlées (limite de pages).</p>':'')}
  /* contenu */
  const bins=[[0,100],[100,300],[300,600],[600,1000],[1000,2000],[2000,1e9]];
  const wItems=bins.map(([a,b])=>({l:b>1e8?a+'+':a+'-'+b,v:I.filter(p=>p.wc>=a&&p.wc<b).length,c:a<300?STATUS.warning:'var(--s1)'}));
  $('#cWords').innerHTML='<p class="big">'+nf(med(I.map(p=>p.wc)))+'<small> mots médians par page indexable</small></p>'+rows(wItems,Math.max(1,...wItems.map(x=>x.v)))+'<p class="note2">Moins de 300 mots : contenu mince (jaune).</p>';
  /* temps */
  const tb=[[0,200],[200,500],[500,1000],[1000,2000],[2000,1e9]];const T=M.C.filter(p=>p.ms!=null);
  const tItems=tb.map(([a,b])=>({l:b>1e8?'2 s +':a+'-'+b+' ms',v:T.filter(p=>p.ms>=a&&p.ms<b).length,c:a>=1000?STATUS.serious:'var(--s1)'}));
  $('#cTime').innerHTML='<p class="big">'+nf(med(T.map(p=>p.ms)))+' ms<small> médiane</small></p>'+rows(tItems,Math.max(1,...tItems.map(x=>x.v)))+'<p class="note2">Temps de réponse complet mesuré depuis ton navigateur : comparer entre pages, pas avec CrUX.</p>';
  /* bots IA */
  $('#cBots').innerHTML='<div class="scroll"><table class="bots"><thead><tr><th>Robot</th><th>Usage</th><th>Accès</th></tr></thead><tbody>'+M.bots.map(b=>'<tr><td><b>'+esc(b.b)+'</b> <span class="mut small">'+esc(b.o)+'</span></td><td>'+esc(b.c)+'</td><td><span class="badge '+(b.s==='bloqué'?(/entraînement/.test(b.c)?'b-info':'b-err'):b.s==='partiel'?'b-warn':'b-ok')+'"><i>'+(b.s==='bloqué'?'✕':b.s==='partiel'?'!':'✓')+'</i>'+esc(b.s)+'</span></td></tr>').join('')+'</tbody></table></div>'+(M.rOk?'':'<p class="note2">Pas de robots.txt lisible : tout est autorisé par défaut.</p>');
  /* données structurées */
  const fol=roll(I,p=>p.folder).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
  const tc=new Map();I.forEach(p=>(p.ld||[]).forEach(t=>tc.set(t,(tc.get(t)||0)+1)));
  const types=[...tc].sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]);
  const cell=(ps,f)=>{const v=ps.length?ps.filter(f).length/ps.length:0;const i=Math.min(SEQ.length-1,Math.floor(v*SEQ.length));return '<td class="hm" style="background:'+(v?SEQ[i]:'transparent')+';color:'+(i>=3&&v?'#fff':'inherit')+'" data-tip="'+esc(pct(v*100,100)+' %')+'">'+(v?Math.round(v*100):'·')+'</td>'};
  $('#cLd').innerHTML=types.length?'<div class="scroll"><table class="heat"><thead><tr><th>Dossier</th>'+types.map(t=>'<th>'+esc(short(t,16))+'</th>').join('')+'<th>Aucun</th></tr></thead><tbody>'+fol.map(f=>{const ps=I.filter(p=>p.folder===f);return '<tr><td><b>'+esc(short(f,20))+'</b> <span class="mut small">'+ps.length+'</span></td>'+types.map(t=>cell(ps,p=>(p.ld||[]).includes(t))).join('')+cell(ps,p=>!(p.ld||[]).length).replace('class="hm"','class="hm none"')+'</tr>'}).join('')+'</tbody></table></div><p class="note2">% des pages indexables du dossier portant le type. Colonne « Aucun » : pages sans balisage.</p>':'<p class="big crit">Aucune donnée structurée</p><p class="mut">Aucune page indexable ne porte de JSON-LD ou de microdonnées.</p>';
  /* PageRank */
  const top=[...M.H].sort((a,b)=>b.pr-a.pr).slice(0,12);
  $('#cPr').innerHTML='<div class="scroll"><table class="prt"><thead><tr><th>Page</th><th>PR</th><th>Liens entrants</th><th>Prof.</th></tr></thead><tbody>'+top.map(p=>'<tr><td>'+urlBtn(p)+'</td><td class="num"><span class="mini"><i style="width:'+p.pr+'%"></i></span>'+p.pr+'</td><td class="num">'+nf(p.inl)+'</td><td class="num">'+(p.d??'·')+'</td></tr>').join('')+'</tbody></table></div><p class="note2">PageRank interne calculé sur les liens crawlés, 100 = page la plus forte. Les pages business doivent être en haut.</p>';
  /* ancres */
  const an=[...M.anchorCount].filter(a=>a[0]).sort((a,b)=>b[1]-a[1]).slice(0,12);
  $('#cAnch').innerHTML='<p class="big">'+pct(M.generic,M.links)+' %<small> d\'ancres génériques</small></p>'+rows(an.map(([t,v])=>({l:short(t,34),v,c:GENERIC.test(t)?STATUS.warning:'var(--s1)',tip:'« '+t+' » : '+nf(v)+' liens'+(GENERIC.test(t)?' (générique)':'')})),Math.max(1,...an.map(a=>a[1])))+'<p class="note2">Occurrences d\'ancres sur les liens internes. Génériques en jaune.</p>';
  /* arborescence */
  drawTreemap();
}
function drawTreemap(){
  const fig=$('#tm'),W=fig.clientWidth,H=fig.clientHeight;if(!W||!window.d3)return;
  const pg=M.pg.filter(p=>p.s!==-1);
  const seg=p=>{const s=p.path.split('?')[0].split('/').filter(Boolean);return s.length>1||(s.length===1&&p.path.split('?')[0].endsWith('/'))?s[0]:'(racine)'};
  const seg2=p=>{const s=p.path.split('?')[0].split('/').filter(Boolean);return s.length>2?s[1]:'·'};
  const r=d3.rollup(pg,v=>v,seg,seg2);
  const h=d3.hierarchy(r,([k,v])=>v instanceof Map?[...v]:null).sum(d=>Array.isArray(d[1])?d[1].length:0).sort((a,b)=>b.value-a.value);
  d3.treemap().size([W,H]).paddingOuter(3).paddingTop(20).paddingInner(2).round(true)(h);
  const ramp=['#fde9dc','#f9c7a8','#f39d6f','#e5703f','#c8371e','#8e2410'];
  let s='';
  const sev=p=>p.health==='critical'?3:p.health==='serious'?2:p.major.length?Math.min(3,p.major.length*.75):0;
  h.children&&h.children.forEach(g=>{const all=g.leaves().flatMap(l=>l.data[1]);
    s+='<div class="tg" style="left:'+g.x0+'px;top:'+g.y0+'px;width:'+(g.x1-g.x0)+'px;height:'+(g.y1-g.y0)+'px"><span>'+esc(short((g.data[0]==='(racine)'?'':'/')+g.data[0]+(g.data[0]==='(racine)'?'':'/'),Math.max(4,Math.floor((g.x1-g.x0)/8))))+' · '+all.length+'</span></div>';
    g.leaves().forEach(l=>{const ps=l.data[1],bad=ps.filter(p=>p.health!=='good').length,rt=ps.reduce((a,p)=>a+sev(p),0)/ps.length,i=Math.min(ramp.length-1,Math.floor(rt/3*ramp.length)),w=l.x1-l.x0,hh=l.y1-l.y0;
      s+='<div class="tl" style="left:'+l.x0+'px;top:'+l.y0+'px;width:'+w+'px;height:'+hh+'px;background:'+ramp[i]+';color:'+(i>=3?'#fff':'#2a1a12')+'" data-tip="'+esc('/'+g.data[0]+'/'+(l.data[0]==='·'?'':l.data[0]+'/')+' : '+ps.length+' pages, '+bad+' à corriger, gravité moyenne '+rt.toFixed(1)+' sur 3')+'" data-f="'+esc(g.data[0])+'">'+(w>46&&hh>18?esc(short(l.data[0]==='·'?'pages':l.data[0],Math.floor(w/7))):'')+'</div>'})});
  fig.innerHTML=s;
  $('#tmLegend').innerHTML='<span>Gravité moyenne</span>'+ramp.map((c,i)=>'<span><i class="sw" style="background:'+c+'"></i>'+(i/2).toFixed(1).replace('.',',')+(i===ramp.length-1?' +':'')+'</span>').join('')+'<span class="mut">0 : page saine · 1 : problème important · 2 : non indexable · 3 : erreur HTTP. Surface : nombre de pages.</span>';
}

/* ---------- explorateur ---------- */
let ex={q:'',f:'all',sort:'issues',dir:-1,n:50};
const COLS=[['path','URL'],['cls','Statut'],['d','Prof.'],['inl','Liens entrants'],['pr','PR'],['wc','Mots'],['ms','Temps'],['issues','Problèmes']];
const hasGb=()=>!!(LG&&LG.X);const cols=()=>hasGb()?[...COLS.slice(0,7),['gb','Googlebot'],COLS[7]]:COLS;
function exRows(){
  const q=ex.q.toLowerCase();
  let r=M.pg.filter(p=>(!q||p.path.toLowerCase().includes(q)||(p.ti||'').toLowerCase().includes(q))&&(ex.f==='all'||(ex.f==='idx'&&p.idx)||(ex.f==='nonidx'&&!p.idx)||(ex.f==='iss'&&p.issues.length)||(ex.f==='nosm'&&p.idx&&!p.inSm)||(ex.f==='orph'&&p.d==null)||(ex.f.startsWith('chk:')&&p.issues.includes(ex.f.slice(4)))||(ex.f==='nogb'&&hasGb()&&p.idx&&!p.gb)||(ex.f==='gbout'&&false)));
  const v=p=>ex.sort==='issues'?p.issues.length:ex.sort==='cls'?CLS_ORDER.indexOf(p.cls):ex.sort==='path'?p.path:(p[ex.sort]??-1);
  r.sort((a,b)=>{const x=v(a),y=v(b);return(x<y?-1:x>y?1:0)*ex.dir});
  return r;
}
function renderExplorer(){
  const sel=$('#exF');const keep=sel.value;
  sel.innerHTML='<option value="all">Toutes les pages</option><option value="iss">Avec problème</option><option value="idx">Indexables</option><option value="nonidx">Non indexables</option><option value="nosm">Indexables hors sitemap</option><option value="orph">Hors maillage</option>'+(hasGb()?'<option value="nogb">Jamais vue par Googlebot (logs)</option>':'')+'<optgroup label="Par problème">'+M.checks.filter(c=>c.pages&&c.pages.length&&c.st!=='ok').map(c=>'<option value="chk:'+esc(c.id)+'">'+esc(c.t)+' ('+c.pages.length+')</option>').join('')+'</optgroup>';
  if([...sel.options].some(o=>o.value===keep))sel.value=keep;
  drawExplorer();
}
function drawExplorer(){
  const r=exRows();
  $('#exHead').innerHTML='<tr>'+cols().map(([k,l])=>'<th><button data-sort="'+k+'" aria-sort="'+(ex.sort===k?(ex.dir>0?'ascending':'descending'):'none')+'">'+l+(ex.sort===k?(ex.dir>0?' ↑':' ↓'):'')+'</button></th>').join('')+'</tr>';
  $('#exBody').innerHTML=r.slice(0,ex.n).map(p=>'<tr data-u="'+p.u+'"><td class="pu"><button class="u" data-u="'+p.u+'" title="'+esc(p.url)+'">'+esc(short(p.path,80))+'</button>'+(p.ti?'<span class="small mut">'+esc(short(p.ti,90))+'</span>':'')+'</td><td><span class="cl" style="--c:'+CLS_COL[p.cls]+'">'+esc(CLS[p.cls])+'</span></td><td class="num">'+(p.d??'·')+'</td><td class="num">'+nf(p.inl)+'</td><td class="num">'+p.pr+'</td><td class="num">'+(p.ex?nf(p.wc):'·')+'</td><td class="num">'+(p.ms!=null?nf(p.ms):'·')+'</td>'+(hasGb()?'<td class="num">'+(p.idx&&!p.gb?'<b class="crit">0</b>':nf(p.gb||0))+'</td>':'')+'<td class="num">'+(p.issues.length?'<b class="crit">'+p.issues.length+'</b>':'0')+'</td></tr>').join('')||'<tr><td colspan="9" class="mut">Aucune page.</td></tr>';
  $('#exCount').textContent=nf(r.length)+' page'+(r.length>1?'s':'');
  $('#exMore').hidden=r.length<=ex.n;
}

/* ---------- fiche page ---------- */
function openPage(u){
  const p=M.byU.get(u);if(!p)return;
  const A=M.D.anchors||[];
  const row=(k,v,st)=>'<tr><th>'+esc(k)+'</th><td>'+(st?'<span class="badge b-'+st+'"><i>'+ST[st][1]+'</i></span> ':'')+v+'</td></tr>';
  const iss=M.checks.filter(c=>c.pages&&c.pages.includes(p)&&c.st!=='ok'&&c.st!=='info');
  const inA=(M.inA.get(p.u)||[]).slice(0,25);
  const out=(p.l||[]).map(([t,a])=>[M.byU.get(t),A[a]]);
  const broken=out.filter(([q])=>q&&['4xx','5xx','redirect'].includes(q.cls));
  let h='<div class="dh"><div><p class="small mut">'+esc(CLS[p.cls])+(p.s>0?' · HTTP '+p.s:'')+(p.inSm?' · dans le sitemap':'')+'</p><h2>'+esc(short(p.path,120))+'</h2><a href="'+esc(/^https?:\/\//.test(p.url)?p.url:'#')+'" target="_blank" rel="noopener" class="small">Ouvrir la page</a></div><button id="dClose" aria-label="Fermer">Fermer</button></div>';
  h+='<div class="dk">'+[['Profondeur',p.d??'hors maillage'],['Liens entrants',p.inl],['PageRank',p.pr],['Mots',p.ex?nf(p.wc):'·'],['Réponse',p.ms!=null?p.ms+' ms':'·']].map(([k,v])=>'<div><b>'+esc(v)+'</b><span>'+esc(k)+'</span></div>').join('')+'</div>';
  if(iss.length)h+='<h3>Problèmes ('+iss.length+')</h3><ul class="dl">'+iss.map(c=>'<li><span class="badge b-'+c.st+'"><i>'+ST[c.st][1]+'</i>'+ST[c.st][0]+'</span> <b>'+esc(c.t)+'</b><br><span class="mut">'+esc(c.fix)+'</span></li>').join('')+'</ul>';
  if(p.err)h+='<p class="crit">Erreur de collecte : '+esc(p.err)+'</p>';
  if(p.rd!=null)h+='<p>Redirige vers : '+(typeof p.rd==='number'?urlBtn(M.byU.get(p.rd)||{u:p.rd,path:pathOf(M.D.urls[p.rd]),url:M.D.urls[p.rd]}):esc(p.rd))+'</p>';
  if(p.ex){h+='<h3>Balises</h3><table class="dt">'+
    row('Title',p.ti?esc(p.ti)+' <span class="mut">('+p.ti.length+' car.)</span>':'<span class="crit">absent</span>',!p.ti?'err':(p.ti.length<30||p.ti.length>65)?'warn':'ok')+
    row('Meta description',p.de?esc(p.de)+' <span class="mut">('+p.de.length+' car.)</span>':'<span class="mut">absente</span>',p.de?'ok':'warn')+
    row('H1',p.n1?esc(p.h1.join(' | '))+(p.n1>1?' <span class="mut">('+p.n1+' H1)</span>':''):'<span class="crit">absent</span>',!p.n1?'err':p.n1>1?'warn':'ok')+
    row('Canonical',p.can?esc(p.can===p.url?'auto-référente':p.can):'<span class="mut">absente</span>',!p.can?'warn':p.canOther?'warn':'ok')+
    row('Robots',esc((p.ro||'·')+(p.xr?' · X-Robots-Tag : '+p.xr:'')),p.noidx?'warn':'ok')+
    row('Données structurées',p.ld&&p.ld.length?esc(p.ld.join(', ')):'<span class="mut">aucune</span>',p.ld&&p.ld.length?(p.bad?'warn':'ok'):'warn')+
    row('Images',p.im+' image(s), '+p.na+' sans alt',p.na?'warn':'ok')+
    row('GEO',p.qn+' titre(s) en question · '+p.li+' liste(s) · '+p.tb+' tableau(x)'+(p.md?' · date de mise à jour':''),null)+
    row('Open Graph',['title','description','image'].filter((_,i)=>p.og&(1<<i)).join(', ')||'aucun',(p.og&7)===7?'ok':'warn')+'</table>';
    if(p.ol&&p.ol.length)h+='<h3>Structure des titres</h3><ol class="outline">'+p.ol.map(([l,t])=>'<li style="margin-left:'+(l-1)*16+'px"><span class="hn">H'+l+'</span>'+esc(t||'(vide)')+'</li>').join('')+'</ol>';}
  if(broken.length)h+='<h3>Liens à corriger ('+broken.length+')</h3><div class="urls">'+broken.map(([q,a])=>'<span class="lk">'+urlBtn(q)+' <span class="mut small">'+esc(CLS[q.cls])+(a?' · « '+esc(short(a,30))+' »':'')+'</span></span>').join('')+'</div>';
  h+='<h3>Liens entrants ('+p.inl+')</h3>'+(inA.length?'<div class="urls">'+inA.map(([s,a])=>{const q=M.byU.get(s);return q?'<span class="lk">'+urlBtn(q)+' <span class="mut small">« '+esc(short(A[a]||'ancre vide',40))+' »</span></span>':''}).join('')+'</div>':'<p class="mut">Aucun lien interne trouvé vers cette page.</p>');
  h+='<p class="mut small">Liens sortants internes : '+out.length+'</p>';
  if(hasGb())h+='<h3>Logs serveur</h3><p>'+(p.gb?nf(p.gb)+' passage(s) de Googlebot, dernier le '+esc(p.gbLast.split('-').reverse().join('/')):'<span class="crit">Aucun passage de Googlebot sur la période</span>')+(p.ai?' · '+nf(p.ai)+' passage(s) de bots IA':'')+'</p>';
  $('#drawerIn').innerHTML=h;$('#drawer').hidden=false;$('#drawer').scrollTop=0;$('#dClose').focus();
}
function closeDrawer(){$('#drawer').hidden=true}

/* ---------- tooltip ---------- */
const tip=$('#tip');
function showTip(e,html){tip.innerHTML=html;tip.hidden=false;moveTip(e)}
function moveTip(e){const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y+h>innerHeight-8)y=e.clientY-h-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px'}
function hideTip(){tip.hidden=true}
document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-tip]');if(t)showTip(e,esc(t.dataset.tip))});
document.addEventListener('mousemove',e=>{if(!tip.hidden)moveTip(e)});
document.addEventListener('mouseout',e=>{if(e.target.closest('[data-tip]'))hideTip()});

/* ---------- exports ---------- */
function markdown(){
  let s='# Audit SEO/GEO : '+M.host+'\n\n'+(M.D.demo?'Exemple fictif.\n\n':'')+'Score global indicatif : '+M.global+'/100 ('+labelFor(M.global)+')\n\n';
  s+=PILLARS.map(([k,n])=>'- '+n+' : '+(M.sc[k]??'n/a')+'/100').join('\n')+'\n\n';
  s+='Périmètre : '+M.pg.length+' URL crawlées, '+M.I.length+' indexables'+(M.D.capped?' (crawl limité à '+M.D.opts.limit+' pages)':'')+'.\n\n## Priorités\n\n';
  s+=M.prio.slice(0,8).map((c,i)=>(i+1)+'. **'+c.t+'**'+(c.pages?' ('+c.pages.length+' page'+(c.pages.length>1?'s':'')+')':'')+' : '+c.fix).join('\n')+'\n';
  PILLARS.forEach(([k,n])=>{s+='\n## '+n+'\n\n';M.checks.filter(c=>c.pil===k&&c.st!=='na').forEach(c=>{
    s+='### '+ST[c.st][0]+' · '+c.t+(c.pages?' ('+c.pages.length+'/'+c.den+')':'')+'\n\n'+(c.val?c.val+'\n\n':'')+(c.st!=='ok'&&c.st!=='info'?(c.why?'Pourquoi : '+c.why+'\n\n':'')+(c.fix?'Action : '+c.fix+'\n\n':''):'');
    if(c.pages&&c.pages.length&&c.st!=='ok')s+=c.pages.slice(0,10).map(p=>'- '+p.url).join('\n')+(c.pages.length>10?'\n- … '+(c.pages.length-10)+' autres':'')+'\n\n'})});
  if(LG){const A=LG.A;s+='\n## Logs serveur\n\n'+nf(A.ok)+' lignes, du '+A.first+' au '+A.last+'. Googlebot : '+nf(LG.gbHits)+' passages sur '+nf(A.gb.size)+' URL. Bots IA : '+nf(LG.fam.aisearch||0)+' (recherche), '+nf(LG.fam.aitrain||0)+' (entraînement).\n\n';
    LG.find.filter(f=>f.sev!=='ok').forEach(f=>{s+='- **'+f.t+'** : '+f.v+'\n'});
    if(LG.X){s+='- **'+nf(LG.X.never.length)+' pages indexables jamais visitées par Googlebot**\n'+LG.X.never.slice(0,10).map(p=>'  - '+p.url).join('\n')+'\n';if(LG.X.outside.length)s+='- **'+nf(LG.X.outside.length)+' URL vues par Google hors du crawl**\n'+LG.X.outside.slice(0,10).map(o=>'  - '+o.p+' ('+o.s+', '+o.h+' passages)').join('\n')+'\n'}}
  return s;
}
function csv(){
  const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  return['url;statut;http;profondeur;liens_entrants;pagerank;mots;temps_ms;passages_googlebot;title;meta_description;h1;canonical;sitemap;problemes'].concat(M.pg.map(p=>[p.url,CLS[p.cls],p.s,p.d??'',p.inl,p.pr,p.wc??'',p.ms??'',hasGb()?p.gb:'',p.ti||'',p.de||'',(p.h1||[]).join(' | '),p.can||'',p.inSm?'oui':'non',p.issues.map(id=>(M.checks.find(c=>c.id===id)||{}).t).join(' | ')].map(q).join(';'))).join('\n');
}
async function copy(text,ta){
  try{await navigator.clipboard.writeText(text);return true}catch(e){}
  if(ta){ta.hidden=false;ta.value=text;ta.focus();ta.select();try{if(document.execCommand('copy'))return true}catch(e){}}
  return false;
}

/* ================= entrées ================= */
function flash(m){$('#msg').textContent=m;clearTimeout(flash.t);flash.t=setTimeout(()=>{$('#msg').textContent=''},6000)}
function load(D,quiet){try{render(model(D));if(!quiet)$('#verdict').scrollIntoView({behavior:'smooth',block:'start'})}catch(e){console.error(e);flash('Erreur d\'analyse : '+e.message)}}
function manual(html,url,rob){
  const doc=new DOMParser().parseFromString(html,'text/html');
  if(!url)url=(doc.querySelector('link[rel~="canonical" i]')||{}).href||(doc.querySelector('meta[property="og:url" i]')||{}).content||'';
  let O;try{O=new URL(url).origin}catch(e){return null}
  const e=EX(doc,url,O),L=e.L;delete e.L;const urls=[url.split('#')[0]],ix=new Map([[urls[0],0]]),anchors=[],ax=new Map();
  const id=h=>{if(!ix.has(h)){ix.set(h,urls.length);urls.push(h)}return ix.get(h)},aid=t=>{if(!ax.has(t)){ax.set(t,anchors.length);anchors.push(t)}return ax.get(t)};
  const p=Object.assign({u:0,d:0,src:'start',s:200,ct:'text/html'},e,{l:L.map(x=>[id(x[0]),aid(x[1]),x[2]])});
  return{v:2,manual:true,at:new Date().toISOString(),origin:O,start:urls[0],opts:{limit:1},capped:false,urls,anchors,pages:[p],paramLinks:0,robots:rob?{s:200,ct:'text/plain',t:rob}:{s:0,t:''},llms:null,sitemap:{found:[],ids:[],tried:[]},rendered:null,perf:null};
}
function fromText(v){
  v=v.trim();if(!v){flash('Rien à analyser : colle les données d\'abord.');return}
  if(v[0]==='{'){let o;try{o=JSON.parse(v)}catch(e){flash('JSON illisible : recopie depuis le bookmarklet ou charge le fichier .json.');return}
    if(!o||o.v!==2||!Array.isArray(o.pages)||!Array.isArray(o.urls)){flash(o&&o.v===1?'Ancien format : relance la collecte avec le nouveau favori.':'Ce JSON ne vient pas du bookmarklet.');return}
    if(!o.pages.length){flash('Aucune page collectée.');return}
    load(o);return}
  if(v[0]!=='<'){flash('Format non reconnu : JSON du bookmarklet ou HTML attendu.');return}
  const D=manual(v,$('#murl').value.trim(),$('#mrob').value.trim());
  if(!D){flash('Mode manuel : renseigne l\'URL de la page.');$('#murl').closest('details').open=true;return}
  load(D);
}
$('#go').addEventListener('click',()=>fromText($('#paste').value));
$('#file').addEventListener('change',async e=>{const f=e.target.files[0];if(f)fromText(await f.text());e.target.value=''});
$('#paste').addEventListener('dragover',e=>e.preventDefault());
$('#paste').addEventListener('drop',async e=>{const f=e.dataTransfer.files[0];if(f){e.preventDefault();fromText(await f.text())}});
$('#demo').addEventListener('click',()=>load(demoData()));

const bmCode=bookmarkletUrl(),bmTa=$('#bmCode');bmTa.value=bmCode;
bmTa.addEventListener('focus',()=>bmTa.select());bmTa.addEventListener('click',()=>bmTa.select());
$('#bmCopy').addEventListener('click',async e=>{const ok=await copy(bmCode,bmTa);e.target.textContent=ok?'Code copié':'Code sélectionné : Ctrl+C'});

/* interactions */
$('#mapModes').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;mapMode=b.dataset.m;$$('#mapModes button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderMap()});
$('#mapZoom').addEventListener('click',e=>{const b=e.target.closest('button[data-z]');const z=$('#map')._zoom;if(!b||!z)return;const[svg,zoom]=z;if(b.dataset.z==='0')svg.transition().call(zoom.transform,d3.zoomIdentity);else svg.transition().call(zoom.scaleBy,b.dataset.z==='+'?1.5:1/1.5)});
$('#issueF').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;issueFilter=b.dataset.f;$$('#issueF button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderIssues()});
$('#exQ').addEventListener('input',e=>{ex.q=e.target.value;ex.n=50;drawExplorer()});
$('#exF').addEventListener('change',e=>{ex.f=e.target.value;ex.n=50;drawExplorer()});
$('#exHead').addEventListener('click',e=>{const b=e.target.closest('button[data-sort]');if(!b)return;const k=b.dataset.sort;ex.dir=ex.sort===k?-ex.dir:(k==='path'||k==='cls'?1:-1);ex.sort=k;drawExplorer()});
$('#exMore').addEventListener('click',()=>{ex.n+=100;drawExplorer()});
document.addEventListener('click',e=>{
  const u=e.target.closest('button.u');if(u){openPage(+u.dataset.u);return}
  const pl=e.target.closest('.plink');if(pl){openIssue(pl.dataset.chk);return}
  const mt=e.target.closest('.meter');if(mt){e.preventDefault();issueFilter=mt.dataset.pil;$$('#issueF button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===issueFilter));renderIssues();$('#problemes').scrollIntoView({behavior:'smooth'});return}
  const tl=e.target.closest('.tl');if(tl){ex.q='/'+tl.dataset.f;$('#exQ').value=ex.q;ex.f='all';$('#exF').value='all';drawExplorer();$('#pages').scrollIntoView({behavior:'smooth'});return}
  if(e.target.id==='dClose'||e.target.id==='drawerBg')closeDrawer();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#drawer').hidden)closeDrawer()});
$('#copyMd').addEventListener('click',async e=>{if(!M)return;const ok=await copy(markdown(),$('#mdOut'));e.target.textContent=ok?'Rapport copié':'Sélectionné : Ctrl+C';setTimeout(()=>{e.target.textContent='Copier le rapport (Markdown)'},3500)});
$('#copyCsv').addEventListener('click',async e=>{if(!M)return;const ok=await copy(csv(),$('#mdOut'));e.target.textContent=ok?'CSV copié':'Sélectionné : Ctrl+C';setTimeout(()=>{e.target.textContent='Copier les pages (CSV)'},3500)});
let rT;const ro=new ResizeObserver(()=>{clearTimeout(rT);rT=setTimeout(()=>{if(M){renderMap();drawTreemap()}},150)});ro.observe($('#map'));ro.observe($('#tm'));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(M)renderMap()});

/* ---------- synthèse Claude ---------- */
let sample=null,ctrl=null;
(async()=>{try{if(window.claude&&window.claude.use)sample=await window.claude.use('sample')}catch(e){sample=null}if(sample){$('#aiBtn').hidden=false;$('#aiNote').hidden=false}})();
$('#aiBtn').addEventListener('click',async()=>{
  if(!sample||!M)return;if(ctrl)ctrl.abort();ctrl=new AbortController();
  const out=$('#aiOut');out.textContent='Rédaction en cours';
  const facts={site:M.host,pages_crawlees:M.pg.length,indexables:M.I.length,score:M.global,piliers:Object.fromEntries(PILLARS.map(([k,n])=>[n,M.sc[k]])),
    logs:LG?{googlebot_passages:LG.gbHits,constats:LG.find.filter(f=>f.sev!=='ok').map(f=>f.t),jamais_vues_par_google:LG.X?LG.X.never.length:null}:null,
    problemes:M.prio.slice(0,12).map(c=>({probleme:c.t,statut:ST[c.st][0],pages:c.pages?c.pages.length+'/'+c.den:null,constat:c.val||null,action:c.fix}))};
  const prompt='Tu es consultant SEO/GEO senior. Rédige en français une synthèse destinée au client à partir UNIQUEMENT des constats JSON ci-dessous. Structure : une phrase de verdict ; puis « Priorités » avec 3 actions classées par impact business, une ligne chacune, en citant le nombre de pages concernées ; puis un quick win réalisable en une journée ; puis une phrase sur la visibilité dans les moteurs IA. 160 mots maximum. N\'invente aucun chiffre, outil ou constat absent du JSON. N\'utilise pas de tiret long. Pas de markdown.\n\n'+JSON.stringify(facts);
  try{const r=await sample(prompt,{signal:ctrl.signal,modelTier:'default',onText:({text})=>{out.textContent=text}});out.textContent=r.text}
  catch(e){if(e&&e.name==='AbortError')return;out.textContent=e&&e.code==='not_granted'?'Synthèse non autorisée.':e&&e.code==='rate_limited'?'Limite atteinte, réessaie dans un moment.':'Synthèse indisponible.';if(e&&e.code==='not_granted')$('#aiBtn').hidden=true}
});

/* ================= exemple fictif ================= */
function demoData(){
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const ri=(a,b)=>Math.round(a+rnd()*(b-a));
  const O='https://www.maison-exemple.fr',urls=[],ix=new Map(),anchors=[],ax=new Map();
  const id=p=>{const h=O+p;if(!ix.has(h)){ix.set(h,urls.length);urls.push(h)}return ix.get(h)};
  const aid=t=>{if(!ax.has(t)){ax.set(t,anchors.length);anchors.push(t)}return ax.get(t)};
  id('/');
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const cats=['luminaires','textile','cuisine','decoration','mobilier'];
  const S=new Map();
  const nav=[['/','Accueil'],...cats.map(c=>['/categorie/'+c+'/',cap(c)]),['/blog/','Blog'],['/compte/','Mon compte'],['/soldes/','Soldes']];
  const foot=[['/mentions-legales','Mentions légales'],['/cgv','CGV'],['/confidentialite','Confidentialité'],['/contact','Contact'],['/a-propos','À propos'],['/faq','FAQ']];
  const page=(path,o)=>{S.set(path,Object.assign({links:[...nav,...foot]},o))};
  const base=(t,o)=>Object.assign({ti:t,de:t+'. Livraison offerte dès 60 €, retours sous 30 jours, paiement en 3 fois.',h1:[t],n1:1,hc:[1,3,2,0,0,0],sk:0,ol:[[1,t],[2,'Nos engagements'],[2,'Livraison et retours'],[3,'Délais'],[2,'Avis clients']],can:null,ro:'',la:'fr',vp:1,wc:ri(420,900),im:ri(3,9),na:0,ld:['Organization','BreadcrumbList'],lb:2,bad:0,sa:0,md:0,au:0,qn:0,li:ri(1,3),tb:0,hl:0,og:3,tel:1,mail:0,ext:{'instagram.com':1,'pinterest.fr':1},ms:ri(180,520)},o);
  page('/',base('Maison Exemple : décoration et maison',{n1:2,h1:['Maison Exemple','Nouveautés'],ld:['Organization','WebSite'],wc:640,links:[...nav,['/produit/luminaires-1','Suspension laiton'],['/produit/textile-2','Plaid en lin'],['/produit/cuisine-3','Planche en chêne'],['/produit/decoration-1','Vase grès'],...cats.map(c=>['/categorie/'+c+'/','En savoir plus']),['/blog/article-1','Lire la suite'],['/blog/article-2','Lire la suite'],...foot],og:7}));
  cats.forEach(c=>{
    const prods=Array.from({length:8},(_,i)=>'/produit/'+c+'-'+(i+1));
    page('/categorie/'+c+'/',base(cap(c)+' : toute la collection',{ld:['CollectionPage','BreadcrumbList'],wc:ri(180,420),links:[...nav,...prods.map((p,i)=>[p,cap(c)+' modèle '+(i+1)]),...(c==='decoration'?[['/produit/ancien-vase','Vase ancien']]:[]),...foot]}));
    prods.forEach((p,i)=>page(p,base(c==='textile'?'Linge de maison | Maison Exemple':cap(c)+' modèle '+(i+1)+' | Maison Exemple',{
      de:c==='cuisine'&&i<6?'':'Achetez '+c+' modèle '+(i+1)+' : fabrication européenne, garantie 2 ans.',
      ld:['Product','Offer','BreadcrumbList'],lb:1,wc:c==='textile'&&i>=6?380:ri(260,520),hash:c==='textile'&&i>=6?777:undefined,
      na:c==='luminaires'?ri(1,3):0,og:11,li:2,tb:1,ms:ri(220,700),
      links:[...nav,[prods[(i+1)%8],'Voir aussi'],[prods[(i+2)%8],cap(c)+' modèle '+((i+2)%8+1)],['/categorie/'+c+'/',cap(c)],...foot]})));
  });
  const blog=Array.from({length:14},(_,i)=>'/blog/article-'+(i+1));
  const bl=(arr,nx)=>[...nav,...arr.map(p=>[p,'Lire la suite']),...(nx?[[nx,'Page suivante']]:[]),...foot];
  page('/blog/',base('Le journal de la maison',{ld:['Blog'],wc:240,links:bl(blog.slice(0,5),'/blog/page/2/')}));
  page('/blog/page/2/',base('Le journal de la maison : page 2',{ld:[],wc:220,links:bl(blog.slice(5,10),'/blog/page/3/'),ms:ri(900,1600)}));
  page('/blog/page/3/',base('Le journal de la maison : page 3',{ld:[],wc:200,links:bl(blog.slice(10),null),ms:ri(1100,1900)}));
  blog.forEach((p,i)=>page(p,base(['Comment choisir une suspension ?','Lin ou coton : que choisir ?','Entretenir le bois de cuisine','5 idées déco pour un petit salon','Quelle lumière pour une chambre ?','Les tendances déco de l\'année','Ranger une petite cuisine','Créer un coin lecture','Choisir un tapis','Déco de table','Plantes et lumière','Matières naturelles','Couleurs chaudes','Petits budgets'][i],{
    ld:i<6?['Article']:[],wc:i>10?ri(140,220):ri(700,1500),au:i%2?0:1,qn:i<5?ri(1,3):0,md:i<4?1:0,og:i<3?7:0,ms:i>9?ri(1000,2400):ri(300,800),sk:i===3?1:0,
    links:[...nav,...(i===2||i===7?[['/produit/ancien-vase','ce vase']]:[]),['/produit/'+cats[i%5]+'-1',cap(cats[i%5])+' modèle 1'],['/blog/','Retour au blog'],...foot]})));
  [['/mentions-legales','Mentions légales'],['/cgv','Conditions générales de vente'],['/confidentialite','Politique de confidentialité'],['/faq','Questions fréquentes']].forEach(([p,t])=>page(p,base(t,{ld:p==='/faq'?['FAQPage']:[],wc:p==='/faq'?820:ri(500,1400),de:'',qn:p==='/faq'?9:0,og:0})));
  page('/contact',base('Contactez-nous',{wc:120,mail:1,og:0}));
  page('/a-propos',base('Notre histoire',{n1:0,h1:[],wc:540,ld:['AboutPage'],og:0}));
  page('/promotions/',base('Promotions du moment',{wc:310,links:[...nav,...cats.map(c=>['/produit/'+c+'-4',cap(c)+' modèle 4']),...foot]}));
  ['/guide-eclairage','/collection-ete','/lookbook','/produit/luminaires-9'].forEach((p,i)=>page(p,base(['Guide de l\'éclairage','Collection été','Lookbook','Luminaires modèle 9 | Maison Exemple'][i],{wc:ri(500,1100),ld:i===3?['Product']:[]})));
  page('/merci',base('Merci pour votre commande',{ro:'noindex, follow',wc:90}));
  const special={'/produit/ancien-vase':{s:404},'/soldes/':{s:200,rd:'/promotions/'},'/compte/':{s:-1}};
  /* crawl simulé en largeur */
  const pages=[],par={},visited=new Set(['/']);let level=['/'],d=0;
  const fetchP=(p,dep,src)=>{const i=id(p),sp=special[p];
    if(sp&&sp.s===-1){pages.push({u:i,d:dep,src,s:-1,pa:par[i]});return}
    if(sp&&sp.s===404){pages.push({u:i,d:dep,src,s:404,ms:ri(90,160),ct:'text/html',pa:par[i]});return}
    if(sp&&sp.rd){const f=id(sp.rd);pages.push({u:i,d:dep,src,s:200,rd:f,ms:ri(200,400),ct:'text/html',pa:par[i]});return [sp.rd]}
    const s=S.get(p);const o=Object.assign({},s);delete o.links;
    const l=[];const seen=new Set();s.links.forEach(([h,a])=>{if(h===p||seen.has(h))return;seen.add(h);l.push([id(h),aid(a),0])});
    o.tl=o.wc*6;if(o.hash==null)o.hash=i*7919;if(o.can===null)o.can=O+p;if(i===0)o.h={server:'cloudflare','cf-ray':'0000-CDG'};
    pages.push(Object.assign({u:i,d:dep,src,s:200,ct:'text/html',kb:ri(40,160),xr:'',pa:par[i],l},o));
    return s.links.map(x=>x[0]);
  };
  while(level.length){const next=[];level.forEach(p=>{const ls=fetchP(p,d,d?'link':'start')||[];ls.forEach(h=>{if(visited.has(h))return;visited.add(h);const j=id(h);if(par[j]===undefined)par[j]=id(p);next.push(h)})});level=next;d++}
  const smList=['/',...cats.map(c=>'/categorie/'+c+'/'),...cats.flatMap(c=>Array.from({length:8},(_,i)=>'/produit/'+c+'-'+(i+1))),'/blog/',...blog.slice(0,10),'/mentions-legales','/cgv','/confidentialite','/contact','/a-propos','/faq','/guide-eclairage','/collection-ete','/lookbook','/produit/luminaires-9','/merci','/soldes/'];
  smList.filter(p=>!visited.has(p)).forEach(p=>{visited.add(p);fetchP(p,null,'sitemap')});
  return{v:2,demo:true,tool:'audit-geo',at:null,origin:O,start:O+'/',opts:{limit:150,sitemapCheck:true,params:false},stopped:false,capped:false,dur:21000,urls,anchors,pages,paramLinks:12,
    robots:{s:200,ct:'text/plain',t:'User-agent: *\nDisallow: /compte/\nDisallow: /panier\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: PerplexityBot\nDisallow: /\n\nSitemap: '+O+'/sitemap.xml'},
    llms:{s:404,ct:'text/html',t:''},sitemap:{tried:[[O+'/sitemap.xml',200]],found:[O+'/sitemap.xml'],ids:smList.map(id),checked:6},
    rendered:{chars:640*6*1.04,h1:2},perf:{ttfb:380}};
}

/* ================= LOGS SERVEUR ================= */
let LG=null;
const LFAM=[['google','Google','#257de0','#338ced'],['aisearch','IA : recherche et agents','#f47230','#e76624'],['bing','Bing','#00b894','#00a888'],['seo','Outils SEO','#f2a600','#d28e05'],['aitrain','IA : entraînement','#ee7fac','#e24d8b'],['other','Autres robots','#8f8a83','#8f8a83']];
const famCol=f=>{const x=LFAM.find(a=>a[0]===f);return x?(dark()?x[3]:x[2]):'#8f8a83'};
const famName=f=>(LFAM.find(a=>a[0]===f)||[0,f])[1];
const UAS=[[/Google-InspectionTool/i,'Google-InspectionTool','google'],[/GoogleOther/i,'GoogleOther','google'],[/AdsBot-Google/i,'AdsBot-Google','google'],[/Storebot-Google/i,'Storebot-Google','google'],[/Mediapartners-Google/i,'AdSense','google'],
  [/Googlebot-Image/i,'Googlebot Image','google'],[/Googlebot-Video/i,'Googlebot Video','google'],[/Googlebot-News/i,'Googlebot News','google'],[/Googlebot/i,null,'google'],
  [/OAI-SearchBot/i,'OAI-SearchBot','aisearch'],[/ChatGPT-User/i,'ChatGPT-User','aisearch'],[/Claude-SearchBot/i,'Claude-SearchBot','aisearch'],[/Claude-User/i,'Claude-User','aisearch'],[/Perplexity-User/i,'Perplexity-User','aisearch'],[/PerplexityBot/i,'PerplexityBot','aisearch'],
  [/GPTBot/i,'GPTBot','aitrain'],[/ClaudeBot|anthropic-ai/i,'ClaudeBot','aitrain'],[/CCBot/i,'CCBot','aitrain'],[/Bytespider/i,'Bytespider','aitrain'],[/meta-externalagent/i,'meta-externalagent','aitrain'],
  [/bingbot/i,'Bingbot','bing'],[/AhrefsBot/i,'AhrefsBot','seo'],[/SemrushBot/i,'SemrushBot','seo'],[/MJ12bot/i,'MJ12bot (Majestic)','seo'],[/DotBot/i,'DotBot (Moz)','seo'],[/Screaming Frog/i,'Screaming Frog','seo'],[/SEObserver/i,'SEObserver','seo'],
  [/Amazonbot/i,'Amazonbot','other'],[/Applebot/i,'Applebot','other'],[/bot\b|bot\/|crawler|spider|slurp|fetcher/i,null,'other']];
function classify(ua){for(const[re,n,f]of UAS){if(re.test(ua)){let name=n;if(!name){if(f==='google')name=/Mobile|Android/i.test(ua)?'Googlebot smartphone':'Googlebot ordinateur';else{const t=ua.match(/([A-Za-z][\w.-]*(?:bot|crawler|spider|slurp)[\w.-]*)/i);name=t?t[1]:'Robot non identifié'}}return[name,f]}}return null}
const MON={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
const RE_CLF=/(\S+) \S+ \S+ \[([^\]]+)\] "(?:[A-Z]+ )?([^ "]+)[^"]*" (\d{3}) \S+(?: "[^"]*" "([^"]*)")?/;
function dayOf(t){
  if(t==null||t==='')return'';
  if(typeof t==='number'||/^\d+$/.test(String(t))){let n=+t;if(n>1e17)n/=1e6;else if(n>1e14)n/=1e3;else if(n<1e11)n*=1e3;const D=new Date(n);return isNaN(D)?'':D.toISOString().slice(0,10)}
  const s=String(t);if(/^\d{4}-\d{2}-\d{2}/.test(s))return s.slice(0,10);
  if(/^\d{2}\/[A-Z][a-z]{2}\/\d{4}/.test(s))return s.slice(7,11)+'-'+(MON[s.slice(3,6)]||'01')+'-'+s.slice(0,2);
  const D=new Date(s);return isNaN(D)?'':D.toISOString().slice(0,10);
}
function parseLine(l){
  if(l[0]==='{'){let o;try{o=JSON.parse(l)}catch(e){return null}
    const pick=(...k)=>{for(const x of k){const v=x.split('.').reduce((a,b)=>a&&a[b],o);if(v!=null&&v!=='')return v}return null};
    let ua=pick('ClientRequestUserAgent','http_user_agent','user_agent','userAgent','ua','proxy.userAgent','request.userAgent','request.headers.user-agent','headers.user-agent');if(Array.isArray(ua))ua=ua[0];
    const path=pick('ClientRequestURI','ClientRequestPath','request_uri','uri','path','url','proxy.path','request.url','request.path','request.uri');
    const st=+pick('EdgeResponseStatus','OriginResponseStatus','status','statusCode','status_code','response_status','proxy.statusCode','response.status');
    if(!path||!st)return null;
    return{f:'json',ip:String(pick('ClientIP','remote_addr','ip','client_ip','clientIp','proxy.clientIp','remoteIp','request.ip')||''),day:dayOf(pick('EdgeStartTimestamp','timestamp','time','@timestamp','time_local','date','datetime')),path:String(path),s:st,ua:String(ua||'')}}
  const m=RE_CLF.exec(l);if(!m)return null;const d=m[2];
  return{f:'clf',ip:m[1],day:d.slice(7,11)+'-'+(MON[d.slice(3,6)]||'01')+'-'+d.slice(0,2),path:m[3],s:+m[4],ua:m[5]||''};
}
const isRes=p=>/\.(js|mjs|css|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|map|mp4|webm|mp3|pdf|zip|json)(\?|$)/i.test(p);
const isRob=p=>/^\/(robots\.txt|[^/?]*sitemap[^/?]*\.xml)(\?|$)/i.test(p);
const GIP=/^(66\.249\.|2001:4860:4801:)/i;
function newAgg(){return{lines:0,ok:0,bad:0,fmt:{clf:0,json:0},human:0,bots:new Map(),days:new Map(),gb:new Map(),errs:new Map(),ai:new Map(),gbSus:0,susIps:new Set(),gbMob:0,gbDesk:0,hosts:new Map(),first:'',last:'',files:[]}}
function addLine(A,l){
  if(!l)return;A.lines++;const r=parseLine(l);if(!r){if(l.trim())A.bad++;return}A.ok++;A.fmt[r.f]++;
  let path=r.path;
  if(/^https?:\/\//i.test(path)){try{const u=new URL(path);A.hosts.set(u.host,(A.hosts.get(u.host)||0)+1);path=u.pathname+u.search}catch(e){}}
  path=path.split('#')[0]||'/';
  if(r.day){if(!A.first||r.day<A.first)A.first=r.day;if(!A.last||r.day>A.last)A.last=r.day}
  const c=classify(r.ua);if(!c){A.human++;return}
  let[name,fam]=c;
  if((name==='Googlebot smartphone'||name==='Googlebot ordinateur')&&r.ip&&!GIP.test(r.ip)){A.gbSus++;if(A.susIps.size<30)A.susIps.add(r.ip);name='Googlebot ? (IP hors 66.249.*)';fam='other'}
  let b=A.bots.get(name);if(!b){b={name,fam,h:0,urls:new Set(),s:[0,0,0,0,0],last:'',ips:new Set()};A.bots.set(name,b)}
  b.h++;if(!isRob(path))b.ph=(b.ph||0)+1;if(b.urls.size<300000)b.urls.add(path);b.s[Math.max(0,Math.min(4,Math.floor(r.s/100)-1))]++;if(r.day>b.last)b.last=r.day;if(b.ips.size<5000)b.ips.add(r.ip);
  if(r.day){let d=A.days.get(r.day);if(!d){d={};A.days.set(r.day,d)}d[fam]=(d[fam]||0)+1}
  if(name==='Googlebot smartphone'||name==='Googlebot ordinateur'){
    if(name==='Googlebot smartphone')A.gbMob++;else A.gbDesk++;
    let g=A.gb.get(path);if(!g){g={h:0,s:{},last:''};A.gb.set(path,g)}g.h++;g.s[r.s]=(g.s[r.s]||0)+1;if(r.day>g.last)g.last=r.day;
  }
  if(r.s>=400){let e=A.errs.get(path);if(!e){e={h:0,s:r.s,bots:new Set()};A.errs.set(path,e)}e.h++;e.s=r.s;e.bots.add(name)}
  if(fam==='aisearch'||fam==='aitrain'){let a=A.ai.get(path);if(!a){a={h:0,bots:new Set(),s:r.s};A.ai.set(path,a)}a.h++;a.bots.add(name);a.s=r.s}
}
const tick=()=>new Promise(r=>setTimeout(r));
async function readFile(A,file,prog){
  let st=file.stream();
  if(/\.gz$/i.test(file.name)){if(!window.DecompressionStream)throw new Error('Ce navigateur ne lit pas le .gz : décompresse le fichier avant.');st=st.pipeThrough(new DecompressionStream('gzip'))}
  const rd=st.pipeThrough(new TextDecoderStream()).getReader();let buf='',n=0;
  for(;;){const{value,done}=await rd.read();if(done)break;buf+=value;const parts=buf.split('\n');buf=parts.pop();
    for(const l of parts)addLine(A,l.replace(/\r$/,''));n+=parts.length;if(n>40000){n=0;prog(A);await tick()}}
  if(buf)addLine(A,buf);A.files.push(file.name);
}
async function readText(A,t){const ls=t.split(/\r?\n/);for(let i=0;i<ls.length;i++){addLine(A,ls[i]);if(i%40000===39999)await tick()}A.files.push('texte collé')}
const domStatus=g=>{let best=0,c=-1;for(const k in g.s)if(g.s[k]>c){c=g.s[k];best=+k}return best};

function logsModel(A){
  const L={A,find:[]};
  const gbHits=A.gbMob+A.gbDesk;L.gbHits=gbHits;
  const buckets={ok:0,par:0,rd:0,err:0,res:0,rob:0};
  A.gb.forEach((g,p)=>{for(const k in g.s){const s=+k,v=g.s[k];if(isRob(p))buckets.rob+=v;else if(isRes(p))buckets.res+=v;else if(s>=400)buckets.err+=v;else if(s>=300)buckets.rd+=v;else if(p.includes('?'))buckets.par+=v;else buckets.ok+=v}});
  L.buckets=buckets;
  const fam={};A.bots.forEach(b=>{fam[b.fam]=(fam[b.fam]||0)+b.h});L.fam=fam;L.botHits=Object.values(fam).reduce((a,b)=>a+b,0);
  const F=(sev,t,v)=>L.find.push({sev,t,v});
  if(!gbHits)F('warn','Aucune visite de Googlebot dans ces logs','Vérifie que les logs couvrent tout le trafic (CDN, cache) et qu\'ils incluent le user-agent.');
  else{
    const waste=buckets.par+buckets.rd+buckets.err,bt=Object.values(buckets).reduce((x,y)=>x+y,0)||1;const wr=waste/bt;
    F(wr>.25?'err':wr>.1?'warn':'ok','Budget de crawl : '+pct(waste,bt)+' % des passages de Googlebot gaspillés',nf(buckets.err)+' sur des erreurs, '+nf(buckets.rd)+' sur des redirections, '+nf(buckets.par)+' sur des URLs à paramètres.');
    F(A.gbMob/gbHits>=.6?'ok':'info','Googlebot smartphone : '+pct(A.gbMob,gbHits)+' % des passages','Index mobile-first : la version mobile est celle que Google lit en priorité.');
    if(A.gbSus)F(A.gbSus/gbHits>.2?'warn':'info',nf(A.gbSus)+' passages « Googlebot » depuis des IP hors 66.249.*','Exclus des statistiques Googlebot. Souvent des scrapers qui se font passer pour Google : à confirmer par DNS inverse. Ex. : '+[...A.susIps].slice(0,4).join(', '));
    const e404=[...A.errs].filter(([p,e])=>e.bots.has('Googlebot smartphone')||e.bots.has('Googlebot ordinateur'));
    if(e404.length)F('err',nf(e404.length)+' URL en erreur '+(e404.length>1?'visitées':'visitée')+' par Googlebot','Rediriger en 301 les anciennes URLs qui reçoivent encore des visites.');
  }
  const pl=(n,w)=>nf(n)+' '+w+(n>1?'s':'');
  const pageHits=f=>[...A.bots.values()].filter(b=>b.fam===f&&b.ph).map(b=>[b.name,b.ph]).sort((x,y)=>y[1]-x[1]);
  const aiSl=pageHits('aisearch'),aiS=aiSl.reduce((a,x)=>a+x[1],0),aiT=fam.aitrain||0;
  F(aiS?'ok':'warn',aiS?'Bots IA de recherche actifs : '+pl(aiS,'passage')+' sur des pages':'Aucun bot IA de recherche ne lit de pages',aiS?aiSl.map(x=>x[0]+' '+nf(x[1])).join(', ')+'. Ces visites alimentent les réponses de ChatGPT, Claude, Perplexity.':'Ni OAI-SearchBot, ni Claude-SearchBot, ni PerplexityBot : vérifier robots.txt et le pare-feu.');
  const blockedOnly=[...A.bots.values()].filter(b=>(b.fam==='aisearch'||b.fam==='aitrain')&&b.urls.size>0&&[...b.urls].every(isRob));
  if(blockedOnly.length)F('info','Bots IA qui ne lisent que robots.txt : '+blockedOnly.map(b=>b.name).join(', '),'Ils respectent un blocage dans robots.txt : vérifier que c\'est voulu pour les bots de recherche.');
  if(aiT)F('info','Bots IA d\'entraînement : '+pl(aiT,'passage'),[...A.bots.values()].filter(b=>b.fam==='aitrain').map(b=>b.name+' '+nf(b.h)).join(', '));
  return L;
}
function crossLogs(L){
  if(!L||!M||(M.D.demo&&!L.demo))return null;
  M.pg.forEach(p=>{const g=L.A.gb.get(p.path);p.gb=g?g.h:0;p.gbLast=g?g.last:'';const a=L.A.ai.get(p.path);p.ai=a?a.h:0});
  const paths=new Set(M.pg.map(p=>p.path));
  const seen=M.I.filter(p=>p.gb>0);
  const X={seen:seen.length,never:M.I.filter(p=>!p.gb).sort((a,b)=>b.pr-a.pr),
    outside:[...L.A.gb].filter(([p])=>!paths.has(p)&&!isRes(p)&&!isRob(p)&&!p.includes('?')).map(([p,g])=>({p,h:g.h,s:domStatus(g)})).sort((a,b)=>b.h-a.h),
    rate:M.I.length?seen.length/M.I.length:0};
  const dd=[...new Set(M.I.filter(p=>p.d!=null).map(p=>p.d))].sort((a,b)=>a-b);
  X.byDepth=dd.map(d=>{const ps=M.I.filter(p=>p.d===d);return{d,n:ps.length,avg:ps.reduce((a,p)=>a+p.gb,0)/ps.length,seen:ps.filter(p=>p.gb).length}});
  const orph=M.I.filter(p=>p.d==null);if(orph.length)X.byDepth.push({d:'hors',n:orph.length,avg:orph.reduce((a,p)=>a+p.gb,0)/orph.length,seen:orph.filter(p=>p.gb).length});
  const hostOk=!L.A.hosts.size||[...L.A.hosts.keys()].some(h=>h.replace(/^www\./,'')===M.host.replace(/^www\./,''));
  X.mismatch=(L.gbHits>50&&X.rate<.05)||!hostOk;
  return X;
}
function renderLogs(){
  if(!LG){$('#logOut').hidden=true;return}
  const A=LG.A,X=crossLogs(LG);LG.X=X;
  $('#logOut').hidden=false;
  const days=[...A.days.keys()].sort();
  const k=[[nf(A.ok),'lignes lues',(A.bad?nf(A.bad)+' non reconnues · ':'')+(A.fmt.json&&A.fmt.clf?'formats mixtes':A.fmt.json?'JSON':'Apache / Nginx')],
    [days.length?days.length+' j':'n/a','période',A.first?A.first.split('-').reverse().join('/')+' au '+A.last.split('-').reverse().join('/'):'dates non lues'],
    [nf(LG.gbHits),'passages Googlebot',nf(A.gb.size)+' URL distinctes'],
    [nf((LG.fam.aisearch||0)+(LG.fam.aitrain||0)),'passages bots IA',nf(LG.fam.aisearch||0)+' recherche, '+nf(LG.fam.aitrain||0)+' entraînement'],
    X?[pct(X.seen,M.I.length)+' %','pages indexables vues par Google',nf(X.never.length)+' jamais visitées sur la période']:[pct(A.human,A.ok)+' %','trafic non robot','navigateurs et inconnus']];
  $('#lKpis').innerHTML=k.map(x=>'<div class="kpi"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span><small>'+esc(x[2])+'</small></div>').join('');
  const fnd=[...LG.find];
  if(X){if(X.mismatch)fnd.unshift({sev:'warn',t:'Les logs ne semblent pas correspondre au site crawlé',v:'Moins de 5 % des pages crawlées apparaissent dans les logs, ou le domaine diffère. Vérifie le fichier.'});
    if(X.never.length)fnd.push({sev:X.rate<.6?'err':'warn',t:nf(X.never.length)+' pages indexables jamais visitées par Googlebot sur la période',v:'Souvent des pages profondes ou mal maillées : Google ne les juge pas prioritaires. Voir le croisement plus bas.'});
    if(X.outside.length)fnd.push({sev:'warn',t:nf(X.outside.length)+' URL crawlées par Google mais absentes du crawl',v:'Anciennes URLs, pages orphelines ou hors limite du crawl : budget de crawl dépensé hors de ta structure (URLs à paramètres comptées à part).'});
    const deep=X.byDepth.filter(b=>typeof b.d==='number'&&b.d>=3),shallow=X.byDepth.filter(b=>typeof b.d==='number'&&b.d<=1);
    if(deep.length&&shallow.length){const a1=shallow.reduce((a,b)=>a+b.avg*b.n,0)/shallow.reduce((a,b)=>a+b.n,0),a3=deep.reduce((a,b)=>a+b.avg*b.n,0)/deep.reduce((a,b)=>a+b.n,0);
      const fx=v=>(Math.round(v*10)/10).toLocaleString('fr-FR');
      if(a1>0)fnd.push({sev:a3<a1/3?'warn':'info','t':a3?'Les pages à 3 clics ou plus sont '+fx(a1/a3)+' fois moins visitées par Googlebot que celles à 0 ou 1 clic':'Les pages à 3 clics ou plus ne sont jamais visitées par Googlebot',v:'Moyenne de passages par page indexable : '+a1.toFixed(1).replace('.',',')+' à 0-1 clic, '+a3.toFixed(1).replace('.',',')+' à 3 clics et plus. La profondeur coûte de la visibilité.'})}}
  const ord={err:0,warn:1,info:2,ok:3};fnd.sort((a,b)=>ord[a.sev]-ord[b.sev]);
  $('#lFind').innerHTML=fnd.map(f=>'<div class="lf"><span class="badge b-'+f.sev+'"><i>'+ST[f.sev][1]+'</i>'+ST[f.sev][0]+'</span><div><b>'+esc(f.t)+'</b><p>'+esc(f.v)+'</p></div></div>').join('');
  /* activité */
  let keys=days,lab=d=>d.slice(8,10)+'/'+d.slice(5,7),agg=A.days;
  if(days.length>92){agg=new Map();days.forEach(d=>{const D=new Date(d+'T00:00:00Z');D.setUTCDate(D.getUTCDate()-((D.getUTCDay()+6)%7));const w=D.toISOString().slice(0,10);const t=agg.get(w)||{};const s=A.days.get(d);for(const f in s)t[f]=(t[f]||0)+s[f];agg.set(w,t)});keys=[...agg.keys()].sort();lab=d=>'sem. '+d.slice(8,10)+'/'+d.slice(5,7)}
  const tot=d=>Object.values(agg.get(d)).reduce((a,b)=>a+b,0),mx=Math.max(1,...keys.map(tot));
  const step=Math.max(1,Math.ceil(keys.length/8));
  $('#lDays').innerHTML=keys.length?'<div class="days">'+keys.map(d=>{const v=agg.get(d);return '<div class="dc" data-tip="'+esc(lab(d)+' : '+LFAM.filter(f=>v[f[0]]).map(f=>f[1]+' '+nf(v[f[0]])).join(', '))+'">'+LFAM.filter(f=>v[f[0]]).map(f=>'<i style="height:'+(100*v[f[0]]/mx).toFixed(2)+'%;background:'+famCol(f[0])+'"></i>').join('')+'</div>'}).join('')+'</div><div class="dx">'+keys.map((d,i)=>'<span>'+(i%step===0?esc(lab(d)):'')+'</span>').join('')+'</div><div class="lgd">'+LFAM.filter(f=>LG.fam[f[0]]).map(f=>'<span><i class="sw" style="background:'+famCol(f[0])+'"></i>'+esc(f[1])+' '+nf(LG.fam[f[0]])+'</span>').join('')+'</div>':'<p class="mut">Aucune date lisible dans les logs.</p>';
  /* budget */
  const B=LG.buckets,bt=Object.values(B).reduce((a,b)=>a+b,0);
  $('#lBudget').innerHTML=bt?'<p class="big">'+pct(B.ok,bt)+' %<small> des passages de Googlebot sur des pages utiles</small></p>'+stack([{l:'Pages en 200',v:B.ok,c:STATUS.good},{l:'URLs à paramètres',v:B.par,c:STATUS.warning},{l:'Redirections',v:B.rd,c:'#8f8a83'},{l:'Erreurs 4xx/5xx',v:B.err,c:STATUS.critical},{l:'Ressources (JS, CSS, images)',v:B.res,c:'#cfc9c0'},{l:'robots.txt et sitemaps',v:B.rob,c:'#5b5750'}],bt):'<p class="mut">Pas de passage Googlebot.</p>';
  /* statuts par famille */
  const fams=LFAM.filter(f=>LG.fam[f[0]]).map(f=>{const s=[0,0,0,0,0];A.bots.forEach(b=>{if(b.fam===f[0])b.s.forEach((v,i)=>s[i]+=v)});return[f,s]});
  $('#lStatus').innerHTML=fams.map(([f,s])=>{const t=s.reduce((a,b)=>a+b,0);return '<div class="sfam"><b>'+esc(f[1])+'</b> <span class="mut small">'+nf(t)+'</span>'+stack([{l:'2xx',v:s[1],c:STATUS.good},{l:'3xx',v:s[2],c:'#8f8a83'},{l:'4xx',v:s[3],c:STATUS.critical},{l:'5xx',v:s[4],c:'#9e2425'},{l:'1xx',v:s[0],c:'#cfc9c0'}],t)+'</div>'}).join('')||'<p class="mut">Aucun robot.</p>';
  /* robots */
  const bots=[...A.bots.values()].sort((a,b)=>b.h-a.h).slice(0,30);
  $('#lBots').innerHTML='<div class="scroll"><table class="stack"><thead><tr><th>Robot</th><th>Famille</th><th class="num">Passages</th><th class="num">URL</th><th class="num">2xx</th><th class="num">3xx</th><th class="num">4xx</th><th class="num">5xx</th><th>Dernière visite</th></tr></thead><tbody>'+bots.map(b=>'<tr><td><b>'+esc(b.name)+'</b></td><td><i class="sw" style="background:'+famCol(b.fam)+'"></i>'+esc(famName(b.fam))+'</td><td class="num">'+nf(b.h)+'</td><td class="num">'+nf(b.urls.size)+'</td>'+[1,2,3,4].map(i=>'<td class="num">'+pct(b.s[i],b.h)+' %</td>').join('')+'<td>'+esc(b.last?b.last.split('-').reverse().join('/'):'·')+'</td></tr>').join('')+'</tbody></table></div>';
  /* dossiers Googlebot */
  const fol=new Map();A.gb.forEach((g,p)=>{if(isRes(p)||isRob(p))return;const f=folderOf(p);fol.set(f,(fol.get(f)||0)+g.h)});
  const fi=[...fol].sort((a,b)=>b[1]-a[1]).slice(0,10);
  $('#lFold').innerHTML=fi.length?rows(fi.map(([f,v])=>({l:short(f,22),v,tip:f+' : '+nf(v)+' passages'})),Math.max(...fi.map(x=>x[1]))):'<p class="mut">Pas de données.</p>';
  /* top urls */
  const pmap=M?new Map(M.pg.map(p=>[p.path,p])):new Map();
  const cellU=p=>pmap.has(p)?urlBtn(pmap.get(p)):'<code class="small">'+esc(short(p,60))+'</code>';
  const top=[...A.gb].filter(([p])=>!isRes(p)).sort((a,b)=>b[1].h-a[1].h).slice(0,15);
  $('#lTop').innerHTML=top.length?'<div class="scroll"><table><thead><tr><th>URL</th><th class="num">Passages</th><th class="num">Statut</th><th>Dernière</th></tr></thead><tbody>'+top.map(([p,g])=>'<tr><td>'+cellU(p)+'</td><td class="num">'+nf(g.h)+'</td><td class="num">'+domStatus(g)+'</td><td>'+esc(g.last.slice(8,10)+'/'+g.last.slice(5,7))+'</td></tr>').join('')+'</tbody></table></div>':'<p class="mut">Pas de passage Googlebot.</p>';
  const er=[...A.errs].sort((a,b)=>b[1].h-a[1].h).slice(0,15);
  $('#lErr').innerHTML=er.length?'<div class="scroll"><table><thead><tr><th>URL</th><th class="num">Statut</th><th class="num">Passages</th><th>Robots</th></tr></thead><tbody>'+er.map(([p,e])=>'<tr><td>'+cellU(p)+'</td><td class="num"><b class="crit">'+e.s+'</b></td><td class="num">'+nf(e.h)+'</td><td class="small">'+esc(short([...e.bots].join(', '),60))+'</td></tr>').join('')+'</tbody></table></div>':'<p class="mut">Aucune erreur servie aux robots.</p>';
  const ai=[...A.ai].filter(([p])=>!isRob(p)).sort((a,b)=>b[1].h-a[1].h).slice(0,15);
  $('#lAi').innerHTML=ai.length?'<div class="scroll"><table><thead><tr><th>URL</th><th class="num">Passages</th><th>Bots IA</th></tr></thead><tbody>'+ai.map(([p,a])=>'<tr><td>'+cellU(p)+'</td><td class="num">'+nf(a.h)+'</td><td class="small">'+esc([...a.bots].join(', '))+'</td></tr>').join('')+'</tbody></table></div><p class="note2">Pages que les IA lisent : ce sont elles qu\'il faut rendre citables en priorité.</p>':'<p class="mut">Aucune page lue par un bot IA (hors robots.txt).</p>';
  /* croisement */
  if(!X)$('#lCross').innerHTML='<p class="mut">Lance aussi un crawl pour croiser : pages jamais vues par Google, URLs hors structure, effet de la profondeur.</p>';
  else $('#lCross').innerHTML='<div class="x3"><div><b>'+pct(X.seen,M.I.length)+' %</b><span>des pages indexables visitées par Googlebot</span></div><div><b>'+nf(X.never.length)+'</b><span>pages indexables jamais visitées</span></div><div><b>'+nf(X.outside.length)+'</b><span>URL vues par Google hors du crawl</span></div></div>'+
    '<h4>Passages Googlebot moyens par page, selon la profondeur</h4>'+rows(X.byDepth.map(b=>({l:b.d==='hors'?'Hors maillage':b.d===0?'Départ':b.d+' clic'+(b.d>1?'s':''),v:Math.round(b.avg*10)/10,c:typeof b.d==='number'&&b.d>=3||b.d==='hors'?STATUS.serious:'var(--s1)',tip:b.n+' pages, '+b.seen+' visitées, '+b.avg.toFixed(1)+' passages en moyenne'})),Math.max(.1,...X.byDepth.map(b=>b.avg)),{fmt:v=>String(v).replace('.',',')})+
    '<div class="x2"><div><h4>Jamais visitées par Googlebot</h4><div class="urls">'+(X.never.slice(0,30).map(urlBtn).join('')||'<span class="mut">Aucune</span>')+(X.never.length>30?'<span class="mut small">+ '+(X.never.length-30)+' (filtre « Jamais vue par Googlebot » dans l\'explorateur)</span>':'')+'</div></div>'+
    '<div><h4>Vues par Google, absentes du crawl</h4>'+(X.outside.length?'<table><tbody>'+X.outside.slice(0,15).map(o=>'<tr><td><code class="small">'+esc(short(o.p,60))+'</code></td><td class="num">'+o.s+'</td><td class="num">'+nf(o.h)+'</td></tr>').join('')+'</tbody></table>':'<span class="mut">Aucune</span>')+'</div></div>';
  renderExplorer();
}
async function runLogs(files,text,demoFlag){
  const A=newAgg(),bar=$('#lProg');$('#lMsg').textContent='';bar.hidden=false;
  const prog=a=>{bar.textContent='Lecture : '+nf(a.lines)+' lignes, '+nf(a.ok-a.human)+' passages de robots'};
  try{
    if(text)await readText(A,text);
    for(const f of files||[]){prog(A);await readFile(A,f,prog)}
    if(!A.ok){$('#lMsg').textContent='Aucune ligne reconnue : formats acceptés Apache / Nginx combined, ou JSON par ligne.';bar.hidden=true;return}
    LG=logsModel(A);LG.demo=!!demoFlag;bar.hidden=true;renderLogs();$('#logOut').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){console.error(e);bar.hidden=true;$('#lMsg').textContent='Lecture impossible : '+e.message}
}
$('#lFile').addEventListener('change',e=>{const f=[...e.target.files];if(f.length)runLogs(f);e.target.value=''});
$('#lDrop').addEventListener('dragover',e=>{e.preventDefault();e.currentTarget.classList.add('over')});
$('#lDrop').addEventListener('dragleave',e=>e.currentTarget.classList.remove('over'));
$('#lDrop').addEventListener('drop',e=>{e.preventDefault();e.currentTarget.classList.remove('over');const f=[...e.dataTransfer.files];if(f.length)runLogs(f)});
$('#lGo').addEventListener('click',()=>{const t=$('#lPaste').value;if(t.trim())runLogs(null,t);else $('#lMsg').textContent='Colle des lignes de log, ou charge un fichier.'});
$('#lDemo').addEventListener('click',()=>{if(!M||!M.D.demo)load(demoData(),true);runLogs(null,demoLogs(),true)});

/* logs fictifs cohérents avec l'exemple */
function demoLogs(){
  let seed=29;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
  const UA={gm:'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',gd:'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    bing:'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',oai:'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',cgu:'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
    gpt:'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot',cb:'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    csb:'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +searchbot@anthropic.com)',ppx:'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
    cc:'CCBot/2.0 (https://commoncrawl.org/faq/)',ah:'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',sm:'Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)',
    hu:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'};
  const pg=M.pg,st=p=>p.cls==='redirect'?301:p.cls==='4xx'?404:200;
  const pages=pg.filter(p=>p.s!==-1&&!/article-1[1-4]$/.test(p.path)&&p.path!=='/merci');
  const all=pg.filter(p=>p.s!==-1);
  const out=[],D0=Date.UTC(2026,10,7);
  const line=(ip,day,path,s,ua)=>{const d=new Date(D0+day*864e5+Math.floor(rnd()*864e5));const p2=n=>String(n).padStart(2,'0');
    out.push(ip+' - - ['+p2(d.getUTCDate())+'/'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+'/'+d.getUTCFullYear()+':'+p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())+':'+p2(d.getUTCSeconds())+' +0000] "GET '+path+' HTTP/1.1" '+s+' '+Math.floor(2e3+rnd()*4e4)+' "-" "'+ua+'"')};
  const gip=()=>'66.249.'+pick(['66','68','79'])+'.'+Math.floor(rnd()*250);
  for(let day=0;day<30;day++){
    pages.forEach(p=>{const n=Math.floor(.12+(p.pr/100)*1.6+rnd()*(p.d!=null&&p.d>=4?.2:p.d===3?.95:.9));for(let i=0;i<n;i++)line(gip(),day,p.path,st(p),rnd()<.88?UA.gm:UA.gd)});
    for(let i=0;i<5;i++)line(gip(),day,'/categorie/'+pick(['textile','cuisine','luminaires'])+'/?tri='+pick(['prix','nouveautes','avis'])+'&page='+Math.ceil(rnd()*6),200,UA.gm);
    for(let i=0;i<6;i++)line(gip(),day,pick(['/assets/app.js','/assets/style.css','/img/hero.webp','/img/logo.svg']),200,UA.gm);
    line(gip(),day,'/robots.txt',200,UA.gm);line(gip(),day,'/soldes/',301,UA.gm);if(day%2===0)line(gip(),day,'/sitemap.xml',200,UA.gm);
    if(rnd()<.7)line(gip(),day,'/ancienne-boutique/vase-bleu',404,UA.gm);if(rnd()<.5)line(gip(),day,'/collection-2024/',404,UA.gm);
    for(let i=0;i<4;i++)line('185.191.171.'+Math.floor(rnd()*250),day,pick(all).path,200,UA.gm);
    for(let i=0;i<14;i++){const p=pick(pages);line('157.55.39.'+Math.floor(rnd()*250),day,p.path,st(p),UA.bing)}
    for(let i=0;i<3;i++){const p=pick(pages.filter(q=>/produit|guide|blog\/article/.test(q.path)));line('20.171.207.'+Math.floor(rnd()*250),day,p.path,st(p),UA.oai)}
    for(let i=0;i<2;i++){const p=pick(pages.filter(q=>/produit/.test(q.path)));line('23.98.142.'+Math.floor(rnd()*250),day,p.path,200,UA.cgu)}
    if(rnd()<.6){const p=pick(pages);line('160.79.104.'+Math.floor(rnd()*250),day,p.path,st(p),UA.csb)}
    line('20.171.207.'+Math.floor(rnd()*250),day,'/robots.txt',200,UA.gpt);line('44.221.181.'+Math.floor(rnd()*250),day,'/robots.txt',200,UA.ppx);line('18.97.9.'+Math.floor(rnd()*250),day,'/robots.txt',200,UA.cc);
    for(let i=0;i<7;i++){const p=pick(all);line('216.73.216.'+Math.floor(rnd()*250),day,p.path,st(p),UA.cb)}
    for(let i=0;i<16;i++){const p=pick(all);line('54.36.148.'+Math.floor(rnd()*250),day,p.path,st(p),UA.ah)}
    for(let i=0;i<8;i++){const p=pick(all);line('185.191.171.'+Math.floor(rnd()*250),day,p.path,st(p),UA.sm)}
    for(let i=0;i<120;i++){const p=pick(pages);line('92.'+Math.floor(rnd()*250)+'.'+Math.floor(rnd()*250)+'.'+Math.floor(rnd()*250),day,p.path,st(p),UA.hu)}
  }
  return out.join('\n');
}

load(demoData(),true);
}
