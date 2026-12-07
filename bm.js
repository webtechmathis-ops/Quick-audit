/* Collecte : extracteur partagé (page + bookmarklet), lecteur robots.txt, crawler bookmarklet */

/* Extrait d'un document HTML tout ce dont l'analyse a besoin. Sérialisé tel quel dans le bookmarklet : pas de dépendance externe. */
function EX(doc,url,origin){
  var q=function(s){return doc.querySelector(s)},qa=function(s){return Array.from(doc.querySelectorAll(s))};
  var at=function(s,a){var e=q(s);return e?(e.getAttribute(a)||'').trim():''};
  var T=function(x){return(x||'').replace(/\s+/g,' ').trim()};
  var b=doc.body?doc.body.cloneNode(true):doc.createElement('body');
  b.querySelectorAll('script,style,noscript,template,svg,iframe').forEach(function(e){e.remove()});
  var text=T(b.textContent),hash=0,i;
  for(i=0;i<text.length;i++)hash=(hash*31+text.charCodeAt(i))|0;
  var hc=[0,0,0,0,0,0],ol=[],prev=0,sk=0;
  qa('h1,h2,h3,h4,h5,h6').forEach(function(e){var l=+e.tagName[1];hc[l-1]++;if(prev&&l>prev+1)sk++;prev=l;if(ol.length<16)ol.push([l,T(e.textContent).slice(0,90)])});
  var QR=/\?$|^(comment|pourquoi|quel|quelle|quels|quelles|qu'|que |combien|où|quand|faut-il|est-ce|how|what|why|which|when|where)\b/i;
  var types=new Set(),sa=0,md=0,bad=0,lb=0;
  var walk=function(o){if(Array.isArray(o)){o.forEach(walk);return}if(!o||typeof o!=='object')return;if(o['@type'])[].concat(o['@type']).forEach(function(t){types.add(String(t))});if(o.sameAs)sa=1;if(o.dateModified)md=1;for(var k in o)if(k!=='@context'&&o[k]&&typeof o[k]==='object')walk(o[k])};
  qa('script[type="application/ld+json" i]').forEach(function(s){lb++;try{walk(JSON.parse(s.textContent))}catch(e){bad++}});
  qa('[itemtype]').forEach(function(e){var t=(e.getAttribute('itemtype')||'').split('/').pop();if(t)types.add(t)});
  var imgs=qa('img'),L=[],seen=new Set(),ext={},tel=0,mail=0;
  qa('a[href]').forEach(function(a){
    var raw=(a.getAttribute('href')||'').trim(),u;
    if(/^tel:/i.test(raw)){tel++;return}if(/^mailto:/i.test(raw)){mail++;return}
    try{u=new URL(raw,url)}catch(e){return}
    if(!/^https?:$/.test(u.protocol))return;u.hash='';
    if(u.origin!==origin){var d=u.hostname.replace(/^www\./,'');ext[d]=(ext[d]||0)+1;return}
    if(seen.has(u.href))return;seen.add(u.href);
    var im=a.querySelector('img[alt]');
    L.push([u.href,(T(a.textContent)||T(a.getAttribute('aria-label'))||(im?T(im.getAttribute('alt')):'')).slice(0,80),/nofollow/i.test(a.getAttribute('rel')||'')?1:0]);
  });
  var ca=at('link[rel~="canonical" i]','href'),can='';
  if(ca){try{can=new URL(ca,url).href}catch(e){can=ca}}
  var ogi=at('meta[property="og:image" i]','content');
  return{ti:T(doc.title),de:at('meta[name="description" i]','content'),h1:qa('h1').slice(0,3).map(function(e){return T(e.textContent).slice(0,120)}),n1:qa('h1').length,hc:hc,sk:sk,ol:ol,
    can:can,ro:at('meta[name="robots" i]','content'),la:at('html','lang'),vp:q('meta[name="viewport" i]')?1:0,
    wc:text?text.split(' ').length:0,tl:text.length,hash:hash,im:imgs.length,na:imgs.filter(function(x){return!x.hasAttribute('alt')}).length,
    ld:Array.from(types),lb:lb,bad:bad,sa:sa,md:(md||at('meta[property="article:modified_time" i]','content'))?1:0,
    au:(at('meta[name="author" i]','content')||q('[rel~="author" i]')||types.has('Person'))?1:0,
    qn:qa('h2,h3').filter(function(e){return QR.test(T(e.textContent))}).length,
    li:qa('ul,ol').filter(function(e){return!e.closest('nav,header,footer')}).length,tb:qa('table').length,
    hl:qa('link[rel="alternate" i][hreflang]').length,
    og:(at('meta[property="og:title" i]','content')?1:0)+(at('meta[property="og:description" i]','content')?2:0)+(/^https:\/\//i.test(ogi)?4:(ogi?8:0)),
    tel:tel,mail:mail,L:L,ext:ext};
}

/* robots.txt : groupes, sitemaps, Content-Signal */
function RP(t){
  var g=[],sm=[],cs=[],c=null,ua=false;
  String(t||'').split(/\r?\n/).forEach(function(line){
    line=line.replace(/#.*/,'').trim();if(!line)return;
    var i=line.indexOf(':');if(i<0)return;
    var k=line.slice(0,i).trim().toLowerCase(),v=line.slice(i+1).trim();
    if(k==='user-agent'){if(!c||!ua){c={ua:[],r:[]};g.push(c)}c.ua.push(v.toLowerCase());ua=true;return}
    ua=false;
    if(k==='sitemap')sm.push(v);else if(k==='content-signal')cs.push(v);
    else if((k==='allow'||k==='disallow')&&c)c.r.push([k==='allow',v]);
  });
  return{g:g,sm:sm,cs:cs};
}
/* Accès autorisé pour un robot sur un chemin : règle la plus longue, Allow gagne à égalité (RFC 9309) */
function RA(R,path,agent){
  var a=agent.toLowerCase(),gs=R.g.filter(function(x){return x.ua.indexOf(a)>=0});
  if(!gs.length)gs=R.g.filter(function(x){return x.ua.indexOf('*')>=0});
  var best=-1,allow=true;
  gs.forEach(function(x){x.r.forEach(function(r){
    var p=r[1];if(!p)return;
    var re=new RegExp('^'+p.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\\\$$/,'$'));
    if(re.test(path)&&(p.length>best||(p.length===best&&r[0]))){best=p.length;allow=r[0]}
  })});
  return allow;
}

/* Le crawler qui tourne sur le site audité */
async function BM(EX,RP,RA){
  if(window.__auditGeo)return;window.__auditGeo=1;
  var O=location.origin,START=location.href.split('#')[0];
  var host=document.createElement('div');host.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2147483647';
  var sh=host.attachShadow({mode:'open'});
  var B='font:inherit;padding:9px 14px;border:0;border-radius:6px;cursor:pointer;color:#fff;margin:0 6px 6px 0;';
  var html='<div style="font:14px/1.45 system-ui,sans-serif;background:#121110;color:#f2efe9;padding:16px;border-radius:12px;width:330px;box-shadow:0 12px 36px rgba(0,0,0,.5)">'+
    '<b style="font-size:15px">Audit SEO/GEO : collecte</b><div id="m" style="opacity:.75;margin:4px 0 12px;word-break:break-all"></div>'+
    '<div id="f"><label style="display:block;margin-bottom:8px">Pages max <select id="n" style="font:inherit;margin-left:6px"><option>50</option><option selected>150</option><option>300</option><option>500</option></select></label>'+
    '<label style="display:block;margin-bottom:6px"><input type="checkbox" id="sm" checked> Contrôler les URLs du sitemap</label>'+
    '<label style="display:block;margin-bottom:12px"><input type="checkbox" id="pa"> Suivre les URLs à paramètres</label>'+
    '<button id="go" style="'+B+'background:#c8371e">Lancer</button><button id="x" style="'+B+'background:#3b3632">Fermer</button></div>'+
    '<div id="r" hidden><div style="height:6px;background:#3b3632;border-radius:3px;overflow:hidden"><i id="b" style="display:block;height:100%;width:0;background:#c8371e"></i></div><div id="p" style="margin:8px 0 12px;font-variant-numeric:tabular-nums"></div><button id="st" style="'+B+'background:#3b3632">Arrêter</button></div>'+
    '<div id="d" hidden><button id="c" style="'+B+'background:#c8371e">Copier</button><button id="dl" style="'+B+'background:#3b3632">Télécharger .json</button><button id="x2" style="'+B+'background:#3b3632">Fermer</button><textarea readonly style="position:fixed;left:-9999px;top:0"></textarea></div></div>';
  try{sh.innerHTML=html}catch(e){try{sh.innerHTML=window.trustedTypes.createPolicy('audit-geo-'+Date.now(),{createHTML:function(x){return x}}).createHTML(html)}catch(e2){window.__auditGeo=0;alert('Ce site bloque les favoris scriptés. Utilise le mode manuel de l\'outil.');return}}
  document.body.appendChild(host);
  var $=function(i){return sh.getElementById(i)};
  $('m').textContent=O;
  var close=function(){host.remove();window.__auditGeo=0};
  $('x').onclick=close;$('x2').onclick=close;
  var stop=false;$('st').onclick=function(){stop=true;$('st').textContent='Arrêt en cours'};
  $('go').onclick=function(){run(+$('n').value,$('sm').checked,$('pa').checked)};

  async function run(LIM,CHK,PARAMS){
    $('f').hidden=true;$('r').hidden=false;
    var urls=[],ix=new Map(),anchors=[],ax=new Map(),pages=[],par={},visited=new Set(),next=[],paramLinks=0;
    var id=function(h){var i=ix.get(h);if(i===undefined){i=urls.length;ix.set(h,i);urls.push(h)}return i};
    var aid=function(t){var i=ax.get(t);if(i===undefined){i=anchors.length;ax.set(t,i);anchors.push(t)}return i};
    var SKIP=/\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|zip|rar|gz|mp4|mp3|webm|mov|css|js|json|xml|txt|woff2?|ttf|eot|docx?|xlsx?|pptx?|csv)$/i;
    var slow=0;
    var tf=function(u){var c=new AbortController(),t=setTimeout(function(){c.abort()},15000);return fetch(u,{credentials:'omit',cache:'no-store',signal:c.signal}).finally(function(){clearTimeout(t)})};
    var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
    var get=async function(u,max){try{var r=await tf(u);var t=await r.text();return{s:r.status,u:r.url,ct:r.headers.get('content-type')||'',t:t.slice(0,max||150000)}}catch(e){return{s:0,u:u,ct:'',t:'',e:String(e).slice(0,120)}}};
    var prog=function(t,f){$('p').textContent=t;if(f!=null)$('b').style.width=Math.min(100,f*100)+'%'};
    var t0=performance.now();
    prog('robots.txt, llms.txt, sitemap',0);
    var robots=await get(O+'/robots.txt'),rOk=robots.s===200&&!/html/i.test(robots.ct);
    var R=RP(rOk?robots.t:''),llms=await get(O+'/llms.txt',20000);
    var declared=R.sm.filter(function(u){try{return new URL(u).origin===O}catch(e){return false}});
    var queue=declared.length?declared.slice():[O+'/sitemap.xml',O+'/sitemap_index.xml'],smFound=[],smTried=[],smSet=new Set(),n=0;
    var locs=function(t){return(t.match(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)||[]).map(function(x){return x.replace(/<\/?loc>/gi,'').trim().replace(/&amp;/g,'&')})};
    var readSm=async function(){
      while(queue.length&&n<15&&smSet.size<5000){
        var su=queue.shift();n++;var sr=await get(su,4000000);smTried.push([su,sr.s]);
        if(sr.s!==200||!/<(urlset|sitemapindex)/i.test(sr.t))continue;
        smFound.push(su);
        if(/<sitemapindex/i.test(sr.t))locs(sr.t).forEach(function(x){queue.push(x)});
        else locs(sr.t).forEach(function(x){try{var v=new URL(x);v.hash='';if(v.origin===O&&smSet.size<5000)smSet.add(v.href)}catch(e){}});
      }
    };
    await readSm();
    if(!smFound.length&&declared.length&&declared.indexOf(O+'/sitemap.xml')<0){queue.push(O+'/sitemap.xml');await readSm()}
    var found=function(h,from){
      if(visited.has(h))return;var v;try{v=new URL(h)}catch(e){return}
      if(SKIP.test(v.pathname))return;if(v.search&&!PARAMS)return;
      visited.add(h);var j=id(h);if(par[j]===undefined)par[j]=from;next.push(h);
    };
    var fetchPage=async function(u,depth,src){
      var i=id(u),v=new URL(u);
      if(rOk&&!RA(R,v.pathname+v.search,'googlebot')){pages.push({u:i,d:depth,src:src,s:-1,pa:par[i]});return}
      var a=performance.now(),r;
      try{r=await tf(u)}catch(e){pages.push({u:i,d:depth,src:src,s:0,err:(e&&e.name==='AbortError')?'timeout 15 s':String(e).slice(0,80),pa:par[i]});return}
      if(r.status===429||r.status===503){slow++;await wait(2500)}
      var ct=r.headers.get('content-type')||'',pg={u:i,d:depth,src:src,s:r.status,ms:Math.round(performance.now()-a),ct:ct.split(';')[0],pa:par[i]};
      if(i===0){var h={};r.headers.forEach(function(val,k){h[k]=val});pg.h=h}
      if(r.redirected){var f=new URL(r.url);f.hash='';pg.rd=f.origin===O?id(f.href):f.href;if(f.origin===O)found(f.href,i)}
      if(/html/i.test(ct)&&r.status===200&&!r.redirected){
        var tx=await r.text();pg.kb=Math.round(tx.length/1024);pg.xr=r.headers.get('x-robots-tag')||'';
        var e=EX(new DOMParser().parseFromString(tx,'text/html'),r.url,O),L=e.L;delete e.L;
        for(var k in e)pg[k]=e[k];
        pg.l=L.map(function(x){if(new URL(x[0]).search)paramLinks++;return[id(x[0]),aid(x[1]),x[2]]});
        L.forEach(function(x){found(x[0],i)});
      }else{try{if(r.body)r.body.cancel()}catch(e2){}}
      pages.push(pg);
    };
    var pool=async function(list,depth,src,label){
      var k=0;await Promise.all([0,1,2,3,4].map(async function(){
        while(k<list.length&&!stop&&pages.length<LIM){var u=list[k++];if(src==='sitemap')visited.add(u);await fetchPage(u,depth,src);prog(pages.length+' / '+LIM+' pages · '+label,pages.length/LIM)}
      }));
    };
    id(START);visited.add(START);
    var level=[START],depth=0;
    while(level.length&&!stop&&pages.length<LIM){next=[];await pool(level,depth,depth?'link':'start','profondeur '+depth);level=next;depth++}
    var smChecked=0;
    if(CHK&&!stop&&pages.length<LIM){var rest=Array.from(smSet).filter(function(u){return!visited.has(u)});smChecked=Math.min(rest.length,LIM-pages.length);await pool(rest,null,'sitemap','URLs du sitemap')}
    var nav=performance.getEntriesByType('navigation')[0];
    var data={v:2,tool:'audit-geo',at:new Date().toISOString(),origin:O,start:START,opts:{limit:LIM,sitemapCheck:CHK,params:PARAMS},
      stopped:stop,capped:pages.length>=LIM,throttled:slow,dur:Math.round(performance.now()-t0),urls:urls,anchors:anchors,pages:pages,paramLinks:paramLinks,
      robots:{s:robots.s,ct:robots.ct,t:rOk?robots.t.slice(0,20000):''},
      llms:{s:llms.s,ct:llms.ct,t:(llms.t||'').slice(0,3000)},
      sitemap:{tried:smTried,found:smFound,ids:Array.from(smSet).map(id),checked:smChecked},
      rendered:{chars:((document.body&&document.body.innerText)||'').replace(/\s+/g,' ').length,h1:document.querySelectorAll('h1').length},
      perf:nav?{ttfb:Math.round(nav.responseStart)}:null};
    var json=JSON.stringify(data);
    $('r').hidden=true;$('d').hidden=false;
    $('m').textContent=pages.length+' pages collectées en '+Math.round(data.dur/1000)+' s ('+Math.round(json.length/1024)+' Ko). Copie et colle dans l\'outil, ou télécharge le fichier.';
    var ta=sh.querySelector('textarea');ta.value=json;
    $('c').onclick=async function(){var ok=false;try{await navigator.clipboard.writeText(json);ok=true}catch(e){ta.style.cssText='width:100%;height:60px;margin-top:6px';ta.select();try{ok=document.execCommand('copy')}catch(e2){}}$('c').textContent=ok?'Copié':'Sélectionne + Ctrl+C'};
    $('dl').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download='audit-'+location.hostname+'-'+data.at.slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},3000)};
  }
}

/* Code du favori */
function bookmarkletUrl(){
  var src='(function(){var EX='+EX.toString()+';var RP='+RP.toString()+';var RA='+RA.toString()+';('+BM.toString()+')(EX,RP,RA)})()';
  return'javascript:'+encodeURIComponent(src.replace(/\n\s+/g,'\n'));
}
