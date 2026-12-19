// Movocco supporting pages: search, forms, notifications, contributions,
// password reset, saved extras, offline banner. Real APIs only.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>{try{return localStorage.getItem('movocco-lang')==='fr'?'fr':'en'}catch(e){return 'en'}};
async function api(path,body){
 if(!body&&window.movCachedJSON&&(path==='/api/contributions'||path==='/api/reports'))return window.movCachedJSON(path,60000);
 const r=await fetch(path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-Movocco-Auth':'1'},body:body?JSON.stringify(body):undefined});
 const d=await r.json().catch(()=>({})); if(!r.ok) throw Object.assign(new Error(d.error||'failed'),{status:r.status}); return d;
}
function show(form,text,ok){const m=form.querySelector('.sup-msg');if(!m)return;m.textContent=text;m.className='sup-msg'+(ok?' ok':'');m.hidden=false}
// Contribution-backed forms (contact / report / suggest / accessibility / deletion)
document.querySelectorAll('form[data-kind]').forEach(form=>{
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const get=n=>{const el=form.elements[n];return el?el.value.trim():''};
  const subject=get('subject'),where=get('where'),email=get('email'),message=get('message');
  if(message.length<3&&form.id!=='deletion-form')return show(form,'Please write a little more (at least 3 characters).');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return show(form,'That email does not look right.');
  const btn=form.querySelector('button[type=submit]');btn.disabled=true;
  try{
   const me=await api('/api/auth/me');
   if(!me.user){ if(typeof requireSignIn==='function'){await requireSignIn(form);} else location.href='account.html'; return; }
   const prefix='['+form.id.replace(/-form$/,'')+'] '+(subject?subject+'. ':'')+(where?'Where: '+where+'. ':'')+(email?'Reply to: '+email+'. ':'');
   await api('/api/contributions',{kind:form.dataset.kind,message:(prefix+message).slice(0,2000)});
   form.reset();show(form,'Sent. Thank you — a person will review it. You can follow it in My Contributions.',true);
  }catch(e){show(form,e.status===503?'Sending is not available right now. Please try again later.':'Could not send. Check your connection and try again.')}
  finally{btn.disabled=false}
 });
});
// Forgot / reset password
const forgot=$('forgot-form');
if(forgot)forgot.addEventListener('submit',async ev=>{ev.preventDefault();const email=forgot.elements.email.value.trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return show(forgot,'That email does not look right.');
 try{await api('/api/auth/recover',{email});show(forgot,'If an account exists for that email, a reset link is on its way. Check your inbox and spam.',true)}
 catch(e){show(forgot,'Could not send the email right now. Please try again later.')}});
