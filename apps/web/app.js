const D=window.MOVOCCO;let lang='en';
const T={en:{plan:'Plan',guide:'Guide',prices:'Prices',phrases:'French phrases',h1:'Travel · Plan ·<br><em>Explore Morocco.</em>',sub:'Bus, Trambus, taxi, walking and ride apps — compared with verified prices, sources and checked dates. No invented fares.',s1:'city bus & Trambus',plan2:'Plan your trip',search:'Search places',from:'From',to:'To',go:'Find cheapest →',hint:'Results sorted cheapest first. Unknown prices stay unknown. Bus shown only where a named line supports the trip.',map:'Agadir map',mapnote:'OpenStreetMap · ALSA stop pins · directions open in Google Maps',guide2:'Guide — popular trips',modes:'Ways to move',prices2:'Prices & sources',phrases2:'Spoken French phrases',honest:"Honest data rule: every price shows source + checked date. Published alsa.ma fares predate January = stale, labelled. If we don't know, we say so.",foot:'Made with verified local data',cheapest:'Cheapest',unknown:'Price unknown',dirs:'Directions in Google Maps ↗',openin:'Open this trip in Google Maps ↗',cardnote:'Map unavailable offline. These are the ALSA bus stops nearest each end of the trip, with their coordinates from the dataset — a stop is not a doorway, so allow a short walk at each end.',stoplabel:'Stop',checked:'Checked',nodirect:'No verified direct bus/Trambus line for this pair in our dataset — options below only. Check Google Maps directions.',walkest:'straight-line · about {m} min at 4.5 km/h (estimate)',time:'Time',photonote:'No photograph here on purpose: the previous background was a design mockup of another screen, not a picture of Agadir, so it has been removed rather than replaced with a stock image.',sameplace:'Same start and destination',sameplace2:'Pick two different places and we compare every verified way to get there, cheapest first.',nomatch:'No places match your search',searching:'Finding the cheapest way…',swaplabel:'Swap start and destination',langlabel:'Switch to French',tripgo:'Plan this trip',mapoff:'The interactive map needs WebGL, which this browser does not offer. The two stops, their coordinates and the Google Maps link are below.'},
fr:{plan:'Planifier',guide:'Guide',prices:'Tarifs',phrases:'Phrases en français',h1:'Voyager · Planifier ·<br><em>Explorer le Maroc.</em>',sub:'Bus, Trambus, taxi, marche et applis — comparés avec des prix vérifiés, sources et dates. Aucun tarif inventé.',s1:'bus urbain & Trambus',plan2:'Planifiez votre trajet',search:'Rechercher un lieu',from:'Départ',to:'Arrivée',go:'Trouver le moins cher →',hint:'Trié du moins cher au plus cher. Prix inconnus = inconnus. Bus affiché seulement si une ligne nommée dessert le trajet.',map:'Carte d\'Agadir',mapnote:'OpenStreetMap · arrêts ALSA · itinéraire dans Google Maps',guide2:'Guide — trajets populaires',modes:'Moyens de transport',prices2:'Tarifs & sources',phrases2:'Phrases parlées en français',honest:'Règle honnête : chaque prix affiche source + date. Tarifs alsa.ma antérieurs à janvier = périmés, étiquetés. Si on ne sait pas, on le dit.',foot:'Données locales vérifiées',cheapest:'Le moins cher',unknown:'Prix inconnu',dirs:'Itinéraire Google Maps ↗',openin:'Ouvrir ce trajet dans Google Maps ↗',cardnote:'Carte indisponible hors ligne. Voici les arrêts ALSA les plus proches de chaque extrémité, avec leurs coordonnées issues des données — un arrêt n\'est pas une porte, prévoyez une courte marche à chaque bout.',stoplabel:'Arrêt',checked:'Vérifié le',nodirect:'Aucune ligne directe bus/Trambus vérifiée pour cette paire dans nos données — options ci-dessous seulement. Voir Google Maps.',walkest:'à vol d\'oiseau · environ {m} min à 4,5 km/h (estimation)',time:'Temps',photonote:'Pas de photo ici, volontairement : l\'ancien fond était une maquette d\'un autre écran, pas une photo d\'Agadir ; elle a été retirée plutôt que remplacée par une image de stock.',sameplace:'Même départ et arrivée',sameplace2:'Choisissez deux lieux différents et nous comparons chaque moyen vérifié, du moins cher au plus cher.',nomatch:'Aucun lieu ne correspond',searching:'Recherche du moins cher…',swaplabel:'Inverser départ et arrivée',langlabel:'Switch to English',tripgo:'Planifier ce trajet',mapoff:'La carte interactive nécessite WebGL, que ce navigateur ne propose pas. Les deux arrêts, leurs coordonnées et le lien Google Maps sont ci-dessous.'}};
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const place=id=>D.places.find(p=>p.id===id);
const mode=id=>D.modes.find(m=>m.id===id);
const pin=p=>`${p.lat},${p.lon}`;
function gmap(a,b,m){const tm={walk:'walking',alsa:'transit',amalway:'transit',airport:'transit'}[m]||'driving';
return `https://www.google.com/maps/dir/?api=1&origin=${pin(a)}&destination=${pin(b)}&travelmode=${tm}`}
function mapCard(a,b){const row=(p,cls)=>`<li class="stoprow"><span class="stoppin ${cls}" aria-hidden="true"></span><span class="stoptext"><span class="stopname">${esc(p[lang])}</span><span class="stopmeta">${T[lang].stoplabel}: ${esc(p.stop)} · ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}</span></span></li>`;
return `<div class="mapcard"><ul class="stoplist">${row(a,'a')}${row(b,'b')}</ul><p class="mapcard-note">${T[lang].cardnote}</p><a class="mapcard-link" href="${gmap(a,b,'alsa')}" target="_blank" rel="noopener">${T[lang].openin}</a></div>`}

