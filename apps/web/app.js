const D=window.MOVOCCO;let lang='en';
const T={en:{plan:'Plan',guide:'Guide',prices:'Prices',h1:'Get around Agadir,<br><em>cheapest first.</em>',sub:'Bus, Trambus, taxi, walking and ride apps — compared with verified prices, sources and checked dates. No invented fares.',s1:'city bus & Trambus',plan2:'Plan your trip',from:'From',to:'To',go:'Find cheapest →',hint:'Cheapest first (Abderrahim, 13 Dec). Price and time on every option; unknown stays unknown.',map:'Agadir map',mapnote:'Google Maps · approximate pins · tap a result for directions',guide2:'Guide — popular trips',modes:'Ways to move',prices2:'Prices & sources',phrases:'Say it in French',honest:"Honest data rule: every price shows source + checked date. If we don't know, we say so. Pins are approximate; distances are straight-line estimates.",foot:'Made with verified local data',cheapest:'Cheapest',fastest:'Fastest known',unknown:'Price unknown',dirs:'Directions in Google Maps ↗',km:'km approx.',checked:'Checked',time:'Time',timeUnknown:'not published',est:'estimate',nodirect:'No direct bus in the verified data for this pair — we do not invent a line. Walking, taxi and app options below.',partial:'partial fare'},
fr:{plan:'Planifier',guide:'Guide',prices:'Tarifs',h1:'Bougez à Agadir,<br><em>le moins cher d\'abord.</em>',sub:'Bus, Trambus, taxi, marche et applis — comparés avec des prix vérifiés, sources et dates. Aucun tarif inventé.',s1:'bus urbain & Trambus',plan2:'Planifiez votre trajet',from:'Départ',to:'Arrivée',go:'Trouver le moins cher →',hint:'Le moins cher d\'abord. Prix et durée sur chaque option; inconnu = inconnu.',map:'Carte d\'Agadir',mapnote:'Google Maps · repères approximatifs',guide2:'Guide — trajets populaires',modes:'Moyens de transport',prices2:'Tarifs & sources',phrases:'Dites-le en français',honest:'Règle honnête: chaque prix affiche source + date. Si on ne sait pas, on le dit. Repères approximatifs; distances à vol d\'oiseau estimées.',foot:'Données locales vérifiées',cheapest:'Le moins cher',fastest:'Plus rapide connu',unknown:'Prix inconnu',dirs:'Itinéraire Google Maps ↗',km:'km environ',checked:'Vérifié le',time:'Durée',timeUnknown:'non publiée',est:'estimation',nodirect:'Aucun bus direct dans les données vérifiées pour ce trajet — nous n\'inventons pas de ligne. Marche, taxi et applis ci-dessous.',partial:'tarif partiel'}};
const $=id=>document.getElementById(id);
function place(id){return D.places.find(p=>p.id===id)}
function dist(a,b){const R=6371,dLa=(b.lat-a.lat)*Math.PI/180,dLo=(b.lon-a.lon)*Math.PI/180;const x=Math.sin(dLa/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function gmap(a,b,mode){const tm={walk:'walking',alsa:'transit',amalway:'transit',petit:'driving',app:'driving',airport:'transit'}[mode]||'transit';
return `https://www.google.com/maps/dir/?api=1&origin=${a.lat},${a.lon}&destination=${b.lat},${b.lon}&travelmode=${tm}`}
function embed(a,b){const q=b?`saddr=${a.lat},${a.lon}&daddr=${b.lat},${b.lon}`:`q=${a.lat},${a.lon}&z=13`;
return `https://maps.google.com/maps?${q}&output=embed`}
function options(){for(const sel of [$('from'),$('to')]){const v=sel.value;sel.innerHTML=D.places.map(p=>`<option value="${p.id}">${p[lang]} · ${p.kind}</option>`).join('');if(v)sel.value=v}
if(!$('from').value)$('from').value='marina';if(!$('to').value||$('to').value===$('from').value)$('to').value='souk'}
function results(){const a=place($('from').value),b=place($('to').value);if(!a||!b||a===b){$('results').innerHTML='';return}
$('map').innerHTML=`<iframe title="Google Maps Agadir" src="${embed(a,b)}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>`;
const km=dist(a,b);let rows=[];
const add=(mode,note,fare,timeMin,timeLabel)=>{const m=D.modes.find(x=>x.id===mode);rows.push({...m,note,fare:fare===undefined?m.fare:fare,timeMin:timeMin??null,timeLabel})};
if(km<=3.5){const mins=Math.round(km/4.5*60);add('walk',`${km.toFixed(1)} ${T[lang].km}`,0,mins,`~${mins} min (${T[lang].est}, 4.5 km/h)`)}
if(a.amalway&&b.amalway)add('amalway',`${a.amalway} → ${b.amalway}. ${lang==='en'?'Segment time not published; ~45 min is the whole-line launch figure.':'Durée par segment non publiée; ~45 min = ligne entière au lancement.'}`,5,null,lang==='en'?'every 10 min from 06:00; segment time not published':'toutes les 10 min dès 06h00; durée par segment non publiée');
// Bus only where a verified line serves both ends — never from the inside/outside flag.
const route=D.busRoutes.find(r=>(r.a===a.id&&r.b===b.id)||(r.a===b.id&&r.b===a.id));
let noDirect='';
if(route)add('alsa',`${route.line}. ${route.note[lang]}${route.partial?' ('+T[lang].partial+')':''}`,route.fare,route.time,route.time?route.time+' min':null);
else if(!a.amalway||!b.amalway)noDirect=`<p class="src">⚠️ ${T[lang].nodirect}</p>`;
if(a.id==='airport'||b.id==='airport')add('airport',lang==='en'?'L-AE to/from P.E. Vallée des oiseaux (not the centre; ~1.5 km to Talborjt), 12 stops, 20.9 km':'L-AE vers/depuis P.E. Vallée des oiseaux (pas le centre; ~1,5 km de Talborjt), 12 arrêts, 20,9 km',50,50,'50 min '+(lang==='en'?'published':'publié'));
add('petit','');add('app','');
rows.sort((x,y)=>(x.fare??999)-(y.fare??999));
const knownTimes=rows.filter(r=>r.timeMin!==null);const fastest=knownTimes.length>1?knownTimes.reduce((m,r)=>r.timeMin<m.timeMin?r:m):null;
$('results').innerHTML=`<h3>${a[lang]} → ${b[lang]} · ${km.toFixed(1)} ${T[lang].km}</h3>`+noDirect+rows.map((r,i)=>`
<article class="result"><div class="icon">${r.icon}</div><div><h3>${r[lang]} ${i===0&&r.fare!==null?`<span class="badge">${T[lang].cheapest}</span>`:''} ${fastest&&r===fastest?`<span class="badge">${T[lang].fastest}</span>`:''} ${r.fare===null?`<span class="badge warn">${T[lang].unknown}</span>`:''}</h3>
<p>${r.fareLabel[lang]}${r.note?' · '+r.note:''}</p><p>${T[lang].time}: ${r.timeLabel||T[lang].timeUnknown}</p><p class="src">${r.source} ${T[lang].checked} ${r.checked}.</p>
<a href="${gmap(a,b,r.id)}" target="_blank" rel="noopener">${T[lang].dirs}</a></div>
<div class="price">${r.fare===null?'—':r.fare+' DH'}</div></article>`).join('')}
function render(){document.documentElement.lang=lang;$('lang').textContent=lang==='en'?'FR':'EN';
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=T[lang][e.dataset.i]||e.innerHTML);options();
$('trips').innerHTML=D.trips.map(t=>`<article class="card"><h3>${t[lang]}</h3><p>${t.note[lang]}</p></article>`).join('');
$('modes').innerHTML=D.modes.map(m=>`<article class="card"><div class="icon">${m.icon}</div><h3>${m[lang]}</h3><p><b>${m.fareLabel[lang]}</b></p><p class="src">${m.source} ${T[lang].checked} ${m.checked}.</p></article>`).join('');
$('priceList').innerHTML=D.priceRows.map(m=>`<div class="prow"><b>${m[lang]}</b><br><span class="src">${m.src[lang]} ${T[lang].checked} ${D.checked}.</span></div>`).join('');
$('phrases').innerHTML=D.phrases.map(p=>`<div class="prow"><b>${p.fr}</b>${lang==='en'?`<br><span class="src">${p.en}</span>`:''}</div>`).join('');
$('stations').innerHTML=D.amalwayStations.map(s=>`<li>${s}</li>`).join('');results()}
$('go').onclick=results;$('from').onchange=results;$('to').onchange=results;
$('swap').onclick=()=>{const v=$('from').value;$('from').value=$('to').value;$('to').value=v;results()};
$('lang').onclick=()=>{lang=lang==='en'?'fr':'en';render()};
render();