const reset=$('reset-form');
if(reset){
 const hash=new URLSearchParams(location.hash.slice(1));const token=hash.get('access_token');
 if(!token)show(reset,'This reset link is missing or expired. Ask for a new link below.');
 reset.addEventListener('submit',async ev=>{ev.preventDefault();
  const p=reset.elements.password.value,c=reset.elements.confirm.value;
  if(!token)return show(reset,'This reset link is missing or expired. Ask for a new link below.');
  if(p.length<8)return show(reset,'Use at least 8 characters.');
  if(p!==c)return show(reset,'The two passwords are not the same.');
  try{await api('/api/auth/reset',{accessToken:token,password:p});history.replaceState(null,'','reset-password.html');
   show(reset,'Password changed. You can sign in now.',true);setTimeout(()=>location.href='account.html',1400)}
  catch(e){show(reset,'That link may have expired. Ask for a new link below.')}});
}
// Search over real data + pages
const searchForm=$('sup-search');
if(searchForm){
 const pages=[['Plan a trip','destinations.html','Compare journeys and prices'],['Explore destinations','explore.html','Places around Agadir'],['Transport guide','transport.html','How each transport works'],['Stations','hubs.html','Where transport leaves from'],['Local Wisdom','wisdom.html','Darija phrases and tips'],['Help Center','help.html','Answers and help'],['About Movocco','about.html','What Movocco is'],['Saved','saved.html','Your saved journeys'],['Account','account.html','Sign in and your submissions']];
 const buildIndex=()=>{const D=window.MOVOCCO||{places:[],modes:[],hubs:[]};return[
  ...D.places.map(p=>({cat:'Place',title:p[lang()]||p.en,desc:'Nearest stop: '+(p.stop||''),href:'destination.html?place='+encodeURIComponent(p.id),keys:(p.en+' '+p.fr+' '+(p.stop||'')).toLowerCase()})),
  ...D.modes.map(m=>({cat:'Transport',title:m[lang()]||m.en,desc:(m.fareLabel&&(m.fareLabel[lang()]||m.fareLabel.en))||'',href:'transport.html',keys:(m.en+' '+m.fr).toLowerCase()})),
  ...D.hubs.map(h=>{const p=D.places.find(x=>x.id===h.place);const name=p?(p[lang()]||p.en):h.id;return{cat:'Station',title:name,desc:(h.note&&(h.note[lang()]||h.note.en))||'',href:'hubs.html',keys:(name+' station hub').toLowerCase()}}),
  ...pages.map(p=>({cat:'Page',title:p[0],desc:p[2],href:p[1],keys:(p[0]+' '+p[2]).toLowerCase()}))]};
 const run=()=>{
  const q=$('q').value.trim().toLowerCase(),cat=$('cat').value;
  const out=buildIndex().filter(x=>(!cat||x.cat===cat)&&(!q||x.keys.includes(q)||x.title.toLowerCase().includes(q)));
  $('search-results').innerHTML=out.length?out.map(x=>`<a class="sup-result" href="${esc(x.href)}"><span><h2>${esc(x.title)}</h2><p>${esc(x.desc)}</p></span><span class="sup-tag">${esc(x.cat)}</span></a>`).join('')
   :'<div class="sup-empty"><h2>No results</h2><p>Try a shorter word, or explore destinations instead.</p><a class="primary-btn" href="explore.html">Explore destinations →</a></div>';
  const u=new URL(location.href);q?u.searchParams.set('q',q):u.searchParams.delete('q');history.replaceState(null,'',u);
 };
 searchForm.addEventListener('submit',e=>{e.preventDefault();run()});
 $('q').addEventListener('input',run);$('cat').addEventListener('change',run);
 const initial=new URLSearchParams(location.search).get('q');if(initial)$('q').value=initial;run();
}
// Notifications + contributions from real submission status
async function loadMine(elId,emptyTitle){
 const el=$(elId);if(!el)return;
 try{
  const me=await api('/api/auth/me');
  if(!me.user){el.innerHTML='<div class="sup-empty"><h2>Sign in first</h2><p>Your updates are linked to your account.</p><a class="primary-btn" href="account.html">Sign in →</a></div>';return}
  const [c,r]=await Promise.all([api('/api/contributions').catch(()=>({items:[]})),api('/api/reports').catch(()=>({items:[]}))]);
  const items=[...(c.items||[]).map(x=>({kind:x.kind,msg:(x.payload&&x.payload.message)||'',status:x.status,at:x.created_at})),
               ...(r.items||[]).map(x=>({kind:'report',msg:x.reason||'',status:x.status,at:x.created_at}))]
   .sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  el.innerHTML=items.length?items.map(x=>`<article class="sup-result"><span><h2>${esc(x.kind)} · ${esc(x.status||'pending')}</h2><p>${esc(x.msg)}</p><p>${esc(x.at?new Date(x.at).toLocaleDateString():'')}</p></span><span class="sup-tag">${esc(x.status||'pending')}</span></article>`).join('')
   :`<div class="sup-empty"><h2>${esc(emptyTitle)}</h2><p>When you send a report or suggestion, it will appear here with its status.</p><a class="primary-btn" href="report.html">Report a problem →</a></div>`;
 }catch(e){el.innerHTML='<div class="sup-empty"><h2>Could not load</h2><p>Check your connection and try again.</p><button class="primary-btn" type="button" onclick="location.reload()">Try again</button></div>'}
}
loadMine('notif-list','No notifications yet');
loadMine('contrib-list','Nothing sent yet');
// Saved extras: guides + wisdom phrases saved on this device
const extra=$('saved-extra');
if(extra){
 const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
 const guides=read('movocco.savedGuides'),wisdom=read('movocco.savedWisdom');
 const block=(title,items,href,label)=>`<div class="sup-card"><h2>${title}</h2>${items.length?'<p>'+items.map(esc).join(' · ')+'</p>':'<p>Nothing saved yet.</p>'}<a class="sup-link" href="${href}">${label} →</a></div>`;
 extra.innerHTML=block('Saved transport guides',guides,'transport.html','Open Guide')+block('Saved Darija phrases',wisdom,'wisdom.html','Open Local Wisdom')
  +'<div class="sup-card"><h2>Saved destinations & stations</h2><p>Save journeys to places you love; they appear above with today\u2019s price. Stations are on the Stations map.</p><a class="sup-link" href="explore.html">Explore →</a> <a class="sup-link" href="hubs.html">Stations →</a></div>';
}
const clear=$('clear-device');
if(clear)clear.addEventListener('click',()=>{['movocco.saved','movocco.savedGuides','movocco.savedWisdom','movocco-lang','movocco-currency','movocco-sort-v2'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
 const m=$('clear-msg');m.textContent='Saved items on this device were removed.';m.className='sup-msg ok';m.hidden=false});
// Dashboard: logged-in only. Profile/settings, saved, contributions, notifications.
const dash=$('dash-root');
if(dash)(async()=>{
 const fr=lang()==='fr';
 const L=fr?{hi:'Bonjour',saved:'Enregistrés',journeys:'Trajets enregistrés',guides:'Guides enregistrés',phrases:'Phrases en darija',none:'Rien pour le moment.',remove:'Retirer',open:'Ouvrir',settings:'Réglages du compte',name:'Nom affiché',save:'Enregistrer',savedOk:'Enregistré.',signout:'Se déconnecter',contrib:'Mes envois',notif:'Notifications',viewAll:'Tout voir',plan:'Planifier un trajet',signin:'Connectez-vous d’abord',signinB:'Le tableau de bord est pour votre compte.',goSignin:'Se connecter',del:'Supprimer mes données',forgot:'Changer le mot de passe',err:'Impossible de charger. Vérifiez votre connexion.'}
 :{hi:'Hello',saved:'Saved items',journeys:'Saved journeys',guides:'Saved guides',phrases:'Saved Darija phrases',none:'Nothing saved yet.',remove:'Remove',open:'Open',settings:'Account settings',name:'Display name',save:'Save',savedOk:'Saved.',signout:'Sign out',contrib:'My contributions',notif:'Notifications',viewAll:'View all',plan:'Plan a trip',signin:'Sign in first',signinB:'The dashboard belongs to your account.',goSignin:'Sign in',del:'Data deletion',forgot:'Change password',err:'Could not load. Check your connection.'};
 try{
  const me=await api('/api/auth/me');
  if(!me.user){dash.innerHTML=`<div class="sup-empty"><h2>${L.signin}</h2><p>${L.signinB}</p><a class="primary-btn" href="account.html">${L.goSignin} →</a></div>`;return}
  const user=me.user; window.__movUser=user;
  const pname=id=>{const D=window.MOVOCCO||{places:[],modes:[]};const p=D.places.find(x=>x.id===id);return p?(p[lang()]||p.en):id};
  const mname=id=>{const D=window.MOVOCCO||{places:[],modes:[]};const m=D.modes.find(x=>x.id===id);return m?(m[lang()]||m.en):id};
  const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const [c,r]=await Promise.all([api('/api/contributions').catch(()=>({items:[]})),api('/api/reports').catch(()=>({items:[]}))]);
  const mine=[...(c.items||[]).map(x=>({kind:x.kind,msg:(x.payload&&x.payload.message)||'',status:x.status,at:x.created_at})),
              ...(r.items||[]).map(x=>({kind:'report',msg:x.reason||'',status:x.status,at:x.created_at}))]
   .sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  const itemList=items=>items.length?items.slice(0,5).map(x=>`<div class="dash-item"><span><b>${esc(x.kind)} · ${esc(x.status||'pending')}</b><p>${esc(x.msg)}</p></span><span class="sup-tag">${esc(x.status||'pending')}</span></div>`).join(''):`<p>${L.none}</p>`;
  function savedHTML(){
   const j=read('movocco.saved'),g=read('movocco.savedGuides'),w=read('movocco.savedWisdom');
   const row=(title,sub,href,attr)=>`<div class="dash-item"><span><b>${esc(title)}</b><p>${esc(sub)}</p></span><span class="dash-actions" style="margin:0"><a class="sup-link" href="${href}">${L.open} →</a><button class="dash-rm" type="button" ${attr}>${L.remove}</button></span></div>`;
   return `<h2>${L.saved}</h2>
   <h3>${L.journeys} (${j.length})</h3><div class="dash-list">${j.length?j.map((s,i)=>row(pname(s.from)+' → '+pname(s.to),mname(s.mode),`destinations.html?from=${encodeURIComponent(s.from)}&to=${encodeURIComponent(s.to)}`,`data-rm-j="${i}"`)).join(''):`<p>${L.none}</p>`}</div>
   <h3>${L.guides} (${g.length})</h3><div class="dash-list">${g.length?g.map((s,i)=>row(s,'','transport.html',`data-rm-g="${i}"`)).join(''):`<p>${L.none}</p>`}</div>
   <h3>${L.phrases} (${w.length})</h3><div class="dash-list">${w.length?w.map((s,i)=>row(s,'','wisdom.html',`data-rm-w="${i}"`)).join(''):`<p>${L.none}</p>`}</div>
   <div class="dash-actions"><a class="primary-btn" href="destinations.html">${L.plan} →</a><a class="secondary-btn" href="saved.html">${L.viewAll}</a></div>`;
  }
  const initials=String(user.displayName||user.email||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  dash.innerHTML=`<div class="dash-grid">
   <article class="sup-card dash-wide"><div class="dash-head"><div class="dash-avatar" aria-hidden="true">${esc(initials)}</div><span><h2>${L.hi}, ${esc(user.displayName||user.email||'')}</h2><p>${esc(user.email||'')}</p></span></div></article>
   <article class="sup-card" id="dash-saved">${savedHTML()}</article>
   <article class="sup-card"><h2>${L.settings}</h2>
    <form id="dash-profile" novalidate><label class="sup-label">${L.name}<input class="sup-field" id="dash-name" maxlength="60" value="${esc(user.displayName||'')}" autocomplete="nickname"></label>
    <p class="sup-msg" id="dash-msg" role="alert" hidden></p>
    <div class="dash-actions"><button class="primary-btn" type="submit">${L.save}</button></div></form>
    <div class="dash-actions"><a class="sup-link" href="forgot-password.html">${L.forgot} →</a><a class="sup-link" href="data-deletion.html">${L.del} →</a></div>
    <div class="dash-actions"><button class="dash-rm" id="dash-out" type="button">${L.signout}</button></div></article>
   <article class="sup-card"><h2>${L.contrib}</h2><div class="dash-list">${itemList(mine)}</div><div class="dash-actions"><a class="sup-link" href="contributions.html">${L.viewAll} →</a></div></article>
   <article class="sup-card"><h2>${L.notif}</h2><div class="dash-list">${itemList(mine)}</div><div class="dash-actions"><a class="sup-link" href="notifications.html">${L.viewAll} →</a></div></article>
  </div>`;
  const bindSaved=()=>{dash.querySelectorAll('[data-rm-j],[data-rm-g],[data-rm-w]').forEach(b=>b.onclick=()=>{
    const map={'data-rm-j':'movocco.saved','data-rm-g':'movocco.savedGuides','data-rm-w':'movocco.savedWisdom'};
    for(const a in map)if(b.hasAttribute(a)){const l=read(map[a]);l.splice(+b.getAttribute(a),1);write(map[a],l)}
    $('dash-saved').innerHTML=savedHTML();bindSaved();});};
  bindSaved();
  $('dash-profile').addEventListener('submit',async ev=>{ev.preventDefault();
   const m=$('dash-msg');try{const d=await api('/api/auth/profile',{displayName:$('dash-name').value.trim()});
    window.__movUser=d.user;m.textContent=L.savedOk;m.className='sup-msg ok';m.hidden=false;}
   catch(e){m.textContent=L.err;m.className='sup-msg';m.hidden=false}});
  $('dash-out').onclick=async()=>{await api('/api/auth/signout',{}).catch(()=>{});window.__movUser=null;location.href='index.html'};
 }catch(e){if(e.status===503||e.status===401){dash.innerHTML=`<div class="sup-empty"><h2>${L.signin}</h2><p>${L.signinB}</p><a class="primary-btn" href="account.html">${L.goSignin} →</a></div>`;return}dash.innerHTML=`<div class="sup-empty"><h2>${L.err}</h2><button class="primary-btn" type="button" onclick="location.reload()">↻</button></div>`}
})();
// Offline banner
function offline(){let b=$('sup-offline');
 if(!navigator.onLine&&!b){b=document.createElement('div');b.id='sup-offline';b.className='sup-offline';b.setAttribute('role','alert');
  b.innerHTML='<span>You are offline. Some things may not load.</span><a href="offline.html">Offline help</a>';document.body.appendChild(b)}
 if(navigator.onLine&&b)b.remove();}
addEventListener('offline',offline);addEventListener('online',offline);offline();
})();