let _map,_markers=[],_stopPins=[];
function webglOK(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
function mapFallback(el,a,b,reason){el.classList.add('nogl');el.innerHTML=mapCard(a,b)+(reason?`<p class="mapoff">${esc(T[lang].mapoff)}</p>`:'');$('glink')?.remove()}
function drawMap(a,b){
  const el=$('map');
  if(!window.maplibregl){mapFallback(el,a,b,true);return}
  if(!webglOK()){mapFallback(el,a,b,true);return}
  if(!_map){
    el.classList.remove('nogl');el.innerHTML='';
    try{
      _map=new maplibregl.Map({container:'map',style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,attribution:'© OpenStreetMap contributors'}},layers:[{id:'osm',type:'raster',source:'osm'}]},center:[(a.lon+b.lon)/2,(a.lat+b.lat)/2],zoom:12});
      _map.addControl(new maplibregl.NavigationControl(),'top-right');
      _map.on('load',()=>drawMap(a,b));
    }catch(e){_map=null;mapFallback(el,a,b,true);return}
  }
  // All 10 verified ALSA stop pins from the dataset (data.js places).
  // Small cyan dots; tap/click shows the stop name. No invented coordinates.
  _stopPins.forEach(m=>m.remove());_stopPins=[];
  for(const p of D.places){
    const dot=document.createElement('button');dot.type='button';dot.className='stopdot';
    dot.setAttribute('aria-label',`${T[lang].stoplabel}: ${p.stop}`);
    const pop=document.createElement('div');pop.className='stoppop';
    const strong=document.createElement('strong');strong.textContent=p.stop;pop.appendChild(strong);
    const near=document.createElement('span');near.textContent=`${p[lang]} · ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}`;pop.appendChild(near);
    _stopPins.push(new maplibregl.Marker({element:dot}).setLngLat([p.lon,p.lat])
      .setPopup(new maplibregl.Popup({offset:14,closeButton:false}).setDOMContent(pop)).addTo(_map));
  }
  _markers.forEach(m=>m.remove());_markers=[];
  for(const [pt,cls] of [[a,'a'],[b,'b']]){
    const d=document.createElement('div');d.className='mpin '+cls+(pt===b?' e':'');
    const s=document.createElement('span');s.textContent=pt[lang];d.appendChild(s);
    _markers.push(new maplibregl.Marker({element:d}).setLngLat([pt.lon,pt.lat]).addTo(_map));
  }
  const bounds=new maplibregl.LngLatBounds();bounds.extend([a.lon,a.lat]);bounds.extend([b.lon,b.lat]);
  const padX=innerWidth<600?40:120,padY=innerWidth<600?46:70;
  _map.fitBounds(bounds,{padding:{top:padY,bottom:padY,left:padX,right:padX},maxZoom:14});
  const line={type:'Feature',geometry:{type:'LineString',coordinates:[[a.lon,a.lat],[b.lon,b.lat]]}};
  if(_map.getSource('route'))_map.getSource('route').setData(line);
  else if(_map.loaded()){_map.addSource('route',{type:'geojson',data:line});_map.addLayer({id:'route',type:'line',source:'route',paint:{'line-color':'#F36D3C','line-width':4,'line-dasharray':[2,1.5]}})}
  let gl=$('glink');if(!gl){gl=document.createElement('p');gl.id='glink';el.insertAdjacentElement('afterend',gl)}
  gl.innerHTML=`<a class="mapcard-link" href="${gmap(a,b,'alsa')}" target="_blank" rel="noopener">${T[lang].openin}</a>`;
}
function options(){const q=($('search')?.value||'').toLowerCase();const list=D.places.filter(p=>!q||p.en.toLowerCase().includes(q)||p.fr.toLowerCase().includes(q)||p.kind.toLowerCase().includes(q));for(const sel of [$('from'),$('to')]){const v=sel.value;sel.innerHTML=list.length?list.map(p=>`<option value="${esc(p.id)}">${esc(p[lang])} · ${esc(p.kind)}</option>`).join(''):`<option value="" disabled selected>${T[lang].nomatch}</option>`;if(v)sel.value=v}
if(!$('from').value)$('from').value='talborjt';if(!$('to').value||$('to').value===$('from').value)$('to').value='souk'}
// Step 9: planner reads live fares from /api/plan (Supabase via server).
// If the API is unreachable (offline/file), fall back to bundled data.js rows.
function localRows(a,b){const route=D.routes[[a.id,b.id].sort().join('|')];let rows=[];
if(route&&route.walkKm){const m=mode('walk');rows.push({...m,fare:0,note:`${route.walkKm} km ${T[lang].walkest.replace('{m}',Math.round(route.walkKm/4.5*60))}`,time:`~${Math.round(route.walkKm/4.5*60)} min (est.)`})}
if(route)for(const o of route.options){const m=mode(o.mode);rows.push({...m,fare:o.fare,fareLabel:o.fareLabel||m.fareLabel,note:o.note[lang],time:o.time?o.time[lang]:''})}
for(const id of ['petit','grand','app']){const m=mode(id);rows.push({...m,note:'',time:lang==='en'?'Time not published':'Temps non publié'})}
rows.sort((x,y)=>(x.fare??999)-(y.fare??999));
return{rows,note:route&&route.note?route.note[lang]:route?'':T[lang].nodirect}}
function renderRows(a,b,rows,note){$('results').innerHTML=`<h3>${esc(a[lang])} → ${esc(b[lang])}</h3>`+(note?`<p class="src">${esc(note)}</p>`:'')+rows.map((r,i)=>`
<article class="result${i===0&&r.fare!==null?' best':''}" data-key="${esc(r.id||r.mode||i)}" style="--i:${i}"><div class="icon" aria-hidden="true">${r.icon}</div><div><h3>${esc(r[lang])} ${i===0&&r.fare!==null?`<span class="badge">${T[lang].cheapest}</span>`:''} ${r.fare===null?`<span class="badge warn">${T[lang].unknown}</span>`:''}</h3>
<p><b>${esc(r.fareLabel[lang])}</b>${r.note?' · '+esc(r.note):''}</p><p class="src">${T[lang].time}: ${esc(r.time||'—')} · ${esc(r.source)} ${T[lang].checked} ${r.checked}.</p>
<a class="dirlink" href="${gmap(a,b,r.id||r.mode)}" target="_blank" rel="noopener">${T[lang].dirs}</a></div>
<div class="price">${r.fare===null?'—':r.fare+' DH'}</div></article>`).join('')}
async function results(){const a=place($('from').value),b=place($('to').value);if(!a||!b||a===b){$('results').innerHTML=`<div class="empty" role="status"><b>${T[lang].sameplace}</b>${T[lang].sameplace2}</div>`;return}
drawMap(a,b);
try{const r=await fetch(`/api/plan?from=${encodeURIComponent(a.id)}&to=${encodeURIComponent(b.id)}`);
if(!r.ok)throw new Error('plan api '+r.status);const d=await r.json();
const rows=d.options.map(o=>({id:o.mode,icon:o.icon,en:o.en,fr:o.fr,fare:o.fare,fareLabel:o.fareLabel,note:o.note?o.note[lang]:'',time:o.time?o.time[lang]:(lang==='en'?'Time not published':'Temps non publié'),source:o.source,checked:o.checked}));
renderRows(a,b,rows,d.routeNote?d.routeNote[lang]:d.noDirectBus?T[lang].nodirect:'')}
catch(e){const l=localRows(a,b);renderRows(a,b,l.rows,l.note)}}
function render(){document.documentElement.lang=lang;$('lang').textContent=lang==='en'?'FR':'EN';$('lang').setAttribute('aria-label',T[lang].langlabel);$('swap').setAttribute('aria-label',T[lang].swaplabel);
document.querySelectorAll('[data-i]').forEach(e=>{if(T[lang][e.dataset.i])e.innerHTML=T[lang][e.dataset.i]});options();
$('trips').innerHTML=D.trips.map(t=>`<article class="card trip" data-from="${esc(t.from)}" data-to="${esc(t.to)}" tabindex="0" role="button" aria-label="${esc(t[lang])} — ${T[lang].tripgo}"><h3>${esc(t[lang])}</h3><p>${esc(t.note[lang])}</p></article>`).join('');
document.querySelectorAll('.trip').forEach(c=>{const go=()=>{$('from').value=c.dataset.from;$('to').value=c.dataset.to;results();$('plan').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
$('modes').innerHTML=D.modes.map(m=>`<article class="card"><div class="icon" aria-hidden="true">${m.icon}</div><h3>${esc(m[lang])}</h3><p><b>${esc(m.fareLabel[lang])}</b></p><p class="src">${esc(m.source)} ${T[lang].checked} ${m.checked}.</p></article>`).join('');
$('priceList').innerHTML=D.prices.map(p=>`<div class="prow"><b>${esc(p[lang])}</b><br><span class="src">${esc(p.note[lang])}</span></div>`).join('');
$('phraseList').innerHTML=D.phrases.map(p=>`<div class="prow"><b lang="fr">${esc(p.fr)}</b><br><span class="src">${esc(p.en)}</span></div>`).join('');
$('stations').innerHTML=D.amalwayStations.map(s=>`<li>${esc(s)}</li>`).join('');results()}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let _searchTimer=null;function search(){clearTimeout(_searchTimer);if(reducedMotion()){results();return}$('results').innerHTML=`<div class="skel" role="status" aria-label="${T[lang].searching}"><div></div><div></div><div></div></div>`;_searchTimer=setTimeout(results,180)}
$('go').onclick=search;$('from').onchange=search;$('to').onchange=search;
$('swap').onclick=()=>{const v=$('from').value;$('from').value=$('to').value;$('to').value=v;search()};
if($('search'))$('search').oninput=options;
$('lang').onclick=()=>{lang=lang==='en'?'fr':'en';render()};
render();
// Motion: scroll reveal + header shadow (respect reduced motion via CSS)
(function(){var els=document.querySelectorAll('.mapwrap,section,footer');els.forEach(function(e){e.classList.add('reveal')});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.08});els.forEach(function(e){io.observe(e)})}
else els.forEach(function(e){e.classList.add('in')});
addEventListener('scroll',function(){document.querySelector('header').classList.toggle('scrolled',scrollY>10)},{passive:true});})();

