// Movocco supporting pages: search, forms, notifications, contributions,
// password reset, saved extras, offline banner. Real APIs only.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>{try{return localStorage.getItem('movocco-lang')==='fr'?'fr':'en'}catch(e){return 'en'}};
async function api(path,body){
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
 const D=window.MOVOCCO||{places:[],modes:[],hubs:[]};
 const pages=[['Plan a trip','destinations.html','Compare journeys and prices'],['Explore destinations','explore.html','Places around Agadir'],['Transport guide','transport.html','How each transport works'],['Stations','hubs.html','Where transport leaves from'],['Local Wisdom','wisdom.html','Darija phrases and tips'],['Help Center','help.html','Answers and help'],['About Movocco','about.html','What Movocco is'],['Saved','saved.html','Your saved journeys'],['Account','account.html','Sign in and your submissions']];
 const index=[
  ...D.places.map(p=>({cat:'Place',title:p[lang()]||p.en,desc:'Nearest stop: '+(p.stop||''),href:'destination.html?place='+encodeURIComponent(p.id),keys:(p.en+' '+p.fr+' '+(p.stop||'')).toLowerCase()})),
  ...D.modes.map(m=>({cat:'Transport',title:m[lang()]||m.en,desc:(m.fareLabel&&(m.fareLabel[lang()]||m.fareLabel.en))||'',href:'transport.html',keys:(m.en+' '+m.fr).toLowerCase()})),
  ...D.hubs.map(h=>{const p=D.places.find(x=>x.id===h.place);const name=p?(p[lang()]||p.en):h.id;return{cat:'Station',title:name,desc:(h.note&&(h.note[lang()]||h.note.en))||'',href:'hubs.html',keys:(name+' station hub').toLowerCase()}}),
  ...pages.map(p=>({cat:'Page',title:p[0],desc:p[2],href:p[1],keys:(p[0]+' '+p[2]).toLowerCase()}))];
 const run=()=>{
  const q=$('q').value.trim().toLowerCase(),cat=$('cat').value;
  const out=index.filter(x=>(!cat||x.cat===cat)&&(!q||x.keys.includes(q)||x.title.toLowerCase().includes(q)));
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
// Offline banner
function offline(){let b=$('sup-offline');
 if(!navigator.onLine&&!b){b=document.createElement('div');b.id='sup-offline';b.className='sup-offline';b.setAttribute('role','alert');
  b.innerHTML='<span>You are offline. Some things may not load.</span><a href="offline.html">Offline help</a>';document.body.appendChild(b)}
 if(navigator.onLine&&b)b.remove();}
addEventListener('offline',offline);addEventListener('online',offline);offline();
})();