/* =====================================================================
   Microinteractions v5 (owner direction 2026-12-13, shiv.remastered
   reel): animated sorting (FLIP), sliding tab highlight, slide
   direction, number counters. Press spring + card grow live in
   style.css. All of it: 150-300ms, transform/opacity only,
   interruptible, and off under prefers-reduced-motion.
   ===================================================================== */
(function microinteractions() {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Animated sorting: when cheapest-first order changes, each result row
     visibly travels from its old position to its new one (FLIP). */
  const originalRenderRows = renderRows;
  renderRows = function (a, b, rows, note) {
    const before = new Map();
    if (!reduced()) {
      document.querySelectorAll('#results .result').forEach((el) => {
        before.set(el.dataset.key, el.getBoundingClientRect().top);
      });
    }
    originalRenderRows(a, b, rows, note);
    if (!before.size) return;
    document.querySelectorAll('#results .result').forEach((el) => {
      const oldTop = before.get(el.dataset.key);
      if (oldTop === undefined) return;
      const dy = oldTop - el.getBoundingClientRect().top;
      if (!dy) return;
      el.animate(
        [{ transform: `translateY(${dy}px)` }, { transform: 'none' }],
        { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    });
  };

  /* Sliding tab highlight + slide direction: nav order decides whether
     the page content nudges in from the right (forward) or left (back).
     The active link carries the highlight; it transitions between tabs. */
  const navLinks = [...document.querySelectorAll('header nav a, .bottomnav a')];
  const order = ['#plan', '#guide', '#prices', '#phrases'];
  let current = 0;
  function setActive(hash, animate) {
    const next = order.indexOf(hash);
    if (next === -1) return;
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === hash));
    if (animate && !reduced() && next !== current) {
      const main = document.querySelector('main');
      main.animate(
        [
          { transform: `translateX(${next > current ? 18 : -18}px)`, opacity: 0.6 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    }
    current = next;
  }
  navLinks.forEach((a) =>
    a.addEventListener('click', () => setActive(a.getAttribute('href'), true))
  );
  setActive('#plan', false);

  /* Number counters: hero stats count up once, fast, landing exactly on
     the real value. Prices are never counted (misread risk). */
  document.querySelectorAll('.stats b').forEach((el) => {
    const match = el.textContent.match(/^(\d+)(.*)$/);
    if (!match || reduced()) return;
    const target = Number(match[1]);
    const suffix = match[2];
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 600);
      el.textContent = Math.round(target * p) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
})();
