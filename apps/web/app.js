const D=window.MOVOCCO;let lang='en';
try{const savedLang=localStorage.getItem('movocco-lang');if(savedLang==='fr'||savedLang==='en')lang=savedLang}catch(e){} // language preference only, never tokens

// Speed: data cache (stale-while-revalidate) + shaped skeletons + nav prefetch.
const MOV_CACHE='movocco-cache-v1:';
function movCacheGet(k){try{const v=JSON.parse(localStorage.getItem(MOV_CACHE+k)||'null');return v&&v.d!==undefined?v:null}catch(e){return null}}
function movCacheSet(k,d){try{localStorage.setItem(MOV_CACHE+k,JSON.stringify({t:Date.now(),d}))}catch(e){}}
async function movCachedJSON(url,ttl){const c=movCacheGet(url);const fresh=c&&(Date.now()-c.t<(ttl||300000));
 const load=fetch(url).then(async r=>{if(!r.ok)throw new Error(r.status);const d=await r.json();movCacheSet(url,d);return d});
 if(c){if(!fresh)load.catch(()=>{});return c.d} return load}
function movSkeleton(kind,n){const card='<div class="mov-sk-card" aria-hidden="true"><span class="mov-sk mov-sk-img"></span><span class="mov-sk mov-sk-line w40"></span><span class="mov-sk mov-sk-line w80"></span><span class="mov-sk mov-sk-line w60"></span></div>';
 const row='<div class="mov-sk-row" aria-hidden="true"><span class="mov-sk mov-sk-dot"></span><span class="mov-sk-main"><span class="mov-sk mov-sk-line w60"></span><span class="mov-sk mov-sk-line w80"></span></span><span class="mov-sk mov-sk-price"></span></div>';
 return '<div class="mov-skeletons '+(kind==='row'?'rows':'cards')+'" role="status" aria-label="Loading">'+(kind==='row'?row:card).repeat(n||3)+'</div>'}
const _prefetched=new Set();
function movPrefetch(href){try{const u=new URL(href,location.href);if(u.origin!==location.origin||!/\.html$/.test(u.pathname))return;const key=u.pathname;if(_prefetched.has(key)||key===location.pathname)return;_prefetched.add(key);const l=document.createElement('link');l.rel='prefetch';l.href=u.pathname;l.as='document';document.head.appendChild(l)}catch(e){}}
function movPrefetchNav(){const pages=['index.html','destinations.html','explore.html','transport.html','hubs.html','wisdom.html'];
 document.addEventListener('pointerover',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)movPrefetch(a.getAttribute('href'))},{passive:true});
 document.addEventListener('touchstart',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)movPrefetch(a.getAttribute('href'))},{passive:true});
 const idle=()=>{if(navigator.connection&&navigator.connection.saveData)return;pages.forEach((p,i)=>setTimeout(()=>movPrefetch(p),i*350))};
 if('requestIdleCallback'in window)requestIdleCallback(idle,{timeout:4000});else setTimeout(idle,2500)}
const T={en:{destHeroAlt:'Agadir hillside with the national motto painted on the slope, the Oufella kasbah walls above and the beachfront below',phrasesH2:'Phrases worth having',phrasesNote:'Darija first, with Arabic. The meaning is underneath.',skip:'Skip to trip planner',navprimary:'Primary',navmobile:'Mobile',maplabel:'Map of Agadir with ALSA bus stop pins',chipTransport:'Transport',chipDest:'Destinations',chipPlanner:'Trip Planner',statStations:'Amalway stations',statLines:'Alsa lines',searchph:'Souk, Marina, airport…',planFromPh:'Where are you?',planToPh:'Where are you going?',amalwaySummary:'Amalway — 34 stations (Port → El Hajeb)',amalwayNote:'34 stations, Port → El Hajeb.',agadirfirst:'Agadir first',timenotpub:'',title:'Movocco — Travel · Plan · Explore Morocco',metadesc:'Plan trips in Agadir: bus, Amalway Trambus, taxi, walking and ride apps.',kindCentre:'Centre',kindBeach:'Beach',kindMarket:'Market',kindMarina:'Marina',kindLandmark:'Landmark',kindStation:'Station',kindVillage:'Village',kindAttraction:'Attraction',kindAirport:'Airport',destKnow:'Know before you go',destAbout:'About this place',destGettingThere:'Getting there',destReady:'Ready to go?',destReadyBody:'Plan the trip from the city centre and compare every way to get there.',destBrowse:'Browse other places',destNotFound:'That place is not here.',destH1:'Find the best way to your <em>destination.</em>',destTitle:'Destinations',planKicker:'Plan your trip',destIntro:'Pick where you are going and see every way to get there, with prices.',destSearchPh:'Search places',destEmpty:'No place matches that search',destOpen:'See how to get there →',destFromCentre:'From Talborjt (city centre)',destDetailStop:'Nearest ALSA stop',destDetailCoords:'Coordinates',pricesH2:'Fares',destAll:'All destinations',hubsKicker:'Where you change',hubsH1:'Hubs and interchanges.',hubsIntro:'The places in Agadir where one mode ends and another begins: what leaves from each.',hubsNote:'',hubLeaves:'What leaves from here',hubCoords:'Coordinates',hubCoordOwner:'14 Dec 2026',hubCoordNone:'',hubSources:'Sources',hubDests:'Departures',kindGrandTaxiStation:'Grand taxi station',kindPetitTaxiStation:'Petit taxi station',kindTaxiRank:'Petit and grand taxi rank',hubStop:'Nearest ALSA stop',hubPlan:'Plan a trip from here',kindBusStation:'Bus station',kindTramEnd:'Trambus terminus',kindTaxiStand:'Taxi stand',homeKicker:'Your Morocco, your journey',homeH1:'Explore <em>Morocco</em><br>Your Way.',homeIntro:'Find the best way to get from one place to another. Compare transport options, discover local boarding points and explore Morocco with confidence.',homeTag1:'◈ All transport',homeTag2:'⌖ Real boarding points',homeTag3:'✦ Local travel tips',homeTabRoute:'↗ Plan a route',homeTabPlaces:'⌖ Explore places',homeTabTransport:'▣ Find transport',homeSearch:'⌕ Search routes →',homePlacesKicker:'Places worth the journey',homePlacesH2:'Discover Agadir',homePromise1:'Clear route options',homePromise1b:'Compare how to travel',homePromise2:'Know where to go',homePromise2b:'Find starting points',homePromise3:'Travel with context',homePromise3b:'Prices and boarding points',accounttitle:'Help other travellers',homeNoMatch:'Pick two places from the list to see how to get there.',savedKicker:'Your travel shortlist',savedH1:'Saved journeys',savedIntro:'Kept on this device only.',savedEmptyTitle:'Your adventure list is empty',savedEmptyBody:'When you find a route you like, save it and it will appear here.',savedFind:'Find a journey →',saveBtn:'♡ Save',savedBtn:'♥ Saved',removeBtn:'Remove',savedGone:'This option is not available any more.',transKicker:'Understand the journey',transH1:'How Agadir moves.',transIntro:'Bus, Trambus, taxis, walking and ride apps in Agadir.',transLink:'Compare a trip →',transNote:'',navHome:'Home',navDestinations:'Plan',navExplore:'Explore',navWisdom:'Local Wisdom',navTransport:'Guide',navHubs:'Stations',navAccount:'Account',navSignIn:'Sign in / Sign up',navDashboard:'Dashboard',more:'More pages',navSaved:'Saved journeys',myTrips:'My trips',plan:'Plan',guide:'Guide',prices:'Prices',phrases:'Darija phrases',h1:'Travel · Plan ·<br><em>Explore Morocco.</em>',sub:'Bus, Trambus, taxi, walking and ride apps — compared by price.',s1:'city bus & Trambus',plan2:'Plan your trip',search:'Search places',from:'From',to:'To',go:'Find fastest →',hint:'Fastest first — or sort by price, closest or comfort.',map:'Agadir map',mapnote:'OpenStreetMap · ALSA stop pins · directions open in Google Maps',guide2:'Guide — popular trips',modes:'Ways to move',prices2:'Prices',phrases2:'Spoken Darija phrases',honest:'',foot:'Travel · Plan · Explore Morocco',sortBy:'Sort by',sortPrice:'Price',sortClosest:'Closest',sortComfort:'Most comfortable',sortFastest:'Fastest',sortTransfers:'Fewest transfers',sortRecommended:'Recommended',sortLowest:'Lowest price',planFilterLab:'Transport',planModify:'Modify search',planJourneys:'{n} journeys',planJourney1:'1 journey',plan2H1:'Where would you like to go?',plan2Intro:'Find your way around Morocco. Compare transport options, discover local boarding points and explore Morocco with confidence.',plan2Discover:'Discover',plan2Compare:'Compare',plan2Navigate:'Navigate',plan2Date:'Date (optional)',plan2PickFrom:'Pick start on map',plan2PickTo:'Pick destination on map',plan2CompareH:'Compare every option',plan2CompareB:'Price, time, transfers and walking — side by side. Unknown prices stay unknown.',plan2NavH:'Understand your journey',plan2NavB:'Where to start, where to board, what to pay and where to get off.',plan2MapNote:'',plan2Nearby:'Nearby stations',plan2TransportInfo:'Transport information',plan2TransportB:'Bus, Trambus, taxis, walking and ride apps — how each one works in Agadir.',plan2All:'All transport',plan2Direct:'Direct · no transfers',plan2Transfers:'transfers',plan2Fare:'Fare',plan2Duration:'Duration',plan2Walking:'Walking',plan2WalkTo:'Walk to {stop}',plan2WalkFrom:'Then walk from {stop}',plan2Door:'Door to door',plan2UnknownTime:'Time not published',plan2Details:'See journey →',plan2Selected:'Selected journey',plan2Start:'Start at {place}',plan2Board:'Board at {stop}',plan2Ride:'Take {mode} towards {place}',plan2GetOff:'Get off at {stop}',plan2Arrive:'Arrive at {place}',plan2Pay:'Pay: {fare}',plan2NoFilter:'No option for this transport on this trip.',plan2FromHere:'from {place}',plan2Station:'Station',plan2SaveNote:'Save this journey for later.',unknown:'Price unknown',dirs:'Directions in Google Maps ↗',openin:'Open this trip in Google Maps ↗',cardnote:'Map unavailable offline. These are the ALSA bus stops nearest each end of the trip, with their coordinates from the dataset — a stop is not a doorway, so allow a short walk at each end.',stoplabel:'Stop',checked:'',nodirect:'',walkest:'about {m} min on foot',time:'Time',photonote:'',sameplace:'Same start and destination',sameplace2:'Pick two different places and we compare every verified way to get there, fastest first.',nomatch:'No places match your search',searching:'Finding the fastest way…',swaplabel:'Swap start and destination',langlabel:'Switch to French',tripgo:'Plan this trip',mapoff:'Still sketch of the two stops. The map tiles could not load just now; the coordinates and the Google Maps link are below.',maperr:'Carte fixe des deux arrêts.',skdist:'Straight-line distance',north:'North',free:'Free',metered:'Metered',planPickBoth:'Pick a start and a destination.',planSame:'Start and destination are the same place — pick two different places.',geoBtn:'Use my location',pickBtn:'Pick on map',pickTitle:'Pick a stop on the map',pickHint:'Tap the map. We snap to the nearest stop we hold and show the walk to it.',pickNearest:'Nearest stop',pickWalk:'walk',pickAbout:'about {m} min at 4.5 km/h',pickFar:'That point is far from any stop we hold — the nearest is {km} km away. You can still plan from it, or pick another stop.',pickConfirm:'Use this stop',pickCancel:'Cancel',pickChosen:'chosen on the map',resCount:'{n} options for {a} to {b}',bandKicker:'Five ways · tap one',bandH2:'Five ways to get there',bandLead:'Pick a destination and see every way there and what it costs.',bandPromptTpl:'{a} → {b} · tap a way to draw it',bandAriaTpl:'{a} to {b}: five ways to make this trip',bandAria:'Street paths from the start to the destination',bandPick:'Pick a mode to draw its path',bandOsrm:'',bandStillMap:'Path drawn on a still map: the map tiles could not load just now.',bandDrawn:'{mode} drawn. {fare}. {time}.',bandSameCar:'Taxi and app car share the street route; the fare is what differs.',bandNoGeo:'We hold no street path for this pair yet. Start from Talborjt to see the paths.',bandReset:'Show all modes',bandWalkTime:'{m} min (estimate at 4.5 km/h)',bandPath:'Path',bandTapHint:'Tap a mode to draw it',bandApp:'In app',step1t:'Pick where you are going',step1l:'A start and a destination.',step2t:'See every way there',step2l:'Five ways, side by side.',step3t:'Know what each costs',step3l:'Every fare with the date we checked.',step1alt:'The From and To fields with Search routes.',step2alt:'Five ways with their fares.',step3alt:'The cheapest badge, the fare and the date we checked it.',stepsAria:'How this works',stepAnn:'Step {n} of 3: {t}',wayFare:'Fare',wayCheap:'Cheapest',wayDirs:'Directions ↗',wayNoTime:'Time not published',wayChecked:'Checked {d}',wayNoFare:'No verified fare in our data. We do not guess it.',resH1:'How to make this journey',rsSnap:'snapped to {hub} · {km} km',rsSnapHere:'this is a hub we hold',rsTo:'to',
roadHubLine:'From {place}, the nearest hub we hold is {hub}, {km} km away.',roadHubSelf:'{place} is itself a hub we hold coordinates for.',rstepH:'What just happened',rstep1T:'Where you are',rstep1B:'Pick your start from the places we hold. Nothing here is invented: if we do not hold a place, you cannot pick it.',rstep2T:'It snaps to a hub we hold',rstep2B:'Your start lands on the nearest stop or hub we have coordinates for, and we say how far that is.',rstep3T:'Every option leaves that hub',rstep3B:'Bus, Trambus, petit taxi, grand taxi, walking and the ride apps, each with the price we hold and where that price came from.',rstep4T:'Unknown stays unknown',rstep4B:'Where no verified price exists, the road says unknown. We never turn a missing fare into an estimate.',geoPicked:'From set to',geoFar:'You look far from Agadir, so no place was picked. Nothing changed.',geoDenied:'Location permission was refused. Nothing changed.',geoTimeout:'Location took too long. Nothing changed.',geoUnavailable:'This browser cannot give a location. Nothing changed.',hubMap:'Where the hubs are',hubMapH2:'Pick a station on the map',hubsMapOff:'Still map of the hubs. The map tiles could not load just now.',stillAttr:'Map image built from OpenStreetMap tiles, bundled with the site (no tile request at runtime).',roadKicker:'The Movocco roadmap',roadH2:'Your journey, step by step',roadIntro:'Travel · Plan · Explore Morocco — start in Agadir today, then follow the road as Movocco grows.',road1T:'Plan your route',road1B:'Compare verified ways to travel, fastest first.',road2T:'Choose your mode',road2B:'Bus, Trambus, taxi, walking and ride apps.',road3T:'Learn the guide',road3B:'Fares and local tips.',road4T:'Find your hub',road4B:'Where one mode ends and another begins.',road5T:'Explore destinations',road5B:'Places worth the journey, and how to reach them.',road6T:'Save & account',road6B:'Keep journeys on this device, or sign in to help.',roadGo:'Start here →',roadOpen:'Open →',roadNoLine:'No verified direct line for this pair',hubNearT:'Find your nearest hub',hubNearB:'Use your location, or pick a place — we show the closest hubs we hold coordinates for.',hubGeo:'⌖ Use my location',hubManual:'Or pick a place',hubNearKm:'km away',hubNearNone:'Location unavailable — pick a place instead.',hubNearAsk:'Waiting for location permission…',contactT:'Contact & report a wrong price',contactB:'Seen a different fare, or something wrong? Tell us what you saw and where — a person reviews it, nothing changes automatically.',contactKind:'Type',contactWrong:'Wrong price',contactMsg:'Contact / correction',contactEmail:'Your email (optional)',contactWhat:'What did you see? Where?',contactSend:'Send for review',contactShort:'Please write at least 10 characters.',contactBadEmail:'That email looks invalid.',contactSent:'Sent for review. Thank you!',contactFail:'Could not send. Try again.',phaseNow:'Now',phaseNowB:'Live routes, hubs and destinations.',phaseNext:'Next',phaseNextB:'More towns, same verified-data rule.',phaseLater:'Later',phaseMorocco:'Morocco',phaseLaterB:'City by city, only with checked data.',whyKicker:'What is Movocco?',whyH2:'Moving around Agadir, made clear',whyIntro:'Movocco is a transport guide and trip planner for Agadir: every way to travel between two places, compared in one place.',why1T:'The problem',why1B:'Bus lines, Trambus, taxis and apps each live somewhere else.',why2T:'Who it is for',why2B:'Visitors and residents in Agadir who want to get somewhere without guessing the line, the stop, or the fare.',why3T:'Why Movocco',why3B:'One comparison, fastest first, with prices and boarding points.',featKicker:'Main features',featH2:'What you can do here',feat1T:'Plan a route',feat1B:'From and to, then every verified option.',feat2B:'Five ways branch out from your trip, with prices.',feat3B:'Closest boarding points from where you are.',feat5T:'Transport guide',feat5B:'Bus, Trambus, taxis and apps — fares and tips.',feat6T:'Report a wrong price',feat6B:'Seen a different fare? Tell us, a person reviews it.',howKicker:'How it works',howH2:'Three steps, then go',how1T:'Tell us where',how1B:'Search by landmark, beach or neighbourhood — no exact address needed.',how2T:'Compare every option',how2B:'Time, price, comfort and simplicity, side by side — sort them your way.',how3T:'Move with confidence',how3B:'Step-by-step guidance: where to stand, what to say, what to pay.',planGuideHubs:'See boarding points →',planGuideGo:'Go to {place}',planGuideSay:'Say “{place}?” to the driver',planGuidePay:'Pay: {fare}',planGuidePick:'Pick an option above — tap a card to change it here.',trustKicker:'Trust & credibility',trustH2:'Prices you can check',trustIntro:'Simple fares, boarding points and dates.',ctaKicker:'Ready?',ctaH2:'Plan your first route in Agadir',ctaB:'Fastest first, verified prices, real boarding points.',ctaBtn:'Plan a route →',ctaBtn2:'Explore places',sec2K:'Explore transport',sec2H:'Discover ways to get around',sec2B:'Bus, Trambus, petit taxi, grand taxi, walking and ride apps — every way to move in Agadir, in one place.',sec2Link:'Transport guide →',sec2HubT:'Hubs & boarding points',sec2HubB:'Where one mode ends and another begins.',sec3K:'Explore destinations',sec3H:'Discover places across Morocco',sec3B:'Starting in Agadir today — places worth the journey, and how to reach them.',sec4K:'Compare journeys',sec4H:'Prices, durations, transfers',sec4B:'Choose where you are and where you want to go — every option compared, fastest first.',sec5H:'Three simple steps',sec6K:'About Movocco',sec6H:'Mission, vision, purpose',sec6MissionT:'Mission',sec6MissionB:'Make moving around Morocco clear for everyone: every way to travel between two places, compared in one place.',sec6VisionT:'Vision',sec6VisionB:'Agadir first, then Souss-Massa, then Morocco city by city — only with checked data, never invented.',sec6PurposeT:'Purpose',sec6PurposeB:'Clear prices and boarding points for every journey.',sec7K:'Footer',arrK:'Arrival',arrH:'You landed in Agadir. Now, how do you <em>actually</em> get around?',arrB:'Petit taxi or grand taxi? Meter or agreed fare? Which bus to Taghazout? Movocco answers before you have to ask.',arrAns:'Movocco answers before you have to ask.',arr1T:'Which taxi is which colour?',arr1B:'Petit taxis stay inside the city and run on the meter. Grand taxis are shared, leave when full, and go further.',arr2T:'Is there a fixed fare or a meter?',arr2B:'City bus and Trambus are 5 DH inside Agadir. Compare every option before you ride.',arr3T:'Where does the bus to Taghazout leave from?',arr3B:'See the real boarding point, the line and the fare — step by step.',everyH:'One place. <em>Every way</em> to move.',wisK:'Local wisdom',wisH:"Travel like you've <em>been here</em> before.",wisIntro:'Practical, respectful know-how from the people who move here every day, built right into every route.',wisTap:'Tap or hover to translate',wis1T:'Grand taxis leave when full',wis1B:'Shared grand taxis leave when every seat is full.',wis2T:'Agree before you ride',wis2B:'Agree on the fare before the ride begins.',wis3T:'Board at the real stop',wis3B:'Petit taxis stay inside the city limits.',ph1:'Hello',ph3:'Thank you',ph4:'How much?',ph5:"OK, that's fine",ph6:'Please',ph7:'Yes / No',ph8:'Where is…?',ph9:'Stop here',ph10:'Too expensive',ph11:'Excuse me',ph12:'Goodbye',dest5K:'Souss-Massa first',dest5H:'Explore destinations',dest5B:'Discover places across the Agadir region.',dest5By:'Reachable by',dest5By1:'Petit taxi · City bus',dest5By2:'Grand taxi · Bus',dest5By3:'Grand taxi',dest5By4:'Intercity bus · Grand taxi',dest5By5:'Intercity bus · Grand taxi',dest5By6:'Grand taxi',dest5By7:'Grand taxi',destSecH:'Souss-Massa first',trustK:'About Movocco',trustH:'Built to make Agadir easy to move in.',faqK:'Questions',faqH:'Good to know',faq1Q:'Is Movocco free?',faq1A:'New users get a free 7-day trial. After that, it is 100 DH a week or 300 DH a month.',faq2Q:'Which places are covered?',faq2A:'Agadir today, including Taghazout and the airport. Souss-Massa is next, then Morocco city by city — only where the data is checked.',faq3Q:'Can I book a ride in Movocco?',faq3A:'No. Movocco shows you every option, its price and where to board — you pay the driver or the app directly, like a local.',faq4Q:'What if a price is wrong?',faq4A:'Tell us below what you saw and where. A person reviews every report before anything changes.',finalH:'Your Morocco, without the guesswork',sec7H:'Contact, help, useful links',heroHow:'See how it works',phoneK:'Compare every option',phoneGrand:'Grand taxi',phoneGrandSub:'Shared · leaves when full',phoneBest:'Best route',phoneRide:'Ride apps',phoneRideSub:'Door to door',phoneBus:'City bus',phoneTram:'Amalway Trambus',phoneTaxi:'Petit taxi',phoneWalk:'Walking',phWhere:'Where to, today?',phSearchQ:'Taghazout surf point',phNearby:'Nearby landmarks',phBusSub:'Fixed stops · L32 direct',phGuideK:'Step 2 of 3 · Grand taxi',phGuideH:'Find the grand taxis by the roundabout.',phStep1:'Walk to the grand taxi stand',phStep2:'Say “Taghazout?” to the driver',phStep3:'Agree the fare before you go',phSayK:'Say it locally',phSayB:'“How much?”',phoneNote:'Fastest first — or sort your way'},
fr:{destHeroAlt:'La colline d\'Agadir avec la devise nationale peinte sur le versant, les murs de la kasbah Oufella au-dessus et le front de mer en contrebas',phrasesH2:'Des phrases utiles',phrasesNote:'La darija d\'abord, avec l\'arabe. Le sens est dessous.',skip:'Aller au planificateur de trajet',navprimary:'Navigation principale',navmobile:'Navigation mobile',maplabel:'Carte d\'Agadir avec les arrêts de bus ALSA',chipTransport:'Transport',chipDest:'Destinations',chipPlanner:'Planificateur de trajet',statStations:'stations Amalway',statLines:'lignes Alsa',searchph:'Souk, Marina, aéroport…',planFromPh:'Vous êtes où ?',planToPh:'Vous allez où ?',amalwaySummary:'Amalway — 34 stations (Port → El Hajeb)',amalwayNote:'34 stations, Port → El Hajeb.',agadirfirst:'Agadir d\'abord',timenotpub:'',title:'Movocco — Voyager · Planifier · Explorer le Maroc',metadesc:'Planifiez vos trajets à Agadir : bus, Trambus Amalway, taxi, marche et applis.',kindCentre:'Centre',kindBeach:'Plage',kindMarket:'Marché',kindMarina:'Marina',kindLandmark:'Repère',kindStation:'Station',kindVillage:'Village',kindAttraction:'Attraction',kindAirport:'Aéroport',destKnow:'À savoir avant de partir',destAbout:'À propos de ce lieu',destGettingThere:'Comment y aller',destReady:'Prêt à partir ?',destReadyBody:'Planifiez le trajet depuis le centre-ville et comparez tous les moyens pour y aller.',destBrowse:'Voir d\'autres lieux',destNotFound:'Ce lieu n\'est pas ici.',destH1:'Trouvez le meilleur moyen pour aller à votre <em>destination.</em>',destTitle:'Destinations',planKicker:'Planifier votre trajet',destIntro:'Choisissez où vous allez. Voyez tous les moyens pour y arriver, avec les prix.',destSearchPh:'Rechercher un lieu',destEmpty:'Aucun lieu ne correspond',destOpen:'Voir comment y aller →',destFromCentre:'Depuis Talborjt (centre-ville)',destDetailStop:'Arrêt ALSA le plus proche',destDetailCoords:'Coordonnées',pricesH2:'Tarifs',destAll:'Tous les lieux',hubsKicker:'Où l\'on change',hubsH1:'Pôles et correspondances.',hubsIntro:'Les lieux d\'Agadir où un mode s\'arrête et un autre commence : ce qui part de chacun.',hubsNote:'',hubLeaves:'Ce qui part d\'ici',hubCoords:'Coordonnées',hubCoordOwner:'14 déc. 2026',hubCoordNone:'',hubSources:'Sources',hubDests:'Départs',kindGrandTaxiStation:'Station de grands taxis',kindPetitTaxiStation:'Station de petits taxis',kindTaxiRank:'Station de petits et grands taxis',hubStop:'Arrêt ALSA le plus proche',hubPlan:'Planifier un trajet depuis ici',kindBusStation:'Gare routière',kindTramEnd:'Terminus Trambus',kindTaxiStand:'Station de taxis',homeKicker:'Votre Maroc, votre voyage',homeH1:'Visitez le <em>Maroc</em><br>à votre façon.',homeIntro:'Trouvez le meilleur moyen d\'aller d\'un endroit à un autre. Comparez les transports, trouvez où monter, et visitez le Maroc sans stress.',homeTag1:'◈ Tous les transports',homeTag2:'⌖ Les vrais endroits pour monter',homeTag3:'✦ Conseils des gens d’ici',homeTabRoute:'↗ Planifier un trajet',homeTabPlaces:'⌖ Explorer les lieux',homeTabTransport:'▣ Trouver un transport',homeSearch:'⌕ Chercher un trajet →',homePlacesKicker:'Des lieux qui valent le détour',homePlacesH2:'Découvrir Agadir',homePromise1:'Des options claires',homePromise1b:'Comparez les moyens',homePromise2:'Savoir où aller',homePromise2b:'Trouvez les points de départ',homePromise3:'Voyager avec le contexte',homePromise3b:'Prix et points de montée',accounttitle:'Aidez les autres voyageurs',homeNoMatch:'Choisissez deux lieux de la liste pour voir comment y aller.',savedKicker:'Votre sélection de trajets',savedH1:'Trajets enregistrés',savedIntro:'Gardés sur cet appareil seulement.',savedEmptyTitle:'Votre liste est vide',savedEmptyBody:'Quand un trajet vous plaît, enregistrez-le : il apparaîtra ici.',savedFind:'Trouver un trajet →',saveBtn:'♡ Enregistrer',savedBtn:'♥ Enregistré',removeBtn:'Retirer',savedGone:'Cette option n\'est plus disponible.',transKicker:'Comprendre le trajet',transH1:'Comment on se déplace à Agadir.',transIntro:'Bus, Trambus, taxis, marche et applis à Agadir.',transLink:'Comparer un trajet →',transNote:'',navHome:'Accueil',navDestinations:'Plan',navExplore:'Explorer',navWisdom:'Conseils locaux',navTransport:'Guide',navHubs:'Stations',navAccount:'Compte',navSignIn:'Connexion / Inscription',navDashboard:'Tableau de bord',more:'Plus de pages',navSaved:'Enregistrés',myTrips:'Mes trajets',plan:'Planifier',guide:'Guide',prices:'Tarifs',phrases:'Phrases en darija',h1:'Voyager · Planifier ·<br><em>Explorer le Maroc.</em>',sub:'Bus, Trambus, taxi, marche et applis — comparés par prix.',s1:'bus urbain & Trambus',plan2:'Planifiez votre trajet',search:'Rechercher un lieu',from:'Départ',to:'Arrivée',go:'Trouver le plus rapide →',hint:'Le plus rapide d\'abord — ou triez par prix, le plus proche ou le confort.',map:'Carte d\'Agadir',mapnote:'OpenStreetMap · arrêts ALSA · itinéraire dans Google Maps',guide2:'Guide — trajets populaires',modes:'Moyens de transport',prices2:'Tarifs',phrases2:'Phrases parlées en darija',honest:'',foot:'Voyager · Planifier · Explorer le Maroc',sortBy:'Trier par',sortPrice:'Prix',sortClosest:'Le plus proche',sortComfort:'Le plus confortable',sortFastest:'Le plus rapide',sortTransfers:'Moins de changements',sortRecommended:'Recommandé',sortLowest:'Prix le plus bas',planFilterLab:'Transport',planModify:'Changer la recherche',planJourneys:'{n} trajets',planJourney1:'1 trajet',plan2H1:'Où voulez-vous aller ?',plan2Intro:'Trouvez votre chemin au Maroc. Comparez les transports, trouvez où monter et explorez le Maroc en confiance.',plan2Discover:'Découvrir',plan2Compare:'Comparer',plan2Navigate:'Voyager',plan2Date:'Date (si vous voulez)',plan2PickFrom:'Choisir le départ sur la carte',plan2PickTo:'Choisir la destination sur la carte',plan2CompareH:'Comparez tous les choix',plan2CompareB:'Prix, temps, changements et marche — côte à côte. Un prix inconnu reste inconnu.',plan2NavH:'Comprenez votre trajet',plan2NavB:'Où commencer, où monter, quoi payer et où descendre.',plan2MapNote:'',plan2Nearby:'Stations proches',plan2TransportInfo:'Infos transport',plan2TransportB:'Bus, Trambus, taxis, marche et applications — comment chacun marche à Agadir.',plan2All:'Tous les transports',plan2Direct:'Direct · sans changement',plan2Transfers:'changements',plan2Fare:'Prix',plan2Duration:'Temps',plan2Walking:'Marche',plan2WalkTo:'Marchez jusqu\'à {stop}',plan2WalkFrom:'Puis marchez depuis {stop}',plan2Door:'Porte à porte',plan2UnknownTime:'Temps non publié',plan2Details:'Voir le trajet →',plan2Selected:'Trajet choisi',plan2Start:'Commencez à {place}',plan2Board:'Montez à {stop}',plan2Ride:'Prenez {mode} vers {place}',plan2GetOff:'Descendez à {stop}',plan2Arrive:'Arrivez à {place}',plan2Pay:'Payez : {fare}',plan2NoFilter:'Aucun choix pour ce transport sur ce trajet.',plan2FromHere:'depuis {place}',plan2Station:'Station',plan2SaveNote:'Gardez ce trajet pour plus tard.',unknown:'Prix inconnu',dirs:'Itinéraire Google Maps ↗',openin:'Ouvrir ce trajet dans Google Maps ↗',cardnote:'Carte indisponible hors ligne. Voici les arrêts ALSA les plus proches de chaque extrémité, avec leurs coordonnées issues des données — un arrêt n\'est pas une porte, prévoyez une courte marche à chaque bout.',stoplabel:'Arrêt',checked:'',nodirect:'',walkest:'environ {m} min à pied',time:'Temps',photonote:'',sameplace:'Même départ et arrivée',sameplace2:'Choisissez deux lieux différents et nous comparons chaque moyen vérifié, du plus rapide au plus lent.',nomatch:'Aucun lieu ne correspond',searching:'Recherche du plus rapide…',swaplabel:'Inverser départ et arrivée',langlabel:'Switch to English',tripgo:'Planifier ce trajet',mapoff:'Croquis fixe des deux arrêts. La carte ne charge pas pour le moment ; les coordonnées et le lien Google Maps sont en bas.',maperr:'Carte fixe des deux arrêts.',skdist:'Distance à vol d\'oiseau',north:'Nord',free:'Gratuit',metered:'Au compteur',planPickBoth:'Choisissez un départ et une arrivée.',planSame:'Le départ et l\'arrivée sont le même lieu — choisissez deux lieux différents.',geoBtn:'Ma position',pickBtn:'Choisir sur la carte',pickTitle:'Choisir un arrêt sur la carte',pickHint:'Touchez la carte : nous nous calons sur l\'arrêt le plus proche et affichons la marche jusque-là.',pickNearest:'Arrêt le plus proche',pickWalk:'à pied',pickAbout:'environ {m} min à 4,5 km/h',pickFar:'Ce point est loin de tout arrêt que nous détenons — le plus proche est à {km} km. Vous pouvez quand même planifier depuis là, ou choisir un autre arrêt.',pickConfirm:'Utiliser cet arrêt',pickCancel:'Annuler',pickChosen:'choisi sur la carte',resCount:'{n} options de {a} à {b}',bandKicker:'Cinq moyens · touchez-en un',bandH2:'Cinq moyens pour y aller',bandLead:'Choisissez un lieu et voyez chaque moyen pour y aller, avec le prix.',bandPromptTpl:'{a} → {b} · touchez un mode pour le tracer',bandAriaTpl:'{a} à {b} : cinq façons de faire ce trajet',bandAria:'Trajets par la rue du départ à l\'arrivée',bandPick:'Choisissez un mode pour tracer son trajet',bandOsrm:'',bandStillMap:'Tracé sur une carte fixe : la carte ne charge pas pour le moment.',bandDrawn:'{mode} tracé. {fare}. {time}.',bandSameCar:'Taxi et applis partagent le même tracé ; seul le tarif change.',bandNoGeo:'Nous n\'avons pas encore de tracé pour cette paire. Partez de Talborjt pour voir les tracés.',bandReset:'Voir tous les modes',bandWalkTime:'{m} min (estimation à 4,5 km/h)',bandPath:'Tracé',bandTapHint:'Touchez un mode pour le tracer',bandApp:"Dans l'app",step1t:'Choisir votre destination',step1l:'Un départ et une arrivée.',step2t:'Voir toutes les façons',step2l:'Cinq modes, côte à côte.',step3t:'Savoir ce que ça coûte',step3l:'Chaque tarif avec sa date de vérification.',step1alt:'Les champs Départ et Arrivée avec le bouton Rechercher.',step2alt:'Cinq modes avec leurs tarifs.',step3alt:'Le badge le moins cher, le tarif et la date de vérification.',stepsAria:'Comment ça marche',stepAnn:'Étape {n} sur 3 : {t}',wayFare:'Tarif',wayCheap:'Le moins cher',wayDirs:'Itinéraire ↗',wayNoTime:'Horaire non publié',wayChecked:'Vérifié le {d}',wayNoFare:"Aucun tarif vérifié dans nos données. Nous ne l'inventons pas.",resH1:'Comment faire ce trajet',rsSnap:'calé sur {hub} · {km} km',rsSnapHere:'c\'est un pôle que nous détenons',rsTo:'vers',
roadHubLine:'Depuis {place}, le pôle le plus proche que nous détenons est {hub}, à {km} km.',roadHubSelf:'{place} est elle-même un pôle dont nous détenons les coordonnées.',rstepH:'Ce qui vient de se passer',rstep1T:'Où vous êtes',rstep1B:'Choisissez votre départ parmi les lieux que nous détenons. Rien n\'est inventé : un lieu absent ne peut pas être choisi.',rstep2T:'Nous le calons sur un pôle réel',rstep2B:'Votre départ se cale sur l\'arrêt ou le pôle le plus proche dont nous avons les coordonnées, et nous indiquons la distance.',rstep3T:'Toutes les options partent de ce pôle',rstep3B:'Bus, Trambus, petit taxi, grand taxi, marche et applis, chacune avec son prix.',rstep4T:'Inconnu reste inconnu',rstep4B:'Faute de prix vérifié, la route affiche inconnu. Nous ne transformons jamais un tarif manquant en estimation.',geoPicked:'Départ réglé sur',geoFar:'Vous semblez loin d\'Agadir : aucun lieu choisi. Rien n\'a changé.',geoDenied:'Localisation refusée. Rien n\'a changé.',geoTimeout:'La localisation a pris trop de temps. Rien n\'a changé.',geoUnavailable:'Ce navigateur ne peut pas fournir de position. Rien n\'a changé.',hubMap:'Où sont les pôles',hubMapH2:'Choisissez une station sur la carte',hubsMapOff:'Carte fixe des pôles. La carte ne charge pas pour le moment.',stillAttr:'Image de carte construite à partir des tuiles OpenStreetMap, intégrée au site (aucune requête de tuiles à l\'exécution).',roadKicker:'La route Movocco',roadH2:'Votre trajet, étape par étape',roadIntro:'Voyager · Préparer · Visiter le Maroc — commencez à Agadir aujourd\'hui, puis suivez la route quand Movocco grandit.',road1T:'Préparez votre trajet',road1B:'Comparez les moyens vérifiés, du plus rapide au plus lent.',road2T:'Choisissez votre transport',road2B:'Bus, Trambus, taxi, marche et applications.',road3T:'Découvrez le guide',road3B:'Prix et conseils des gens d\'ici.',road4T:'Trouvez votre station',road4B:'Là où un transport s\'arrête et un autre commence.',road5T:'Voir les lieux à visiter',road5B:'Des lieux qui valent le voyage, et comment y aller.',road6T:'Enregistrés et compte',road6B:'Gardez vos trajets sur cet appareil, ou connectez-vous pour aider.',roadGo:'Commencer →',roadOpen:'Ouvrir →',roadNoLine:'Aucune ligne directe vérifiée pour cette paire',hubNearT:'Trouvez la station la plus proche',hubNearB:'Utilisez votre position, ou choisissez un lieu — on vous montre les stations les plus proches.',hubGeo:'⌖ Utiliser ma position',hubManual:'Ou choisissez un lieu',hubNearKm:'km',hubNearNone:'Position indisponible — choisissez un lieu.',hubNearAsk:'En attente de l\'autorisation de position…',contactT:'Contact et signaler un prix faux',contactB:'Un prix différent, ou une erreur ? Dites-nous ce que vous avez vu et où — une personne va vérifier, rien ne change tout seul.',contactKind:'Type',contactWrong:'Prix faux',contactMsg:'Contact / correction',contactEmail:'Votre e-mail (pas obligatoire)',contactWhat:'Qu’avez-vous vu ? Où ?',contactSend:'Envoyer',contactShort:'Écrivez au moins 10 lettres.',contactBadEmail:'Cet e-mail semble faux.',contactSent:'Envoyé. Merci !',contactFail:'Envoi impossible. Réessayez.',phaseNow:'Maintenant',phaseNowB:'Trajets, stations et lieux en ligne.',phaseNext:'Ensuite',phaseNextB:'Plus de villes, même règle : des infos vérifiées.',phaseLater:'Plus tard',phaseMorocco:'Maroc',phaseLaterB:'Ville par ville, seulement avec des infos vérifiées.',whyKicker:'C\'est quoi Movocco ?',whyH2:'Se déplacer à Agadir, simplement',whyIntro:'Movocco est un guide des transports et un aide pour préparer vos trajets à Agadir : tous les moyens de voyager entre deux lieux, comparés au même endroit.',why1T:'Le problème',why1B:'Bus, Trambus, taxis et applications sont chacun dans un endroit différent.',why2T:'Pour qui',why2B:'Les visiteurs et les gens d’Agadir qui veulent arriver quelque part sans deviner la ligne, l’arrêt ou le prix.',why3T:'Pourquoi Movocco',why3B:'Une seule comparaison, du plus rapide au plus lent, avec les prix et les endroits pour monter.',featKicker:'Fonctions principales',featH2:'Ce que vous pouvez faire ici',feat1T:'Préparer un trajet',feat1B:'Départ et arrivée, puis toutes les options vérifiées.',feat2B:'Cinq moyens pour votre trajet, avec les prix.',feat3B:'Les endroits pour monter les plus proches de vous.',feat5T:'Guide des transports',feat5B:'Bus, Trambus, taxis et applications — prix et conseils.',feat6T:'Signaler un prix faux',feat6B:'Un prix différent ? Dites-le nous, une personne va vérifier.',howKicker:'Comment ça marche',howH2:'Trois étapes, puis partez',how1T:'Dites-nous où',how1B:'Cherchez un lieu connu, une plage ou un quartier — pas besoin de l\'adresse exacte.',how2T:'Comparez toutes les options',how2B:'Temps, prix, confort — tout côte à côte. Triez comme vous voulez.',how3T:'Partez sans stress',how3B:'On vous guide étape par étape : où attendre, quoi dire, combien payer.',planGuideHubs:'Voir où monter →',planGuideGo:'Allez à {place}',planGuideSay:'Dites « {place} ? » au chauffeur',planGuidePay:'Prix : {fare}',planGuidePick:'Choisissez un moyen au-dessus — touchez une carte pour changer ici.',trustKicker:'Confiance & crédibilité',trustH2:'Des prix que vous pouvez vérifier',trustIntro:'Des tarifs simples, des points de montée et des dates.',ctaKicker:'Prêt ?',ctaH2:'Préparez votre premier trajet à Agadir',ctaB:'Le plus rapide en premier, des prix vrais, les vrais endroits pour monter.',ctaBtn:'Préparer un trajet →',ctaBtn2:'Voir les lieux',sec2K:'Voir les transports',sec2H:'Voir comment vous déplacer',sec2B:'Bus, Trambus, petit taxi, grand taxi, marche et applications — tous les moyens de vous déplacer à Agadir, au même endroit.',sec2Link:'Guide des transports →',sec2HubT:'Stations et endroits pour monter',sec2HubB:'Là où un transport s\'arrête et un autre commence.',sec3K:'Voir les lieux à visiter',sec3H:'Découvrez des lieux dans tout le Maroc',sec3B:'On commence par Agadir aujourd\'hui — des lieux qui valent le voyage, et comment y aller.',sec4K:'Comparer les trajets',sec4H:'Prix, temps, changements',sec4B:'Choisissez où vous êtes et où vous allez — toutes les options comparées, de la plus rapide à la plus lente.',sec5H:'Trois étapes simples',sec6K:'À propos de Movocco',sec6H:'Mission, vision, but',sec6MissionT:'Mission',sec6MissionB:'Rendre les déplacements au Maroc simples pour tous : tous les moyens de voyager entre deux lieux, comparés au même endroit.',sec6VisionT:'Vision',sec6VisionB:'Agadir d\'abord, puis Souss-Massa, puis le Maroc ville par ville — seulement avec des infos vérifiées, jamais inventées.',sec6PurposeT:'But',sec6PurposeB:'Des prix clairs et les bons endroits pour monter, pour chaque trajet.',sec7K:'Pied de page',arrK:'Arrivée',arrH:'Vous êtes à Agadir. Comment vous déplacer <em>facilement</em> ?',arrB:'Petit taxi ou grand taxi ? Compteur ou prix fixé avant ? Quel bus pour Taghazout ? Movocco vous répond avant même de demander.',arrAns:'Movocco vous répond avant même de demander.',arr1T:'Quel taxi, quelle couleur ?',arr1B:'Les petits taxis restent en ville et utilisent le compteur. Les grands taxis sont partagés, partent quand ils sont pleins, et vont plus loin.',arr2T:'Prix fixe ou compteur ?',arr2B:'Bus de ville et Trambus : 5 DH dans Agadir. Comparez toutes les options avant de monter.',arr3T:'D\'où part le bus pour Taghazout ?',arr3B:'Le vrai endroit pour monter, la ligne et le prix — étape par étape.',everyH:'Un seul endroit. <em>Tous les moyens</em> de vous déplacer.',wisK:'Conseils des gens d\'ici',wisH:'Voyagez comme si vous <em>connaissiez déjà</em> la ville.',wisIntro:'Des conseils simples des gens qui se déplacent ici tous les jours, dans chaque trajet.',wisTap:'Touchez pour traduire',wis1T:'Les grands taxis partent pleins',wis1B:'Les grands taxis partagés partent quand toutes les places sont prises.',wis2T:'Fixez le prix avant de monter',wis2B:'Fixez le prix avant le début du trajet.',wis3T:'Montez au bon arrêt',wis3B:'Les petits taxis restent dans la ville.',ph1:'Bonjour',ph3:'Merci',ph4:'Combien ?',ph5:'D\'accord',ph6:'S\'il vous plaît',ph7:'Oui / Non',ph8:'Où est… ?',ph9:'Arrêtez ici',ph10:'Trop cher',ph11:'Excusez-moi',ph12:'Au revoir',dest5K:'Souss-Massa d\'abord',dest5H:'Voir les lieux à visiter',dest5B:'Découvrez des lieux dans la région d\'Agadir.',dest5By:'On y va en',dest5By1:'Petit taxi · Bus de ville',dest5By2:'Grand taxi · Bus',dest5By3:'Grand taxi',dest5By4:'Bus entre villes · Grand taxi',dest5By5:'Bus entre villes · Grand taxi',dest5By6:'Grand taxi',dest5By7:'Grand taxi',destSecH:'Souss-Massa d\'abord',trustK:'À propos de Movocco',trustH:'Fait pour vous aider à vous déplacer à Agadir facilement.',faqK:'Questions',faqH:'Bon à savoir',faq1Q:'Movocco est gratuit ?',faq1A:'Les nouveaux utilisateurs ont 7 jours gratuits pour essayer. Après, c\'est 100 DH par semaine ou 300 DH par mois.',faq2Q:'Quels lieux sont couverts ?',faq2A:'Agadir aujourd\'hui, avec Taghazout et l\'aéroport. Souss-Massa ensuite, puis le Maroc ville par ville — seulement là où les infos sont vérifiées.',faq3Q:'Je peux réserver un trajet dans Movocco ?',faq3A:'Non. Movocco vous montre toutes les options, le prix et où monter — vous payez le chauffeur ou l\'application directement, comme les gens d\'ici.',faq4Q:'Et si un prix est faux ?',faq4A:'Dites-nous ci-dessous ce que vous avez vu et où. Une personne vérifie chaque message avant de changer quoi que ce soit.',finalH:'Votre Maroc, sans deviner',sec7H:'Contact, aide, liens utiles',heroHow:'Voir comment ça marche',phoneK:'Comparez toutes les options',phoneGrand:'Grand taxi',phoneGrandSub:'Partagé · part quand il est plein',phoneBest:'Meilleur trajet',phoneRide:'Applications de taxi',phoneRideSub:'De porte à porte',phoneBus:'Bus de ville',phoneTram:'Trambus Amalway',phoneTaxi:'Petit taxi',phoneWalk:'À pied',phWhere:'Où aller aujourd\'hui ?',phSearchQ:'Spot de surf de Taghazout',phNearby:'Lieux proches',phBusSub:'Arrêts fixes · L32 direct',phGuideK:'Étape 2 sur 3 · Grand taxi',phGuideH:'Trouvez les grands taxis près du rond-point.',phStep1:'Allez à la station des grands taxis',phStep2:'Dites « Taghazout ? » au chauffeur',phStep3:'Fixez le prix avant de partir',phSayK:'Dites-le sur place',phSayB:'« Combien ? »',phoneNote:'Le plus rapide en premier — ou triez comme vous voulez'}};
const $=id=>document.getElementById(id);
// Some sources are per-language; print whichever this page is in.
const src=v=>typeof v==='string'?v:(v&&(v[lang]||v.en))||'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=v=>{const d=new Date(v);return isNaN(d)?v:d.toLocaleDateString(lang==='fr'?'fr-MA':'en-GB',{day:'numeric',month:'short',year:'numeric'})};
let currency='DH';try{currency=localStorage.getItem('movocco-currency')||'DH'}catch(e){}
if(!['DH','EUR','USD'].includes(currency))currency='DH';
const CUR_RATE={EUR:0.092,USD:0.10},CUR_SYM={DH:'DH',EUR:'€',USD:'$'};
const fmtMoney=v=>{if(currency==='DH')return v.toLocaleString(lang==='fr'?'fr-MA':'en-GB',{maximumFractionDigits:2})+' DH';
 const x=v*CUR_RATE[currency];return '≈ '+CUR_SYM[currency]+x.toLocaleString(lang==='fr'?'fr-MA':'en-GB',{minimumFractionDigits:x<10?2:0,maximumFractionDigits:x<10?2:1})};
const fmtRange=(lo,hi)=>lo===hi?fmtMoney(lo):(currency==='DH'?'≈ '+lo+'–'+hi+' DH':'≈ '+CUR_SYM[currency]+(lo*CUR_RATE[currency]).toFixed(2)+'–'+(hi*CUR_RATE[currency]).toFixed(2));
const fmtFare=v=>v===null?'—':fmtMoney(v);
function convertDHText(root){if(currency==='DH'||!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/\d\s*DH\b/.test(n.nodeValue)&&!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
 const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
 nodes.forEach(n=>{n.nodeValue=n.nodeValue.replace(/(\d+(?:[.,]\d+)?)\s*DH\b/g,(m,v)=>fmtMoney(parseFloat(v.replace(',','.'))))})}
let _curObs=null;
function watchCurrency(){convertDHText(document.body);
 if(_curObs||typeof MutationObserver==='undefined')return;
 _curObs=new MutationObserver(ms=>{if(currency==='DH')return;ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)convertDHText(n)}))});
 _curObs.observe(document.body,{childList:true,subtree:true})}
const place=id=>D.places.find(p=>p.id===id);
const mode=id=>D.modes.find(m=>m.id===id);
const pin=p=>`${p.lat},${p.lon}`;
function gmap(a,b,m){const tm={walk:'walking',alsa:'transit',amalway:'transit',airport:'transit'}[m]||'driving';
return `https://www.google.com/maps/dir/?api=1&origin=${pin(a)}&destination=${pin(b)}&travelmode=${tm}`}
function mapCard(a,b,skipNote){const row=(p,cls)=>`<li class="stoprow"><span class="stoppin ${cls}" aria-hidden="true"></span><span class="stoptext"><span class="stopname">${esc(p[lang])}</span><span class="stopmeta">${T[lang].stoplabel}: ${esc(p.stop)} · ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}</span></span></li>`;
return `<div class="mapcard"><ul class="stoplist">${row(a,'a')}${row(b,'b')}</ul>${skipNote?'':`<p class="mapcard-note">${T[lang].cardnote}</p>`}<a class="mapcard-link" href="${gmap(a,b,'alsa')}" target="_blank" rel="noopener">${T[lang].openin}</a></div>`}

let _map,_markers=[],_stopPins=[],_routeLine=null;
// Leaflet + OpenStreetMap raster tiles: real interactive maps,
// so Firefox on weak GPUs stays alive. Leaflet is vendored locally.
function leafletOK(){return !!window.L}
function osmTiles(map,onFail,url,opts){
  const tiles=L.tileLayer(url||'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    Object.assign({maxZoom:19,keepBuffer:2,updateWhenIdle:true,attribution:'© OpenStreetMap contributors'},opts||{}));
  let loaded=0,failed=0,done=false;
  tiles.on('tileload',()=>{loaded++});
  tiles.on('tileerror',()=>{failed++;if(!done&&!loaded&&failed>=4){done=true;if(onFail)onFail()}});
  tiles.addTo(map);return tiles}
function leafletMap(el,opts){
  const map=L.map(el,Object.assign({attributionControl:false,zoomControl:true,scrollWheelZoom:false,
    dragging:true,doubleClickZoom:true,touchZoom:true,keyboard:true,zoomSnap:0.25},opts||{}));
  return map}
function pinMarker(map,el,lat,lon){
  return L.marker([lat,lon],{icon:L.divIcon({className:'mv-divicon',html:el,iconSize:[19,19],iconAnchor:[9.5,9.5]}),
    keyboard:false,riseOnHover:true}).addTo(map)}
document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('.pin-gmap'))ev.stopPropagation()},true);
function gmapWalk(lat,lon){return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=walking`}
function pinTip(name,lat,lon){
  const b=document.createElement('b');b.className='pin-tip';
  const s=document.createElement('span');s.textContent=name;b.appendChild(s);
  const a=document.createElement('a');a.className='pin-gmap';a.href=gmapWalk(lat,lon);
  a.target='_blank';a.rel='noopener';
  a.textContent=lang==='fr'?'Y aller à pied · Google Maps ↗':'Walk there · Google Maps ↗';
  a.addEventListener('click',ev=>ev.stopPropagation());
  b.appendChild(a);return b}
const PIN_COLORS={bus:'#0b6ea8',amalway:'#f2762e',petit:'#d99a00',grand:'#7c4dff',intercity:'#0e9f6e',airport:'#d64570',railway:'#5b6b80',dest:'#f2762e'};
const MODE_COLORS={walk:'#0e7c86',alsa:PIN_COLORS.bus,bus:PIN_COLORS.bus,amalway:PIN_COLORS.amalway,petit:PIN_COLORS.petit,grand:PIN_COLORS.grand,app:'#2e5c8a',airport:PIN_COLORS.airport,intercity:PIN_COLORS.intercity,rental:PIN_COLORS.intercity,scooter:'#0e7c86'};
const modeColor=id=>MODE_COLORS[id]||'#c8d3e2';
const PIN_LABELS={en:{bus:'City bus',amalway:'Amalway',petit:'Petit taxi',grand:'Grand taxi',intercity:'Intercity bus',airport:'Airport bus',railway:'Railway',dest:'Destination'},fr:{bus:'Bus de ville',amalway:'Amalway',petit:'Petit taxi',grand:'Grand taxi',intercity:'Bus entre villes',airport:"Bus de l'aéroport",railway:'Train',dest:'Destination'}};
function placeTransport(p){return p.id==='airport'?'airport':p.amalway?'amalway':'bus'}
function mapLegend(anchorId,types){const anchor=$(anchorId);if(!anchor)return;
  let el=document.getElementById(anchorId+'-legend');
  if(!el){el=document.createElement('ul');el.id=anchorId+'-legend';el.className='map-legend';anchor.insertAdjacentElement('afterend',el)}
  el.innerHTML=[...new Set(types)].map(t=>`<li><i style="background:${PIN_COLORS[t]}"></i>${esc(PIN_LABELS[lang][t]||t)}</li>`).join('')}
function mapCredit(el,id){
  if(id&&document.getElementById(id))return;
  const cred=document.createElement('span');cred.className='stillmap-attr';if(id)cred.id=id;
  cred.textContent='© OpenStreetMap contributors | Leaflet';el.insertAdjacentElement('afterend',cred)}
function llBounds(pts){return L.latLngBounds(pts.map(p=>[p.lat,p.lon]))}
function routeLine(a,b){return {type:'Feature',geometry:{type:'LineString',coordinates:[[a.lon,a.lat],[b.lon,b.lat]]}}}
function kmBetween(a,b){const R=6371,dLat=(b.lat-a.lat)*Math.PI/180,dLon=(b.lon-a.lon)*Math.PI/180,la=(a.lat+b.lat)/2*Math.PI/180;
const h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(la)*Math.cos(la)*Math.sin(dLon/2)*Math.sin(dLon/2);return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
// Still map. One OSM-derived image of the Agadir area, built once and served from
// assets/ (no tile request at runtime). It backs the results panel and the hubs map
// wherever tiles cannot load, and the hub pins use the same window maths as the live map so
// both paths put a station in the same place.
const STILL_MAP={src:'assets/map-agadir-area.webp',w:1800,h:1596,west:-9.72,south:30.30,east:-9.38,north:30.56};
const mercY=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
const MAP_MY0=mercY(STILL_MAP.south),MAP_MY1=mercY(STILL_MAP.north);
function stillPx(p){return {x:(p.lon-STILL_MAP.west)/(STILL_MAP.east-STILL_MAP.west)*STILL_MAP.w,
y:(MAP_MY1-mercY(p.lat))/(MAP_MY1-MAP_MY0)*STILL_MAP.h}}
function stillLatLon(x,y){return {lon:STILL_MAP.west+x/STILL_MAP.w*(STILL_MAP.east-STILL_MAP.west),
lat:(2*Math.atan(Math.exp(MAP_MY1-y/STILL_MAP.h*(MAP_MY1-MAP_MY0)))-Math.PI/2)*180/Math.PI}}
function stillWindow(pts,aspect,minSpan){
  const P=pts.map(stillPx);
  const x0=Math.min(...P.map(p=>p.x)),x1=Math.max(...P.map(p=>p.x));
  const y0=Math.min(...P.map(p=>p.y)),y1=Math.max(...P.map(p=>p.y));
  const ms=minSpan||260;
  let w=Math.max((x1-x0)*1.7,ms),h=Math.max((y1-y0)*1.7,ms/aspect);
  // Keep the window inside the bundled image, so a wide spread of points cannot shrink the
  // picture to a stamp in the middle of the panel.
  w=Math.min(w,STILL_MAP.w); h=Math.min(h,STILL_MAP.h);
  if(w/h>aspect){h=Math.min(w/aspect,STILL_MAP.h);w=h*aspect;}else{w=Math.min(h*aspect,STILL_MAP.w);h=w/aspect;}
  const cx=(x0+x1)/2,cy=(y0+y1)/2;
  let wx=cx-w/2,wy=cy-h/2;
  wx=w>=STILL_MAP.w?(STILL_MAP.w-w)/2:Math.min(Math.max(wx,0),STILL_MAP.w-w);
  wy=h>=STILL_MAP.h?(STILL_MAP.h-h)/2:Math.min(Math.max(wy,0),STILL_MAP.h-h);
  return {x:wx,y:wy,w,h};
}
// Position of a point inside a window, in percent, plus the bearing when the point lies
// outside it and its marker has to sit on the frame instead.
function stillPos(win,p){
  const q=stillPx(p),cx=win.x+win.w/2,cy=win.y+win.h/2;
  let x=(q.x-win.x)/win.w*100,y=(q.y-win.y)/win.h*100;
  const out=!(x>=7&&x<=93&&y>=12&&y<=88);
  if(out){const dx=q.x-cx,dy=q.y-cy;
    const k=Math.min(Math.abs((win.w*0.42)/(dx||1e-9)),Math.abs((win.h*0.36)/(dy||1e-9)));
    x=50+dx*k/win.w*100;y=50+dy*k/win.h*100;
    x=Math.min(93,Math.max(7,x));y=Math.min(85,Math.max(14,y));}
  const deg=Math.atan2((q.y-cy)/win.h,(q.x-cx)/win.w)*180/Math.PI;
  return {x,y,out,deg};
}
function stillMapHtml(pins,el,opt){
  opt=opt||{};
  // The panel's shape is fixed in CSS (aspect-ratio), so the window is cut to match it
  // exactly and the image is never stretched.
  const aspect=opt.aspect||(innerWidth<750?1.55:3.3);
  const win=opt.win||stillWindow(pins,aspect,opt.minSpan);
  // Labels that land on top of each other are nudged apart vertically, so a cluster of
  // city stations stays readable.
  const placed=[];const dyOf=[];const ROWS=[0,-30,30,-60,60];
  pins.forEach((p,i)=>{const q=stillPos(win,p);
    let k=0;for(const o of placed){if(Math.abs(o.x-q.x)<16&&Math.abs(o.y+(o.dy||0)-q.y)<9)k++}
    const dy=q.out?0:(ROWS[k]||0);
    placed.push({x:q.x,y:q.y,dy});dyOf[i]=dy});
  const marks=pins.map((p,i)=>{
    const q=stillPos(win,p);
    const anchor=q.out?'':(q.x<20?' anchor-left':q.x>80?' anchor-right':'');
    return `<button type="button" class="smpin${p.cls?' '+p.cls:''}${q.out?' out':''}${anchor}" style="left:${q.x.toFixed(2)}%;top:${q.y.toFixed(2)}%;--a:${q.deg.toFixed(0)}deg;--dy:${dyOf[i]}px"${p.id?` data-hub="${esc(p.id)}"`:''}><i aria-hidden="true"></i><b class="pin-tip"><span>${q.out?esc(p.num||''):esc(p.label)}</span>${q.out?'':`<a class="pin-gmap" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking" target="_blank" rel="noopener">${lang==='fr'?'Y aller à pied · Google Maps ↗':'Walk there · Google Maps ↗'}</a>`}</b></button>`}).join('');
  // The attribution sits under the panel, never on it, so no marker can hide it or sit under it.
  return `<div class="stillwrap"><div class="stillmap" role="img" aria-label="${esc(opt.aria||T[lang].maplabel)}">
<img class="stillmap-img" src="${STILL_MAP.src}" alt="" width="${STILL_MAP.w}" height="${STILL_MAP.h}" decoding="async" style="width:${(STILL_MAP.w/win.w*100).toFixed(2)}%;height:${(STILL_MAP.h/win.h*100).toFixed(2)}%;left:${(-win.x/win.w*100).toFixed(2)}%;top:${(-win.y/win.h*100).toFixed(2)}%">
${marks}</div><span class="stillmap-attr">© OpenStreetMap contributors</span></div>`;
}
function mapFallback(el,a,b,reason){el.classList.add('nogl');
  const msg=reason==='tiles'?T[lang].maperr:T[lang].mapoff;
  el.innerHTML=stillMapHtml([{lat:a.lat,lon:a.lon,label:a[lang],cls:'a'},{lat:b.lat,lon:b.lon,label:b[lang],cls:'b'}],el,{minSpan:260})+`<p class="mapoff">${esc(msg)}</p>`+mapCard(a,b,reason==='tiles');$('glink')?.remove()}
let _tileFail=false;
function drawMap(a,b){
  const el=$('map'); if(!el) return;
  if(!leafletOK()){mapFallback(el,a,b,true);return}
  if(!_map){
    el.classList.remove('nogl');el.innerHTML='';
    try{
      _map=leafletMap(el,{center:[(a.lat+b.lat)/2,(a.lon+b.lon)/2],zoom:12});
      osmTiles(_map,()=>{try{_map.remove()}catch(e){}_map=null;_markers=[];_stopPins=[];_routeLine=null;mapFallback(el,a,b,'tiles')});
      mapCredit(el,'plan-map-cred');
    }catch(e){_map=null;mapFallback(el,a,b,true);return}
  }
  _stopPins.forEach(m=>m.remove());_stopPins=[];
  for(const p of D.places){
    const dot=document.createElement('button');dot.type='button';dot.className='stopdot t-'+placeTransport(p);
    dot.setAttribute('aria-label',`${T[lang].stoplabel}: ${p.stop}`);
    const pop=document.createElement('div');pop.className='stoppop';
    const strong=document.createElement('strong');strong.textContent=p.stop;pop.appendChild(strong);
    const near=document.createElement('span');near.textContent=`${p[lang]} · ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}`;pop.appendChild(near);
    const ga=document.createElement('a');ga.className='pin-gmap';ga.href=gmapWalk(p.lat,p.lon);ga.target='_blank';ga.rel='noopener';
    ga.textContent=lang==='fr'?'Y aller à pied · Google Maps ↗':'Walk there · Google Maps ↗';pop.appendChild(ga);
    _stopPins.push(pinMarker(_map,dot,p.lat,p.lon).bindPopup(pop,{offset:[0,-8],closeButton:false}));
  }
  _markers.forEach(m=>m.remove());_markers=[];
  for(const [pt,cls] of [[a,'a'],[b,'b']]){
    const d=document.createElement('div');d.className='mpin '+cls+(pt===b?' e':'');
    const sp=document.createElement('span');sp.textContent=pt[lang];d.appendChild(sp);
    _markers.push(pinMarker(_map,d,pt.lat,pt.lon));
  }
  if(_routeLine)_routeLine.remove();
  _routeLine=L.polyline([[a.lat,a.lon],[b.lat,b.lon]],
    {color:'#F36D3C',weight:4,dashArray:'8 6',lineCap:'round'}).addTo(_map);
  const padX=innerWidth<600?40:120,padY=innerWidth<600?46:70;
  _map.invalidateSize();
  _map.fitBounds(llBounds([a,b]),{paddingTopLeft:[padX,padY],paddingBottomRight:[padX,padY],maxZoom:14,animate:false});
  mapLegend('map',D.places.map(placeTransport));
  $('glink')?.remove();
}
function options(){if(!$('from')||$('from').tagName!=='SELECT')return;const q=($('search')?.value||'').toLowerCase();const list=D.places.filter(p=>!q||p.en.toLowerCase().includes(q)||p.fr.toLowerCase().includes(q)||p.kind.toLowerCase().includes(q));for(const sel of [$('from'),$('to')]){const v=sel.value;sel.innerHTML=list.length?list.map(p=>`<option value="${esc(p.id)}">${esc(p[lang])}</option>`).join(''):`<option value="" disabled selected>${T[lang].nomatch}</option>`;if(v)sel.value=v}
if(!$('from').value)$('from').value='talborjt';if(!$('to').value||$('to').value===$('from').value)$('to').value='souk'}

// Planner sort options: recommended (default) / lowest price / fastest / fewest transfers.
// Closest = least walking to board (door-to-door first). Comfortable = private car first,
// walking last. Fastest uses a published time when held, else a plain speed ordering by
// mode over the straight-line distance -- used only to order rows, never shown as a time.
const SORTS=['recommended','price','fastest','transfers','closest','comfort'];const PLAN_SORTS=['recommended','price','fastest','transfers'];
let sortBy=(()=>{try{const q=new URLSearchParams(location.search).get('sort');if(PLAN_SORTS.includes(q))return q;const v=localStorage.getItem('movocco-sort-v2');return PLAN_SORTS.includes(v)?v:'recommended'}catch(e){return 'recommended'}})();
const CLOSE_RANK={app:0,petit:0,rental:1,scooter:1,grand:2,amalway:3,alsa:3,airport:3,walk:4};
const COMFORT_RANK={app:0,rental:0,petit:1,scooter:2,grand:3,amalway:4,airport:5,alsa:5,walk:6};
const SPEED_KMH={walk:4.5,alsa:18,airport:35,amalway:22,grand:28,petit:30,app:30,rental:32,scooter:25};
const SPEED_RANGE={walk:[4,5],alsa:[14,22],airport:[28,42],amalway:[18,26],grand:[22,35],petit:[24,38],app:[24,38],rental:[26,40],scooter:[20,30]};
const WAIT_RANGE={walk:[0,0],alsa:[3,10],airport:[3,10],amalway:[2,8],grand:[5,15],petit:[2,6],app:[2,6],rental:[0,3],scooter:[0,3]};
function journeyEstimate(r,a,b){if(!a||!b||a.lat===undefined||b.lat===undefined)return null;const key=r.id||r.mode,sp=SPEED_RANGE[key]||[16,26],wait=WAIT_RANGE[key]||[0,5],straight=kmBetween(a,b),roadLow=straight*(key==='walk'?1.1:1.15),roadHigh=straight*(key==='walk'?1.3:1.45);const low=Math.max(1,Math.round(roadLow/sp[1]*60+wait[0])),high=Math.max(low+1,Math.round(roadHigh/sp[0]*60+wait[1]));return{low,high,mid:(low+high)/2}}
function journeyTime(r,a,b){const raw=String(r.time||'').trim();const unpublished=!raw||raw===T.en.timenotpub||raw===T.fr.timenotpub||raw===T.en.plan2UnknownTime||raw===T.fr.plan2UnknownTime||/\(est\.\)/.test(raw);if(!unpublished)return raw;const e=journeyEstimate(r,a,b);if(!e)return T[lang].plan2UnknownTime;if(e.high<90)return `\u2248 ${e.low}\u2013${e.high} min`;const fmt=x=>{const v=(x/60).toFixed(1);return lang==='fr'?v.replace('.',','):v};return `\u2248 ${fmt(e.low)}\u2013${fmt(e.high)} h`}
function rowMinutes(r,a,b){const raw=String(r.time||'');const m=raw.match(/(\d+)\s*min/);if(m&&!/\(est\.\)/.test(raw))return +m[1];const e=journeyEstimate(r,a,b);return e?e.mid:30}
function sortRows(rows,a,b){const fare=r=>{const k=r.id||r.mode;if((k==='petit'||k==='app')&&a&&b){const e=k==='petit'?petitEstimate(a,b):appEstimate(a,b);if(e)return e.mid}return r.fare??999},id=r=>r.id||r.mode;
  const by={recommended:(x,y)=>((x.transfers||0)-(y.transfers||0))||rowMinutes(x,a,b)-rowMinutes(y,a,b)||fare(x)-fare(y),price:(x,y)=>fare(x)-fare(y),
    closest:(x,y)=>((CLOSE_RANK[id(x)]??3)-(CLOSE_RANK[id(y)]??3))||fare(x)-fare(y),
    comfort:(x,y)=>((COMFORT_RANK[id(x)]??4)-(COMFORT_RANK[id(y)]??4))||fare(x)-fare(y),
    fastest:(x,y)=>rowMinutes(x,a,b)-rowMinutes(y,a,b)||fare(x)-fare(y),
    transfers:(x,y)=>((x.transfers||0)-(y.transfers||0))||rowMinutes(x,a,b)-rowMinutes(y,a,b)};
  return [...rows].sort(by[sortBy]||by.recommended)}
function sortLabel(){return T[lang]['sort'+sortBy[0].toUpperCase()+sortBy.slice(1)]||T[lang].sortFastest}
function renderSortChips(onPick){
  const sel=$('plan-sort');
  if(sel){
    const lab=$('plan-sort-lab');if(lab)lab.textContent=T[lang].sortBy;
    sel.setAttribute('aria-label',T[lang].sortBy);
    sel.innerHTML=PLAN_SORTS.map(k=>`<option value="${k}"${k===sortBy?' selected':''}>${esc(k==='price'?T[lang].sortLowest:T[lang]['sort'+k[0].toUpperCase()+k.slice(1)])}</option>`).join('');
    sel.onchange=()=>{sortBy=sel.value;try{localStorage.setItem('movocco-sort-v2',sortBy)}catch(e){}if(onPick)onPick()};
    return;
  }
  document.querySelectorAll('.sort-row').forEach(el=>{
  el.innerHTML=`<span class="sort-lab">${esc(T[lang].sortBy)}</span>`+SORTS.map(k=>
   `<button type="button" class="sort-chip" data-sort="${k}" aria-pressed="${k===sortBy}">${esc(T[lang]['sort'+k[0].toUpperCase()+k.slice(1)]||k)}</button>`).join('');
  el.querySelectorAll('.sort-chip').forEach(c=>c.onclick=()=>{sortBy=c.dataset.sort;
    try{localStorage.setItem('movocco-sort-v2',sortBy)}catch(e){}
    renderSortChips(onPick);if(onPick)onPick()})})}
// Step 9: planner reads live fares from /api/plan (Supabase via server).
// If the API is unreachable (offline/file), fall back to bundled data.js rows.
function localRows(a,b){const route=D.routes[[a.id,b.id].sort().join('|')];let rows=[];
if(route&&route.walkKm){const m=mode('walk');rows.push({...m,fare:0,note:`${route.walkKm} km ${T[lang].walkest.replace('{m}',Math.round(route.walkKm/4.5*60))}`,time:`~${Math.round(route.walkKm/4.5*60)} min (est.)`})}
if(route)for(const o of route.options){const m=mode(o.mode);rows.push({...m,fare:o.fare,fareLabel:o.fareLabel||m.fareLabel,note:o.note[lang],time:o.time?o.time[lang]:''})}
for(const id of ['petit','grand','app']){if(id==='grand'&&(a.id==='talborjt'||b.id==='talborjt'))continue;const m=mode(id);rows.push({...m,note:'',time:T[lang].timenotpub})}
return{rows:sortRows(rows,a,b),note:route&&route.note?route.note[lang]:route?'':T[lang].nodirect}}
function renderRows(a,b,rows,note){rows=sortRows(rows,a,b);$('results').innerHTML=`<h3>${esc(a[lang])} → ${esc(b[lang])}</h3>`+(note?`<p class="src">${esc(note)}</p>`:'')+rows.map((r,i)=>`
<article class="result${i===0&&r.fare!==null?' best':''}" data-key="${esc(r.id||r.mode||i)}" style="--i:${i}"><div class="icon" aria-hidden="true">${r.icon}</div><div><h3>${esc(r[lang])} ${i===0&&r.fare!==null?`<span class="badge">${esc(sortLabel())}</span>`:''} ${r.fare===null?`<span class="badge warn">${T[lang].unknown}</span>`:''}</h3>
<p><b>${esc(r.fareLabel[lang])}</b>${r.note?' · '+esc(r.note):''}</p><p class="src">${T[lang].time+': '+esc(journeyTime(r,a,b))}</p>
<a class="dirlink" href="${gmap(a,b,r.id||r.mode)}" target="_blank" rel="noopener">${T[lang].dirs}</a></div>
<div class="price">${esc(planFare(r,a,b))}</div></article>`).join('')}
// One place that fetches the options for a pair, so the results page and the in-place list on
// the plan page cannot drift apart: same request, same fallback, same rows.
async function planData(a,b){
try{const d=await movCachedJSON(`/api/plan?from=${encodeURIComponent(a.id)}&to=${encodeURIComponent(b.id)}`,300000);
const rows=d.options.filter(o=>!(o.mode==='grand'&&(a.id==='talborjt'||b.id==='talborjt'))).map(o=>({id:o.mode,icon:o.icon,en:o.en,fr:o.fr,fare:o.fare,fareLabel:o.fareLabel,showLabel:!!o.showLabel,note:o.note?o.note[lang]:'',time:o.time?o.time[lang]:T[lang].timenotpub,source:src(o.source),checked:o.checked}));
const note=d.routeNote?d.routeNote[lang]:d.noDirectBus?T[lang].nodirect:'';
return{rows,note}}
catch(e){const l=localRows(a,b);return{rows:l.rows,note:l.note}}}


// Result rows in the demo's own .result-card markup, used on the demo-styled pages.
function renderRowsDemo(a,b,rows,note,target){
  const el=target||$('results'); if(!el) return; rows=sortRows(rows,a,b); renderSortChips(()=>renderRowsDemo(a,b,rows,note,target));
  const head=`<div class="section-heading mini"><h2>${esc(a[lang])} → ${esc(b[lang])}</h2><span class="tiny-tag">${esc(sortLabel())}</span></div>`;
  const body=rows.map((r,i)=>`<article class="result-card mode-card mode-${esc(r.id||r.mode)}" style="--i:${i};--mode-color:${modeColor(r.id||r.mode)}"><div class="result-top"><div class="result-type"><span class="mode-symbol">${esc(r.icon||'')}</span><div><h3>${esc(r[lang])}</h3></div></div><div class="result-price">${esc(planFare(r,a,b))}</div></div><div class="result-meta"><span>◷ ${esc(journeyTime(r,a,b))}</span>${r.note?`<span>⌖ ${esc(r.note)}</span>`:''}</div><div class="result-footer"><button class="save-btn" type="button" data-from="${esc(a.id)}" data-to="${esc(b.id)}" data-mode="${esc(r.id||r.mode)}">${esc(T[lang].saveBtn)}</button><a href="${gmap(a,b,r.id||r.mode)}" target="_blank" rel="noopener">${esc(T[lang].openin)}</a></div></article>`).join('');
  el.innerHTML=head+(note?`<p class="src">${esc(note)}</p>`:'')+body;
  wireSaveButtons();
}
const WAYART={walk:'<svg viewBox="0 26 240 124"> <ellipse cx="118" cy="128" rx="40" ry="7" fill="rgba(16,43,70,.13)"/> <circle cx="120" cy="56" r="11" fill="#102B46"/> <path d="M108 70q12-6 24 0l5 32q-17 6-34 0z" fill="#102B46"/> <path d="M131 72q11 8 8 24" stroke="#102B46" stroke-width="7" fill="none" stroke-linecap="round"/> <path d="M110 102l-9 24" stroke="#102B46" stroke-width="11" fill="none" stroke-linecap="round"/> <path d="M126 102l11 22" stroke="#102B46" stroke-width="11" fill="none" stroke-linecap="round"/> <path d="M99 126h13" stroke="#0B1F38" stroke-width="6" stroke-linecap="round"/> <path d="M137 126h12" stroke="#0B1F38" stroke-width="6" stroke-linecap="round"/> <rect x="140" y="78" width="17" height="21" rx="4" fill="#C24E24"/> <path d="M144 78v-6h9v6" stroke="#C24E24" stroke-width="3.5" fill="none"/> </svg>',
alsa:'<svg viewBox="0 26 240 124"> <ellipse cx="120" cy="128" rx="96" ry="7" fill="rgba(16,43,70,.13)"/> <path d="M16 110 V56 Q16 44 30 44 H206 Q220 44 220 58 V110 Z" fill="#102B46"/> <path d="M30 44 H206 Q220 44 220 58 V62 H30 Z" fill="#16345A"/> <rect x="34" y="54" width="34" height="24" rx="3" fill="#EFE7D8"/> <rect x="74" y="54" width="34" height="24" rx="3" fill="#EFE7D8"/> <rect x="114" y="54" width="34" height="24" rx="3" fill="#EFE7D8"/> <rect x="154" y="54" width="24" height="24" rx="3" fill="#EFE7D8"/> <path d="M186 54 L216 60 L216 78 L186 78 Z" fill="#DCCFB6"/> <rect x="182" y="46" width="32" height="6" rx="2" fill="#EFE7D8"/> <rect x="16" y="86" width="204" height="12" fill="#F36D3C"/> <rect x="16" y="98" width="204" height="12" fill="#16345A"/> <rect x="196" y="90" width="22" height="7" rx="3" fill="#FDE7A8"/> <rect x="16" y="104" width="204" height="6" fill="#16345A"/><rect x="34" y="56" width="150" height="3" fill="rgba(255,255,255,.25)"/> <circle cx="66" cy="110" r="17" fill="#102B46"/><circle cx="66" cy="110" r="8" fill="#DCE4EC"/><circle cx="66" cy="110" r="3" fill="#8FA7BC"/> <circle cx="176" cy="110" r="17" fill="#102B46"/><circle cx="176" cy="110" r="8" fill="#DCE4EC"/><circle cx="176" cy="110" r="3" fill="#8FA7BC"/> </svg>',
petit:'<svg viewBox="0 26 240 124"> <ellipse cx="120" cy="128" rx="84" ry="7" fill="rgba(16,43,70,.13)"/> <path d="M40 110 L40 92 Q40 84 48 82 L62 78 L78 56 Q82 50 92 50 L150 50 Q160 50 164 56 L180 80 L196 84 Q204 86 204 94 L204 110 Z" fill="#102B46"/> <path d="M68 80 L88 56 L108 56 L108 80 Z" fill="#EFE7D8"/> <path d="M116 56 L146 56 L170 80 L116 80 Z" fill="#EFE7D8"/> <path d="M40 110 L40 92 Q40 84 48 82 L62 78 L78 56 Q82 50 92 50 L150 50 Q160 50 164 56 L180 80 L196 84 Q204 86 204 94 L204 110 Z" fill="none" stroke="rgba(16,43,70,.12)" stroke-width="1.5"/> <path d="M68 80 L88 56 L108 56 L108 80 Z" fill="rgba(255,255,255,.20)"/> <path d="M116 56 L146 56 L170 80 L116 80 Z" fill="rgba(255,255,255,.20)"/> <rect x="98" y="87" width="18" height="3.5" rx="1.7" fill="rgba(16,43,70,.25)"/> <rect x="30" y="105" width="180" height="5" fill="#16345A"/> <path d="M56 110 a18 18 0 0 1 36 0" fill="#16345A" opacity=".9"/> <path d="M160 110 a18 18 0 0 1 36 0" fill="#16345A" opacity=".9"/> <rect x="200" y="92" width="14" height="6" rx="2" fill="#FDE7A8"/> <path d="M34 58 h74" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/> <rect x="106" y="40" width="26" height="10" rx="3" fill="#F36D3C"/><rect x="110" y="43" width="18" height="4" rx="2" fill="#FFD9C2"/> <circle cx="74" cy="110" r="15" fill="#102B46"/><circle cx="74" cy="110" r="7" fill="#EFE7D8"/><circle cx="74" cy="110" r="2.5" fill="#8FA7BC"/> <circle cx="178" cy="110" r="15" fill="#102B46"/><circle cx="178" cy="110" r="7" fill="#EFE7D8"/><circle cx="178" cy="110" r="2.5" fill="#8FA7BC"/> </svg>',
grand:'<svg viewBox="0 26 240 124"> <ellipse cx="120" cy="128" rx="84" ry="7" fill="rgba(16,43,70,.13)"/> <path d="M26 110 L26 88 Q26 80 34 78 L44 76 L58 52 Q62 46 72 46 L168 46 Q178 46 182 52 L192 74 L208 78 Q216 80 216 88 L216 110 Z" fill="#102B46"/> <path d="M50 78 L70 52 L96 52 L96 78 Z" fill="#EFE7D8"/> <path d="M104 52 L162 52 L176 78 L104 78 Z" fill="#EFE7D8"/> <path d="M26 110 L26 88 Q26 80 34 78 L44 76 L58 52 Q62 46 72 46 L168 46 Q178 46 182 52 L192 74 L208 78 Q216 80 216 88 L216 110 Z" fill="none" stroke="rgba(16,43,70,.12)" stroke-width="1.5"/> <path d="M50 78 L70 52 L96 52 L96 78 Z" fill="rgba(255,255,255,.20)"/> <path d="M104 52 L162 52 L176 78 L104 78 Z" fill="rgba(255,255,255,.20)"/> <rect x="90" y="87" width="18" height="3.5" rx="1.7" fill="rgba(16,43,70,.25)"/> <rect x="30" y="105" width="180" height="5" fill="#16345A"/> <path d="M48 110 a18 18 0 0 1 36 0" fill="#16345A" opacity=".9"/> <path d="M162 110 a18 18 0 0 1 36 0" fill="#16345A" opacity=".9"/> <rect x="200" y="92" width="14" height="6" rx="2" fill="#FDE7A8"/> <path d="M26 58 h84" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/> <rect x="104" y="36" width="24" height="10" rx="3" fill="#8A6D00"/><rect x="108" y="39" width="16" height="4" rx="2" fill="#E8D48A"/><path d="M104 52v26" stroke="#CFC6B2" stroke-width="2"/><path d="M26 92h192" stroke="#C7BFAE" stroke-width="2.5"/> <circle cx="66" cy="110" r="15" fill="#102B46"/><circle cx="66" cy="110" r="7" fill="#EFE7D8"/><circle cx="66" cy="110" r="2.5" fill="#8FA7BC"/> <circle cx="180" cy="110" r="15" fill="#102B46"/><circle cx="180" cy="110" r="7" fill="#EFE7D8"/><circle cx="180" cy="110" r="2.5" fill="#8FA7BC"/> </svg>',
app:'<svg viewBox="0 26 240 124"> <ellipse cx="120" cy="128" rx="84" ry="7" fill="rgba(16,43,70,.13)"/> <path d="M24 110 L24 94 Q24 86 34 84 L64 78 L84 54 Q88 50 96 50 L152 50 Q160 50 164 54 L184 78 L206 84 Q216 86 216 94 L216 110 Z" fill="#102B46"/> <path d="M70 79 L92 56 L110 56 L110 79 Z" fill="#EFE7D8"/> <path d="M118 56 L146 56 L172 79 L118 79 Z" fill="#EFE7D8"/> <path d="M24 110 L24 94 Q24 86 34 84 L64 78 L84 54 Q88 50 96 50 L152 50 Q160 50 164 54 L184 78 L206 84 Q216 86 216 94 L216 110 Z" fill="none" stroke="rgba(16,43,70,.12)" stroke-width="1.5"/> <path d="M70 79 L92 56 L110 56 L110 79 Z" fill="rgba(255,255,255,.20)"/> <path d="M118 56 L146 56 L172 79 L118 79 Z" fill="rgba(255,255,255,.20)"/> <rect x="92" y="87" width="18" height="3.5" rx="1.7" fill="rgba(16,43,70,.25)"/> <rect x="30" y="105" width="180" height="5" fill="#16345A"/> <path d="M50 110 a18 18 0 0 1 36 0" fill="#16345A" opacity=".9"/> <path d="M154 110 a18 18 0 0 1 36 0" fill="#16345A" opacity=".9"/> <rect x="200" y="92" width="14" height="6" rx="2" fill="#FDE7A8"/> <path d="M28 58 h74" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/> <rect x="180" y="18" width="32" height="50" rx="8" fill="#FFFFFF" stroke="#D9DEE8" stroke-width="1.5"/><circle cx="196" cy="40" r="6.5" fill="#F36D3C"/><path d="M196 45v12" stroke="#F36D3C" stroke-width="4"/><path d="M152 56v22" stroke="#25405F" stroke-width="2"/> <circle cx="68" cy="110" r="15" fill="#102B46"/><circle cx="68" cy="110" r="7" fill="#8FA7BC"/><circle cx="68" cy="110" r="2.5" fill="#8FA7BC"/> <circle cx="172" cy="110" r="15" fill="#102B46"/><circle cx="172" cy="110" r="7" fill="#8FA7BC"/><circle cx="172" cy="110" r="2.5" fill="#8FA7BC"/> </svg>'};
const WAYCOL={walk:'#0E7C86',alsa:'#D2500F',petit:'#B3442A',grand:'#7A5F00',app:'#2E5C8A'};

let _planGuide=null,_planFilter='all',_planRows=[],_planPair=null;
// Petit taxi meter estimate for any pair: day 2 DH start + 2 DH/km, night
// (about 20:00-06:00 Agadir time) 3 DH + 3 DH/km. We hold place coordinates,
// not road distances, so road km is a range around the straight line
// (x1.15 to x1.45) and the fare is shown as an approximate range, never exact.
function petitEstimate(a,b){
 if(!a||!b||a.lat===undefined||b.lat===undefined)return null;
 let hour;try{hour=+new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'numeric',hour12:false}).format(new Date())%24}catch(e){hour=new Date().getHours()}
 const night=hour>=20||hour<6,start=night?3:2,perKm=night?3:2,straight=kmBetween(a,b);
 const kmLow=straight*1.15,kmHigh=straight*1.45;
 const low=Math.round(start+perKm*kmLow),high=Math.max(low,Math.round(start+perKm*kmHigh));
 return{night,start,perKm,kmLow,kmHigh,low,high,mid:(low+high)/2}}
// Ride-app estimate (inDrive / Uber / SimpleRide): inDrive starts at 7 DH
// (owner ground truth, 15 Dec 2026). No published per-km rate is claimed --
// the range grows with the estimated road distance (straight line x1.15 to
// x1.45) and is labelled an estimate; the price in the app can differ.
function appEstimate(a,b){
 if(!a||!b||a.lat===undefined||b.lat===undefined)return null;
 const straight=kmBetween(a,b),kmLow=straight*1.15,kmHigh=straight*1.45;
 const low=Math.max(7,Math.round(7+2.2*kmLow)),high=Math.max(low+1,Math.round(7+2.8*kmHigh));
 return{start:7,kmLow,kmHigh,low,high,mid:(low+high)/2}}
function planFare(r,a,b){const t=T[lang],f=r.fareLabel,lab=f&&typeof f==='object'?(f[lang]||f.en):(typeof f==='string'?f:'');
 if(r.id==='walk')return lab||t.free;
 if(r.id==='petit'){const pair=(a&&b)?[a,b]:_planPair,e=pair?petitEstimate(pair[0],pair[1]):null;
  if(e)return fmtRange(e.low,e.high);return t.metered}
 if(r.id==='app'){const pair=(a&&b)?[a,b]:_planPair,e=pair?appEstimate(pair[0],pair[1]):null;
  if(e)return fmtRange(e.low,e.high);return t.bandApp}
 if(typeof r.fare==='number')return fmtFare(r.fare);return lab||t.unknown}
function planWalk(a,b,r){const t=T[lang];
 if(r.id==='walk'){const m=String(r.note||'').match(/([\d.]+)\s*km/);return m?m[1]+' km':t.plan2Door}
 if(['alsa','amalway','airport'].includes(r.id))return t.plan2WalkTo.replace('{stop}',a.amalway&&r.id==='amalway'?a.amalway:a.stop)+' · '+t.plan2WalkFrom.replace('{stop}',b.amalway&&r.id==='amalway'?b.amalway:b.stop);
 return t.plan2Door}
function renderPlanGuide(a,b,r){
  const el=$('plan-guide'); if(!el||!a||!b||!r) return;
  _planGuide={a:a,b:b,r:r};const t=T[lang],fare=planFare(r,a,b),key=r.id||r.mode;
  const board=['alsa','amalway','airport'].includes(key)?(key==='amalway'&&a.amalway?a.amalway:a.stop):a[lang];
  const off=['alsa','amalway','airport'].includes(key)?(key==='amalway'&&b.amalway?b.amalway:b.stop):b[lang];
  const steps=[t.plan2Start.replace('{place}',a[lang]),t.plan2Board.replace('{stop}',board),t.plan2Ride.replace('{mode}',r[lang]||r.en).replace('{place}',b[lang]),t.plan2GetOff.replace('{stop}',off),t.plan2Arrive.replace('{place}',b[lang])];
  if(key==='walk')steps.splice(1,3,t.plan2Walking+': '+planWalk(a,b,r));
  el.innerHTML=`<p class="plan2-sel">${esc(t.plan2Selected)}</p><h4>${esc(r.icon||'')} ${esc(r[lang]||r.en||'')} · ${esc(a[lang])} → ${esc(b[lang])}</h4>`
  +`<div class="plan2-facts"><span><small>${esc(t.plan2Fare)}</small><b>${esc(fare)}</b></span><span><small>${esc(t.plan2Duration)}</small><b>${esc(journeyTime(r,a,b))}</b></span><span><small>${esc(t.plan2Transfers)}</small><b>${esc(t.plan2Direct)}</b></span></div>`
  +steps.map((x,i)=>`<div class="plan-guide-row"><span>${i+1}</span>${esc(x)}</div>`).join('')
  +(r.note?`<p class="src">${esc(r.note)}</p>`:'')
  +`<div class="plan-guide-row"><span>✓</span>${esc(t.plan2Pay.replace('{fare}',fare))}</div>`
  +`<div class="plan-guide-say"><small>${esc(t.phSayK)}</small><strong>Bshhal? بشحال؟</strong><em>${esc(t.phSayB)}</em></div>`
  +`<div class="plan2-guidefoot"><button class="save-btn" type="button" data-from="${esc(a.id)}" data-to="${esc(b.id)}" data-mode="${esc(key)}">${esc(t.saveBtn)}</button><a href="${gmap(a,b,key)}" target="_blank" rel="noopener">${esc(t.wayDirs)}</a><a href="#contact-report">${esc(t.contactT)}</a></div>`;
  wireSaveButtons();
  const near=$('plan-nearby');
  if(near){const hubs=hubsWithCoords().map(h=>({...h,km:kmBetween(a,h)})).sort((x,y)=>x.km-y.km).slice(0,4);
   near.innerHTML='<ul class="plan2-near">'+hubs.map(h=>`<li><a href="hubs.html#hub-${esc(h.id)}"><b>${esc(h.label)}</b><span>${h.km<1?Math.round(h.km*1000)+' m':h.km.toFixed(1)+' km'} ${esc(t.plan2FromHere.replace('{place}',a[lang]))}</span></a></li>`).join('')+'</ul>'}
  if($('map'))drawMap(a,b);
}
function renderWays(a,b,rows,note,target){
  const el=target||$('plan-results'); if(!el) return;
  const t=T[lang];_planRows=rows;_planPair=[a,b];
  renderSortChips(()=>renderWays(a,b,rows,note,target));
  const modes=[...new Set(rows.map(r=>r.id||r.mode))];
  const filt=$('plan-filter');
  if(filt){
    const lab=$('plan-filter-lab');if(lab)lab.textContent=t.planFilterLab;
    filt.setAttribute('aria-label',t.planFilterLab);
    filt.innerHTML=`<option value="all"${_planFilter==='all'?' selected':''}>${esc(t.plan2All)}</option>`+modes.map(id=>{const m=mode(id);return `<option value="${esc(id)}"${_planFilter===id?' selected':''}>${esc(m?m[lang]:id)}</option>`}).join('');
    filt.onchange=()=>{_planFilter=filt.value;renderWays(a,b,rows,note,target)};
  }
  const shown=sortRows(rows.filter(r=>_planFilter==='all'||(r.id||r.mode)===_planFilter),a,b);
  const sum=$('plan-summary');
  if(sum)sum.innerHTML=`<div class="plan-summary-route"><strong>${esc(a[lang])}</strong><span aria-hidden="true">→</span><strong>${esc(b[lang])}</strong></div><div class="plan-summary-meta"><span>${esc(shown.length===1?t.planJourney1:t.planJourneys.replace('{n}',shown.length))}</span><button type="button" class="plan-modify" id="plan-modify">${esc(t.planModify)}</button></div>`;
  const mod=$('plan-modify');if(mod)mod.onclick=()=>{const f=$('from-text');window.scrollTo({top:0,behavior:reduced()?'auto':'smooth'});setTimeout(()=>f&&f.focus(),reduced()?0:450)};
  const cards=shown.map((r,i)=>{const key=String(r.id||r.mode||i),fare=planFare(r,a,b);
   const board=['alsa','amalway','airport'].includes(key)?(key==='amalway'&&a.amalway?a.amalway:a.stop):a[lang];
   const off=['alsa','amalway','airport'].includes(key)?(key==='amalway'&&b.amalway?b.amalway:b.stop):b[lang];
   return `<article data-way="${esc(key)}" tabindex="0" aria-label="${esc(t.plan2Details)}: ${esc(r[lang]||r.en||key)}" class="journey mode-${esc(key)}${_planGuide&&_planGuide.r===r?' selected':''}" style="--i:${i};--mode-color:${modeColor(key)}">
   <div class="journey-mode"><span class="journey-icon" aria-hidden="true">${esc(r.icon||'')}</span><div><h3>${esc(r[lang]||r.en||key)}</h3>${i===0&&sortBy==='recommended'?`<span class="journey-badge">${esc(t.sortRecommended)}</span>`:''}</div></div>
   <div class="journey-route">
     <div class="journey-leg"><span class="journey-dot start" aria-hidden="true"></span><div><strong>${esc(board)}</strong><small>${esc(a[lang])}</small></div></div>
     <div class="journey-line" aria-hidden="true"><span>${esc(journeyTime(r,a,b))}</span></div>
     <div class="journey-leg"><span class="journey-dot end" aria-hidden="true"></span><div><strong>${esc(off)}</strong><small>${esc(b[lang])}</small></div></div>
     ${r.note?`<p class="journey-note">${esc(r.note)}</p>`:''}
   </div>
   <div class="journey-side"><strong class="journey-fare">${esc(fare)}</strong><button type="button" class="journey-open" data-open="${esc(key)}">${esc(t.plan2Details)}</button><div class="journey-actions"><button class="save-btn" type="button" data-from="${esc(a.id)}" data-to="${esc(b.id)}" data-mode="${esc(key)}">${esc(t.saveBtn)}</button><a href="${gmap(a,b,key)}" target="_blank" rel="noopener">${esc(t.wayDirs)}</a></div></div>
   </article>`}).join('');
  el.innerHTML=(note?`<p class="src plan-note">${esc(note)}</p>`:'')+(shown.length?`<div class="journeys">${cards}</div>`:`<p class="empty-state">${esc(t.plan2NoFilter)}</p>`);
  wireSaveButtons();
  const openJourney=key=>{const r=rows.find(x=>String(x.id||x.mode)===key);if(r){renderPlanGuide(a,b,r);renderWays(a,b,rows,note,target);const g=$('plan-navigate');if(g)g.scrollIntoView({behavior:reduced()?'auto':'smooth'})}};
  el.querySelectorAll('[data-open]').forEach(c=>c.onclick=()=>openJourney(c.dataset.open));
  el.querySelectorAll('.journey[data-way]').forEach(card=>{
    card.onclick=e=>{if(e.target.closest('button,a,select,input,textarea,label'))return;openJourney(card.dataset.way)};
    card.onkeydown=e=>{if(e.target!==card)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();openJourney(card.dataset.way)}};
  });
  if(shown.length&&(!_planGuide||_planGuide.a!==a||_planGuide.b!==b))renderPlanGuide(a,b,shown[0]);
  else if(_planGuide)renderPlanGuide(_planGuide.a,_planGuide.b,_planGuide.r);
}
// The three steps are buttons: arrow keys move between them and the chosen step is announced.
function wireSteps(){
  const box=$('steps'); if(!box) return;
  const steps=[...box.querySelectorAll('.stub')]; if(!steps.length) return;
  const live=$('steplive');
  const pick=i=>{
    steps.forEach((s,j)=>s.setAttribute('aria-pressed',String(j===i)));
    const t=steps[i].querySelector('.stub-t');
    if(live) live.textContent=T[lang].stepAnn.replace('{n}',i+1).replace('{t}',t?t.textContent:'');
  };
  steps.forEach((s,i)=>{
    s.onclick=()=>pick(i);
    s.onkeydown=e=>{
      const n=steps.length;
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();steps[(i+1)%n].focus()}
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();steps[(i-1+n)%n].focus()}
      else if(e.key==='Home'){e.preventDefault();steps[0].focus()}
      else if(e.key==='End'){e.preventDefault();steps[n-1].focus()}
    };
  });
}
function renderChrome(){
  document.documentElement.lang=lang;
  const lb=$('lang'); if(lb){lb.textContent=lang==='en'?'FR':'EN';lb.setAttribute('aria-label',T[lang].langlabel)}
  const sw=$('swap'); if(sw)sw.setAttribute('aria-label',T[lang].swaplabel);
  document.querySelectorAll('[data-i]').forEach(e=>{if(T[lang][e.dataset.i])e.innerHTML=T[lang][e.dataset.i]});
  document.querySelectorAll('[data-i-aria]').forEach(e=>{if(T[lang][e.dataset.iAria])e.setAttribute('aria-label',T[lang][e.dataset.iAria])});
  document.querySelectorAll('[data-i-ph]').forEach(e=>{if(T[lang][e.dataset.iPh])e.placeholder=T[lang][e.dataset.iPh]});
  document.querySelectorAll('[data-i-alt]').forEach(e=>{if(T[lang][e.dataset.iAlt])e.alt=T[lang][e.dataset.iAlt]});
  document.title=T[lang].title;
  const md=document.querySelector('meta[name=description]'); if(md)md.content=T[lang].metadesc;
  if($('from')&&$('to')) options();
}
function renderTrips(){
  const el=$('trips'); if(!el) return;
  el.innerHTML=D.trips.map(t=>`<article class="card trip" data-from="${esc(t.from)}" data-to="${esc(t.to)}" tabindex="0" role="button" aria-label="${esc(t[lang])} — ${T[lang].tripgo}"><h3>${esc(t[lang])}</h3><p>${esc(t.note[lang])}</p></article>`).join('');
  document.querySelectorAll('.trip').forEach(c=>{const go=()=>{if(!$('from')||!$('to'))return;$('from').value=c.dataset.from;$('to').value=c.dataset.to;planSearch();$('plan')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}
function renderModes(){
  const el=$('modes'); if(!el) return;
  el.innerHTML=D.modes.map(m=>`<article class="card"><div class="icon" aria-hidden="true">${m.icon}</div><h3>${esc(m[lang])}</h3><p><b>${esc(m.fareLabel[lang])}</b></p>${m.detail?`<p class="mdet">${esc(m.detail[lang])}</p>`:''}${m.confirm?`<ul class="conf">${m.confirm[lang].map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}${m.notverified?`<p class="src mnotv">${esc(m.notverified[lang])}</p>`:''}</article>`).join('');
}
function renderPrices(){const el=$('priceList'); if(!el) return; el.innerHTML=D.prices.map(p=>`<div class="prow"><b>${esc(p[lang])}</b><br><span class="src">${esc(p.note[lang])}</span></div>`).join('')}
function renderPhrases(){const el=$('phrase-list')||$('phraseList'); if(!el) return;
  if(el.id==='phrase-list'){el.innerHTML=D.phrases.map((p,i)=>`<article class="result-card phrase-card" style="--fill:0%"><div class="result-top"><div class="result-type"><div><h3>${esc(p.darija)}</h3><span class="subtitle" lang="ar" dir="rtl">${esc(p.ar)}</span><br><span class="subtitle">${esc(p[lang]||p.en)}</span><button type="button" class="phrase-listen" data-phrase-audio="${i+1}" aria-label="${lang==='fr'?'Écouter':'Listen'}: ${esc(p.darija)}">▶ ${lang==='fr'?'Écouter':'Listen'}</button></div></div></div></article>`).join('');bindPhraseAudio(el);return}
  el.innerHTML=D.phrases.map(p=>`<div class="prow"><b>${esc(p.darija)}</b> <span lang="ar" dir="rtl">${esc(p.ar)}</span><br><span class="src">${esc(p[lang]||p.en)}</span></div>`).join('')}

let phraseAudio=null,phraseBtn=null;
function bindPhraseAudio(el){
  el.querySelectorAll('[data-phrase-audio]').forEach(btn=>{
    btn.onclick=()=>{
      const card=btn.closest('.phrase-card');
      if(phraseBtn===btn&&phraseAudio&&!phraseAudio.paused){phraseAudio.pause();return}
      if(phraseAudio){phraseAudio.pause();phraseAudio.currentTime=0}
      if(phraseBtn&&phraseBtn!==btn){const c=phraseBtn.closest('.phrase-card');if(c)c.style.setProperty('--fill','0%');phraseBtn.textContent='▶ '+(lang==='fr'?'Écouter':'Listen')}
      phraseAudio=new Audio('assets/audio/phrase'+btn.dataset.phraseAudio+'.mp3');
      phraseBtn=btn;
      phraseAudio.ontimeupdate=()=>{if(phraseAudio.duration)card.style.setProperty('--fill',(phraseAudio.currentTime/phraseAudio.duration*100)+'%')};
      phraseAudio.onplay=()=>{btn.textContent='❚❚ '+(lang==='fr'?'Pause':'Pause')};
      phraseAudio.onpause=()=>{btn.textContent='▶ '+(lang==='fr'?'Écouter':'Listen')};
      phraseAudio.onended=()=>{card.style.setProperty('--fill','0%');btn.textContent='▶ '+(lang==='fr'?'Écouter':'Listen')};
      phraseAudio.play().catch(()=>{});
    };
  });
}
function renderStations(){const el=$('stations'); if(!el) return; el.innerHTML=D.amalwayStations.map(s=>`<li>${esc(s)}</li>`).join('')}

function renderDestinations(){
  const el=$('destgrid'); if(!el) return;
  const q=($('destsearch')?.value||'').toLowerCase();
  const list=D.places.filter(p=>!q||p.en.toLowerCase().includes(q)||p.fr.toLowerCase().includes(q)||String(T[lang]['kind'+p.kind]||p.kind).toLowerCase().includes(q));
  const empty=$('destempty'); if(empty) empty.hidden=list.length>0;
  el.innerHTML=list.map(p=>`<a class="card trip" href="destination.html?id=${encodeURIComponent(p.id)}"><h3>${esc(p[lang])}</h3><p class="src">${esc(T[lang]['kind'+p.kind]||p.kind)} · ${esc(T[lang].destDetailStop)}: ${esc(p.stop)}</p><span class="src">${esc(T[lang].destOpen)}</span></a>`).join('');
}
function renderDestination(){
  const el=$('destcard'); if(!el) return;
  const id=new URLSearchParams(location.search).get('id');
  const p=place(id);
  const nameEl=$('destname'), kindEl=$('destkind');
  if(!p){ el.innerHTML=`<div class="empty" role="status"><b>${esc(T[lang].destEmpty)}</b></div>`; const l=$('destplanlink'); if(l) l.hidden=true; return; }
  if(nameEl) nameEl.textContent=p[lang];
  if(kindEl) kindEl.textContent=(T[lang]['kind'+p.kind]||p.kind).toUpperCase()+' · AGADIR · MOROCCO';
  el.innerHTML=`<h3>${esc(p[lang])}</h3><p class="src">${esc(T[lang].destDetailStop)}: ${esc(p.stop)}</p>`;
  const link=$('destplanlink');
  if(link) link.href=`destinations.html?from=talborjt&to=${encodeURIComponent(p.id)}`;
}


// Demo chrome: the demo's own header and footer markup, injected into #site-header / #site-footer.
// Markup, classes and structure are the demo's; only data-i hooks are added so EN/FR keeps working.
// Nav: Sign in / Sign up becomes Dashboard when logged in.
if(!window.__movUserChecked){window.__movUserChecked=true;fetch('/api/auth/me').then(r=>r.json()).then(d=>{if(d&&d.user){window.__movUser=d.user;if(typeof renderSiteChrome==='function')renderSiteChrome();}}).catch(()=>{});}
function renderSiteChrome(){
  const head=$('site-header');
  if(head){
    const page=document.body.dataset.page||'home';
    // Header nav: the four section links stay in the bar. Account and Saved journeys
    // sit behind the ⋯ trigger on desktop and in the hamburger menu under 750px, so
    // both carry navm and are hidden from the bar above 750px.
    const fr=lang==='fr';
    const acct=window.__movUser?['dashboard.html','navDashboard','dashboard']:['account.html','navSignIn','account'];
    const items=[['index.html','navHome','home'],['destinations.html','navDestinations','destinations'],['explore.html','navExplore','explore'],['transport.html','navTransport','transport'],['hubs.html','navHubs','hubs'],['wisdom.html','navWisdom','wisdom'],[acct[0],acct[1],acct[2]],['saved.html','navSaved','saved']];
    const extraLinks=`<a href="about.html">${fr?'À propos':'About'}</a><a href="how-it-works.html">${fr?'Comment ça marche':'How it works'}</a><a href="contact.html">Contact</a><a href="changelog.html">${fr?'Nouveautés':'Changelog'}</a><details class="nav-legal"><summary>${fr?'Aide et règles':'Support & Legal'} <span aria-hidden="true">▾</span></summary><div class="nav-legal-links"><a href="help.html">${fr?'Aide':'Help Center'}</a><a href="report.html">${fr?'Signaler un problème':'Report a problem'}</a><a href="suggest.html">${fr?'Idée':'Suggest an idea'}</a><a href="privacy.html">${fr?'Confidentialité':'Privacy Policy'}</a><a href="terms.html">${fr?'Conditions':'Terms'}</a><a href="cookies.html">Cookies</a><a href="disclaimer.html">${fr?'Avertissement':'Disclaimer'}</a><a href="accessibility.html">${fr?'Accessibilité':'Accessibility'}</a><a href="data-deletion.html">${fr?'Supprimer mes données':'Data deletion'}</a></div></details>`;
    head.innerHTML=`<header class="site-header"><div class="container nav-container"><a href="index.html" class="brand" aria-label="Movocco home"><img class="brand-logo" src="assets/logo-dark.png" alt="Movocco — Travel, Plan, Explore Morocco"></a><nav class="nav-links" id="main-nav" aria-label="Main navigation"><span class="nav-underline" aria-hidden="true"></span>${items.map(([url,key,id])=>`<a class="${page===id?'current':''}${(key==='navSignIn'||key==='navDashboard'||key==='navSaved')?' navm':''}" href="${url}" data-i="${key}">${esc(T[lang][key])}</a>`).join('')}<div class="nav-extra">${extraLinks}</div></nav><div class="nav-actions"><button id="currency" class="signin" type="button" aria-label="Currency" title="DH / € / $">${CUR_SYM[currency]}</button><button id="lang" class="signin" type="button" aria-label="${esc(T[lang].langlabel)}">${lang==='en'?'FR':'EN'}</button><details class="more-menu" id="more-menu"><summary aria-label="${esc(T[lang].more)}" title="${esc(T[lang].more)}">⋯</summary><div class="more-panel"><a class="${page===acct[2]?'current':''}" href="${acct[0]}" data-i="${acct[1]}">${esc(T[lang][acct[1]])}</a><a class="${page==='saved'?'current':''}" href="saved.html" data-i="navSaved">${esc(T[lang].navSaved)}</a><div class="more-extra">${extraLinks}</div></div></details><button id="menu-toggle" class="menu-toggle" type="button" aria-label="${esc(T[lang].more)}" aria-expanded="false">☰</button></div></div></header>`;
    const lb=$('lang');
    if(lb) lb.onclick=()=>{lang=lang==='en'?'fr':'en';try{localStorage.setItem('movocco-lang',lang)}catch(e){}render()};
    const cb=$('currency');
    if(cb) cb.onclick=()=>{currency=currency==='DH'?'EUR':currency==='EUR'?'USD':'DH';try{localStorage.setItem('movocco-currency',currency)}catch(e){}render();if(typeof planSearch==='function')planSearch();watchCurrency()};
    const mt=$('menu-toggle'), nav=$('main-nav');
    if(mt&&nav) mt.onclick=()=>{const open=nav.classList.toggle('open');mt.setAttribute('aria-expanded',String(open))};
    const underline=nav?nav.querySelector('.nav-underline'):null;
    const moveUnderline=(link,event)=>{if(!underline||!link||!link.offsetParent)return;const top=link.offsetTop+link.offsetHeight-7;if(event&&typeof event.clientX==='number'){const navRect=nav.getBoundingClientRect();const entryX=Math.max(link.offsetLeft,Math.min(link.offsetLeft+link.offsetWidth,event.clientX-navRect.left));underline.style.transition='none';underline.style.left=entryX+'px';underline.style.width='0px';underline.style.top=top+'px';underline.classList.add('show');void underline.offsetWidth;underline.style.transition=''}underline.style.left=link.offsetLeft+'px';underline.style.width=link.offsetWidth+'px';underline.style.top=top+'px';underline.classList.add('show')};
    if(nav&&underline){nav.classList.add('has-underline');const links=[...nav.querySelectorAll('a')];const current=links.find(a=>a.classList.contains('current')&&a.offsetParent);requestAnimationFrame(()=>moveUnderline(current));links.forEach(a=>{a.addEventListener('mouseenter',e=>moveUnderline(a,e));a.addEventListener('focus',()=>moveUnderline(a))});nav.addEventListener('mouseleave',()=>moveUnderline(current));window.addEventListener('resize',()=>moveUnderline(nav.querySelector('a:hover')||current))}
  }
  const foot=$('site-footer');
  if(foot){
    const fh=lang==='fr'?['Découvrir','Guide','Votre voyage','Movocco','Aide et règles']:['Explore','Guide','Your trip','Movocco','Support & Legal'];
    foot.innerHTML=`<footer class="footer site-footer"><div class="container"><div class="footer-grid"><div class="footer-brand"><a class="brand" href="index.html" aria-label="Movocco home"><img class="brand-logo" src="assets/logo-dark.png" alt="Movocco"></a><p data-i="foot">${esc(T[lang].foot)}</p><span class="footer-pill">Agadir · Souss-Massa</span></div><nav aria-label="${fh[0]}"><h4>${fh[0]}</h4><a href="index.html" data-i="navHome">${esc(T[lang].navHome)}</a><a href="destinations.html" data-i="navDestinations">${esc(T[lang].navDestinations)}</a><a href="explore.html" data-i="navExplore">${esc(T[lang].navExplore)}</a></nav><nav aria-label="${fh[1]}"><h4>${fh[1]}</h4><a href="transport.html" data-i="navTransport">${esc(T[lang].navTransport)}</a><a href="hubs.html" data-i="navHubs">${esc(T[lang].navHubs)}</a><a href="wisdom.html" data-i="navWisdom">${esc(T[lang].navWisdom)}</a></nav><nav aria-label="${fh[2]}"><h4>${fh[2]}</h4><a href="saved.html" data-i="navSaved">${esc(T[lang].navSaved)}</a><a href="account.html" data-i="navAccount">${esc(T[lang].navAccount)}</a><a href="destinations.html?from=talborjt&to=taghazout" data-i="tripgo">${esc(T[lang].tripgo)}</a><a href="search.html">${lang==='fr'?'Recherche':'Search'}</a><a href="notifications.html">Notifications</a><a href="contributions.html">${lang==='fr'?'Mes envois':'My contributions'}</a></nav><nav aria-label="${fh[3]}"><h4>${fh[3]}</h4><a href="about.html">${lang==='fr'?'À propos':'About'}</a><a href="how-it-works.html">${lang==='fr'?'Comment ça marche':'How it works'}</a><a href="contact.html">Contact</a><a href="changelog.html">${lang==='fr'?'Nouveautés':'Changelog'}</a></nav><nav aria-label="${fh[4]}"><h4>${fh[4]}</h4><a href="help.html">${lang==='fr'?'Aide':'Help Center'}</a><a href="report.html">${lang==='fr'?'Signaler un problème':'Report a problem'}</a><a href="suggest.html">${lang==='fr'?'Idée':'Suggest an idea'}</a><a href="privacy.html">${lang==='fr'?'Confidentialité':'Privacy Policy'}</a><a href="terms.html">${lang==='fr'?'Conditions':'Terms'}</a><a href="cookies.html">Cookies</a><a href="disclaimer.html">${lang==='fr'?'Avertissement':'Disclaimer'}</a><a href="accessibility.html">${lang==='fr'?'Accessibilité':'Accessibility'}</a><a href="data-deletion.html">${lang==='fr'?'Supprimer mes données':'Data deletion'}</a></nav></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Movocco · ${esc(T[lang].foot)}</span><span data-i="agadirfirst">${esc(T[lang].agadirfirst)}</span></div></div></footer>`;
  }
}

// Destinations grid in the demo's own card markup. No photo or tagline is invented:
// our dataset has names, kind, coordinates and the nearest stop, nothing else.
function renderDemoDestinations(){
  const el=$('all-destinations'); if(!el) return;
  const q=($('destination-search')?.value||'').toLowerCase();
  const list=D.places.filter(p=>!q||p.en.toLowerCase().includes(q)||p.fr.toLowerCase().includes(q)||String(p.stop).toLowerCase().includes(q));
  const empty=$('empty-destinations'); if(empty) empty.hidden=list.length>0;
  // Title opens the place page; 'See how to get there' plans the journey.
  el.innerHTML=list.map(p=>`<article class="destination-card"><div class="destination-card-body"><small>${esc(T[lang]['kind'+p.kind]||p.kind)}</small><h3><a href="destination.html?place=${encodeURIComponent(p.id)}">${esc(p[lang])} ↗</a></h3><p>${esc(T[lang].destDetailStop)}: ${esc(p.stop)}</p><a class="dest-detail-link" href="destinations.html?from=talborjt&to=${encodeURIComponent(p.id)}">${esc(T[lang].destOpen)}</a></div></article>`).join('');
}

// Single place, in the demo's own destination markup. Only facts we hold: name, kind,
// nearest ALSA stop and the dataset coordinates. Nothing invented.
function renderDemoDestination(){
  const nameEl=$('destination-name'); if(!nameEl) return;
  const p=place(new URLSearchParams(location.search).get('place')||new URLSearchParams(location.search).get('id'));
  const kind=$('destination-kind'), tag=$('destination-tagline'), desc=$('destination-description'), hl=$('destination-highlights'), link=$('destination-route-link');
  if(!p){
    nameEl.textContent=T[lang].destNotFound;
    if(tag) tag.textContent='';
    if(desc) desc.textContent='';
    if(hl) hl.innerHTML='';
    if(link) link.href='destinations.html';
    return;
  }
  nameEl.textContent=p[lang];
  if(kind) kind.textContent=(T[lang]['kind'+p.kind]||p.kind).toUpperCase()+' · AGADIR · MOROCCO';
  if(tag) tag.textContent=T[lang].destDetailStop+': '+p.stop;
  if(desc) desc.textContent=T[lang].destDetailCoords+': '+p.lat.toFixed(4)+', '+p.lon.toFixed(4)+'.';
  if(hl) hl.innerHTML=`<span class="highlight">${esc(T[lang].destDetailStop)}: ${esc(p.stop)}</span>`;
  if(link) link.href=`destinations.html?from=talborjt&to=${encodeURIComponent(p.id)}`;
}

// Saved journeys live in this browser only; nothing leaves the device.
const SAVED_KEY='movocco.saved';
function getSaved(){try{const v=JSON.parse(localStorage.getItem(SAVED_KEY)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}}
function setSaved(l){try{localStorage.setItem(SAVED_KEY,JSON.stringify(l))}catch(e){}}
function savedIndex(f,t,m){return getSaved().findIndex(s=>s.from===f&&s.to===t&&s.mode===m)}
function toggleSaved(f,t,m){const l=getSaved(),i=savedIndex(f,t,m);if(i>=0)l.splice(i,1);else l.push({from:f,to:t,mode:m});setSaved(l);return i<0}

// Transport Guide: Inform -> Understand -> Travel with confidence.
// Only fares/hours held in data.js are shown; unknown stays unknown.
const TG_UI={
en:{kicker:'Inform · Understand · Travel with confidence',h1:'Understand how Morocco moves.',intro:'Discover the different ways to travel around Morocco, learn how each transport service works and get practical information before starting your journey.',searchL:'Search',placeL:'Place',filterL:'Filter',guides:'guides',searchPh:'Search a guide: taxi, bus, airport…',allLoc:'All places',airport:'Airport',gare:'Bus station',catK:'01 / Categories',catH:'Every way to move',empty:'No guide matches. Try another word.',undK:'02 / Understanding',undH:'What tourists ask first',phrasesH:'Useful words',locK:'03 / Local guides',locH:'Agadir and around',tipK:'04 / Travel tips',tipH:'Before you ride',cmpK:'05 / Compare',cmpH:'Which one for you?',mapBtn:'See stations on the map →',reportBtn:'Report wrong information',planBtn:'Plan my trip →',all:'All',saved:'Saved ✓',save:'Save guide',overview:'Overview',how:'How it works',where:'Where to find it',pricing:'Pricing',routes:'Routes and coverage',hours:'Operating hours',tips:'Practical tips',rules:'Important rules',unknownHours:'Ask at the station or stop.',use:'Best for',cover:'Coverage',pay:'You pay',avail:'Availability',type:'Transport',plan:'Plan a trip →',stations:'Stations →'},
fr:{kicker:'Informer · Comprendre · Voyager en confiance',h1:'Comprenez comment le Maroc bouge.',intro:'Découvrez les façons de voyager au Maroc, apprenez comment chaque transport marche, et préparez votre trajet avant de partir.',searchL:'Chercher',placeL:'Lieu',filterL:'Filtrer',guides:'guides',searchPh:'Chercher un guide : taxi, bus, aéroport…',allLoc:'Tous les lieux',airport:'Aéroport',gare:'Gare routière',catK:'01 / Catégories',catH:'Toutes les façons de bouger',empty:'Aucun guide. Essayez un autre mot.',undK:'02 / Comprendre',undH:'Les questions des touristes',phrasesH:'Mots utiles',locK:'03 / Guides locaux',locH:'Agadir et autour',tipK:'04 / Conseils',tipH:'Avant de monter',cmpK:'05 / Comparer',cmpH:'Lequel pour vous ?',mapBtn:'Voir les stations sur la carte →',reportBtn:'Signaler une erreur',planBtn:'Planifier mon trajet →',all:'Tout',saved:'Enregistré ✓',save:'Enregistrer',overview:'En bref',how:'Comment ça marche',where:'Où le trouver',pricing:'Prix',routes:'Lignes et zones',hours:'Horaires',tips:'Conseils pratiques',rules:'Règles importantes',unknownHours:'Demandez à la station ou à l’arrêt.',use:'Idéal pour',cover:'Zone',pay:'Vous payez',avail:'Disponibilité',type:'Transport',plan:'Planifier un trajet →',stations:'Stations →'}};
// id, category, photo, locations, mode id for fare/checked
const TG_GUIDES=[
{id:'bus',cat:'bus',img:'alsa',loc:'agadir taghazout',mode:'alsa',
 en:{t:'City bus — ALSA & Amalway',o:'The city network: ALSA buses on fixed lines, plus the Amalway Trambus on its own track from the Port to El Hajeb (34 stations).',how:'Wait at a named stop, raise your hand, board at the front and pay the driver. On Amalway, use the station platform.',where:'Named stops across Agadir; Amalway stations from Port to El Hajeb, passing Souk El Had.',routes:'Inside Agadir, and lines out to Taghazout (L32/L33) and Crocoparc (L34) — the city fare does not apply outside Agadir.',hours:'Amalway: every 10 min from 06:00. Example ALSA line L26 to Souk El Had: 06:30–21:00, every 30 min. Other lines: check at the stop.',tips:'Say your stop name when you board. Keep small coins ready.',rules:'One ticket per ride. Keep your ticket until you get off.'},
 fr:{t:'Bus de ville — ALSA et Amalway',o:'Le réseau de la ville : les bus ALSA sur des lignes fixes, et le Trambus Amalway sur sa voie, du Port à El Hajeb (34 stations).',how:'Attendez à un arrêt, levez la main, montez devant et payez le chauffeur. Pour Amalway, utilisez le quai de la station.',where:'Des arrêts nommés dans tout Agadir ; les stations Amalway du Port à El Hajeb, par Souk El Had.',routes:'Dans Agadir, et des lignes vers Taghazout (L32/L33) et Crocoparc (L34) — le prix de la ville ne vaut pas hors d’Agadir.',hours:'Amalway : toutes les 10 min dès 06h00. Exemple : la ligne ALSA L26 vers Souk El Had, 06h30–21h00, toutes les 30 min. Autres lignes : demandez à l’arrêt.',tips:'Dites le nom de votre arrêt en montant. Gardez des pièces prêtes.',rules:'Un ticket par trajet. Gardez votre ticket jusqu’à la descente.'}},
{id:'petit',cat:'taxi',img:'petit',loc:'agadir',mode:'petit',
 en:{t:'Petit taxi',o:'Small orange-red taxis for short trips inside the city, door to door.',how:'Wave one down in the street or take one at a taxi stand. The fare runs on the meter.',where:'Streets and stands across Agadir — near Souk El Had, the Marina and Talborjt.',routes:'Inside the city limits only. For Taghazout or the airport, use a grand taxi, bus or app.',hours:'Day and night; the night meter rate applies roughly 20:00–06:00.',tips:'Ask for the meter before you sit down. Say a landmark plus the district.',rules:'Meter on, or agree the total price before you get in. Small car: little luggage space.'},
 fr:{t:'Petit taxi',o:'Petits taxis orange-rouge pour les trajets courts dans la ville, porte à porte.',how:'Arrêtez-en un dans la rue ou prenez-en un à une station de taxis. Le prix marche au compteur.',where:'Dans les rues et les stations d’Agadir — près de Souk El Had, de la Marina et de Talborjt.',routes:'Dans la ville seulement. Pour Taghazout ou l’aéroport, prenez un grand taxi, un bus ou une app.',hours:'Jour et nuit ; le tarif de nuit vaut environ de 20h00 à 06h00.',tips:'Demandez le compteur avant de monter. Dites un repère et le quartier.',rules:'Compteur allumé, ou fixez le prix total avant de monter. Petite voiture : peu de place pour les bagages.'}},
{id:'grand',cat:'taxi',img:'grand',loc:'agadir taghazout gare',mode:'grand',
 en:{t:'Grand taxi',o:'Shared cars and vans between towns. Shared = you pay per seat and it leaves when full. Private = you pay for the whole car.',how:'Go to the grand taxi stand, find the car for your town, agree the seat price, then wait until it fills — or hire it private.',where:'Grand taxi stands, including near the bus station (Gare Routière). Ask for your destination by name.',routes:'Between towns: Taghazout, Inezgane, Aït Melloul and further in Souss-Massa.',hours:'No fixed timetable — shared cars leave when full.',tips:'Agree the per-seat price before boarding. Confirm where it drops you.',rules:'Shared price is per seat. If you want to leave now, you pay for the empty seats too.'},
 fr:{t:'Grand taxi',o:'Voitures et fourgons partagés entre les villes. Partagé = vous payez par place, départ quand c’est plein. Privé = vous payez toute la voiture.',how:'Allez à la station de grands taxis, trouvez la voiture pour votre ville, fixez le prix par place, puis attendez qu’elle se remplisse — ou prenez-la en privé.',where:'Les stations de grands taxis, aussi près de la gare routière. Demandez votre destination par son nom.',routes:'Entre les villes : Taghazout, Inezgane, Aït Melloul et plus loin dans le Souss-Massa.',hours:'Pas d’horaire fixe — les voitures partagées partent quand elles sont pleines.',tips:'Fixez le prix par place avant de monter. Vérifiez où il vous dépose.',rules:'Le prix partagé est par place. Pour partir tout de suite, vous payez aussi les places vides.'}},
{id:'intercity',cat:'bus',img:'guide',loc:'gare agadir',mode:null,
 en:{t:'Intercity bus',o:'Long-distance coaches between cities — companies such as CTM and Supratours, plus other operators at the bus station.',how:'Buy your ticket at the station or the company office, keep it with your luggage tag, and board when your bus is called.',where:'Agadir bus station (Gare Routière). Company offices are at and around the station.',routes:'From Agadir to other Moroccan cities. Check the board at the station for today’s departures.',hours:'Depends on the company and the day — check at the station. We do not publish times we have not checked.',tips:'Arrive early with your ticket and ID. Ask where luggage goes before boarding.',rules:'Ticket first, then board. Keep the luggage tag until arrival.'},
 fr:{t:'Bus entre villes',o:'Les cars longue distance entre les villes — des compagnies comme CTM et Supratours, et d’autres à la gare routière.',how:'Achetez votre ticket à la gare ou au bureau de la compagnie, gardez-le avec l’étiquette bagage, et montez quand on appelle votre bus.',where:'La gare routière d’Agadir. Les bureaux des compagnies sont à la gare et autour.',routes:'D’Agadir vers les autres villes du Maroc. Regardez le tableau à la gare pour les départs du jour.',hours:'Cela dépend de la compagnie et du jour — demandez à la gare. Nous ne publions pas d’horaires non vérifiés.',tips:'Arrivez en avance avec votre ticket et une pièce d’identité. Demandez où vont les bagages avant de monter.',rules:'Ticket d’abord, puis montez. Gardez l’étiquette bagage jusqu’à l’arrivée.'}},
{id:'rural',cat:'taxi',img:'grand',loc:'taghazout agadir',mode:'grand',
 en:{t:'Rural & shared transport',o:'Shared grand taxis and local connections linking villages and small towns around Agadir, like Taghazout and the coast.',how:'Find the shared car for your village at the stand, agree the seat price, and ride with other passengers.',where:'Grand taxi stands in Agadir and in each town. Ask locals: “Fin kayn…?” — where is…?',routes:'Agadir ↔ Taghazout and other Souss-Massa towns and villages.',hours:'No timetable — cars leave when full, mostly in the daytime.',tips:'Travel earlier in the day; shared cars are harder to find late. Carry small cash.',rules:'Price per seat, agreed before boarding. The drop point may be the town centre, not your exact address.'},
 fr:{t:'Transport rural et partagé',o:'Grands taxis partagés et liaisons locales entre les villages et petites villes autour d’Agadir, comme Taghazout et la côte.',how:'Trouvez la voiture partagée pour votre village à la station, fixez le prix par place, et voyagez avec d’autres passagers.',where:'Les stations de grands taxis à Agadir et dans chaque ville. Demandez : « Fin kayn…? » — où est…?',routes:'Agadir ↔ Taghazout et d’autres villes et villages du Souss-Massa.',hours:'Pas d’horaire — départ quand c’est plein, surtout le jour.',tips:'Voyagez tôt dans la journée ; le soir, c’est plus dur à trouver. Gardez de la petite monnaie.',rules:'Prix par place, fixé avant de monter. La dépose peut être au centre-ville, pas à votre adresse exacte.'}},
{id:'airport',cat:'airport',img:'alsa',loc:'airport agadir',mode:'airport',
 en:{t:'Airport transfers',o:'Agadir Al Massira Airport is outside the city. Options: the ALSA L-AE shuttle bus, grand taxi, or a ride app.',how:'Shuttle: board L-AE at the airport for the Vallée des oiseaux interchange in the centre. Taxi/app: agree or check the price before you ride.',where:'L-AE stop at the airport; city terminus at Vallée des oiseaux, beside Bank Al-Maghrib.',routes:'Airport ↔ Agadir centre, about 27 km, 10 stops on the shuttle.',hours:'Shuttle roughly hourly, about 50 min. Check the stop board for today.',tips:'Keep your return ticket safe — it is valid 15 days. Agree taxi prices before boarding.',rules:'Shuttle ticket: 50 DH single, 80 DH return. Taxis: price agreed first, no meter surprise.'},
 fr:{t:'Transferts aéroport',o:'L’aéroport Agadir Al Massira est hors de la ville. Options : la navette ALSA L-AE, un grand taxi, ou une app.',how:'Navette : prenez le L-AE à l’aéroport vers Vallée des oiseaux, au centre. Taxi/app : fixez ou vérifiez le prix avant de monter.',where:'Arrêt L-AE à l’aéroport ; terminus en ville à Vallée des oiseaux, à côté de Bank Al-Maghrib.',routes:'Aéroport ↔ centre d’Agadir, environ 27 km, 10 arrêts en navette.',hours:'Navette environ toutes les heures, environ 50 min. Regardez le panneau à l’arrêt pour aujourd’hui.',tips:'Gardez votre ticket retour — il vaut 15 jours. Fixez le prix du taxi avant de monter.',rules:'Navette : 50 DH aller, 80 DH aller-retour. Taxis : prix fixé avant, pas de surprise.'}},
{id:'app',cat:'app',img:'app',loc:'agadir airport',mode:'app',
 en:{t:'Ride apps — inDrive / Uber / SimpleRide',o:'Book a car in the app, door to door, with the price shown before you confirm.',how:'Set pickup and destination, check the price in the app, confirm, and meet the driver at the pin.',where:'Wherever you are in Agadir — set the pickup pin where the car can stop.',routes:'Inside Agadir and to nearby places, as the app allows.',hours:'Depends on drivers online in the app.',tips:'Check the car plate before getting in. Keep the trip in the app.',rules:'Price is the one shown in the app — no cash negotiation needed.'},
 fr:{t:'Apps — inDrive / Uber / SimpleRide',o:'Réservez une voiture dans l’app, porte à porte, avec le prix affiché avant de confirmer.',how:'Choisissez le départ et la destination, vérifiez le prix dans l’app, confirmez, et retrouvez le chauffeur au point indiqué.',where:'Où que vous soyez à Agadir — mettez le point là où la voiture peut s’arrêter.',routes:'Dans Agadir et vers les lieux proches, selon l’app.',hours:'Cela dépend des chauffeurs en ligne dans l’app.',tips:'Vérifiez la plaque avant de monter. Gardez le trajet dans l’app.',rules:'Le prix est celui affiché dans l’app — pas besoin de négocier en espèces.'}},
{id:'rental',cat:'app',img:'rental',loc:'agadir airport',mode:'rental',
 en:{t:'Car & scooter rental',o:'Rent a car or scooter for a day out of the city — the coast, the valleys, places buses do not reach well.',how:'Book with an agency, check the deposit and insurance in writing, then inspect the vehicle before you sign.',where:'Rental agencies in Agadir and at the airport.',routes:'Where you drive — best outside the city, not for short city trips.',hours:'Agency hours; ask when you book.',tips:'Ask about deposit, insurance excess, fuel and mileage before signing. Helmet on a scooter, always.',rules:'Bring the licence the agency asks for. Get the total price in writing.'},
 fr:{t:'Location voiture et scooter',o:'Louez une voiture ou un scooter pour une journée hors de la ville — la côte, les vallées, les lieux mal desservis par les bus.',how:'Réservez chez une agence, vérifiez la caution et l’assurance par écrit, puis regardez le véhicule avant de signer.',where:'Les agences de location à Agadir et à l’aéroport.',routes:'Où vous conduisez — mieux hors de la ville, pas pour les petits trajets en ville.',hours:'Horaires de l’agence ; demandez à la réservation.',tips:'Demandez caution, franchise, carburant et kilométrage avant de signer. Casque en scooter, toujours.',rules:'Apportez le permis demandé par l’agence. Demandez le prix total par écrit.'}}];
const TG_UNDER=[
{en:['Petit or grand taxi?','Petit: small, orange-red, inside the city, meter. Grand: shared, between towns, price per seat, leaves when full.'],fr:['Petit ou grand taxi ?','Petit : petit, orange-rouge, dans la ville, compteur. Grand : partagé, entre les villes, prix par place, départ quand c’est plein.']},
{en:['Shared or private?','Shared grand taxi: cheaper per seat, you wait for it to fill. Private: you pay the whole car and leave now.'],fr:['Partagé ou privé ?','Grand taxi partagé : moins cher par place, vous attendez qu’il se remplisse. Privé : vous payez toute la voiture et partez tout de suite.']},
{en:['How do I find the right stop?','Bus stops are named. Check the line number and direction, raise your hand, and say your stop when you board.'],fr:['Comment trouver le bon arrêt ?','Les arrêts de bus ont des noms. Vérifiez le numéro de ligne et le sens, levez la main, et dites votre arrêt en montant.']},
{en:['How do I pay?','Bus and Trambus: cash to the driver, 5 DH inside Agadir. Petit taxi: meter. Grand taxi: agreed seat price. Apps: price in the app.'],fr:['Comment payer ?','Bus et Trambus : espèces au chauffeur, 5 DH dans Agadir. Petit taxi : compteur. Grand taxi : prix par place fixé avant. Apps : prix dans l’app.']},
{en:['Asking locals','“Fin kayn l’arrêt?” = where is the stop? “Bshhal?” = how much? People will point you the right way.'],fr:['Demander aux gens','« Fin kayn l’arrêt ? » = où est l’arrêt ? « Bshhal ? » = combien ? Les gens vous montrent le chemin.']},
{en:['Changing transport','Plan the change at a hub: Souk El Had, Vallée des oiseaux, Gare Routière. Leave time between the two rides.'],fr:['Changer de transport','Prévoyez le changement à un pôle : Souk El Had, Vallée des oiseaux, Gare Routière. Gardez du temps entre les deux trajets.']}];
const TG_LOCAL=[
{en:['Agadir city bus','5 DH inside Agadir. Lines to Souk El Had, the Corniche, Gare Routière and the Kasbah (L24).'],fr:['Bus de ville d’Agadir','5 DH dans Agadir. Lignes vers Souk El Had, la Corniche, la Gare Routière et la Kasbah (L24).'],href:'destinations.html?from=talborjt&to=souk'},
{en:['Agadir petit taxis','Orange-red, metered: day 2 DH + 2 DH/km, night 3 DH + 3 DH/km. City only.'],fr:['Petits taxis d’Agadir','Orange-rouge, au compteur : jour 2 DH + 2 DH/km, nuit 3 DH + 3 DH/km. Ville seulement.'],href:'#mode-petit'},
{en:['Grand taxi stations','Shared cars to Taghazout, Inezgane and Aït Melloul. Price per seat, agree first.'],fr:['Stations de grands taxis','Voitures partagées vers Taghazout, Inezgane et Aït Melloul. Prix par place, à fixer avant.'],href:'hubs.html'},
{en:['To Taghazout','ALSA L32/L33 from Anezi, or shared grand taxi. City fare does not apply — price unknown, ask first.'],fr:['Vers Taghazout','ALSA L32/L33 depuis Anezi, ou grand taxi partagé. Le prix de la ville ne vaut pas — prix inconnu, demandez avant.'],href:'destinations.html?from=talborjt&to=taghazout'},
{en:['To Aït Melloul & Inezgane','Bus and shared grand taxi from Agadir. Check the line and seat price at the stand.'],fr:['Vers Aït Melloul et Inezgane','Bus et grand taxi partagé depuis Agadir. Vérifiez la ligne et le prix par place à la station.'],href:'hubs.html'},
{en:['Airport Al Massira','L-AE shuttle 50 DH single / 80 DH return, or taxi/app with price agreed first.'],fr:['Aéroport Al Massira','Navette L-AE 50 DH aller / 80 DH aller-retour, ou taxi/app avec prix fixé avant.'],href:'destinations.html?from=airport&to=talborjt'}];
const TG_TIPS=[
{en:['Do not overpay','Meter on in a petit taxi, seat price agreed in a grand taxi, app price checked before you confirm.'],fr:['Ne payez pas trop','Compteur dans le petit taxi, prix par place fixé dans le grand taxi, prix vérifié dans l’app avant de confirmer.']},
{en:['Find the right station','Say the town name at the stand and check the car’s destination before you sit down.'],fr:['Trouvez la bonne station','Dites le nom de la ville à la station et vérifiez la destination de la voiture avant de monter.']},
{en:['Between cities','Buy intercity tickets at the Gare Routière, arrive early, keep the luggage tag.'],fr:['Entre les villes','Achetez les tickets à la Gare Routière, arrivez en avance, gardez l’étiquette bagage.']},
{en:['Missed your ride?','Shared cars leave when full — the next one fills after. For buses, ask at the stop for the next line.'],fr:['Vous avez raté votre trajet ?','Les voitures partagées partent pleines — la suivante se remplit après. Pour les bus, demandez la prochaine ligne à l’arrêt.']},
{en:['At night','Petit taxi night meter from about 20:00. Prefer lit stands and app rides with the plate checked.'],fr:['La nuit','Compteur de nuit du petit taxi dès environ 20h00. Préférez les stations éclairées et les apps, plaque vérifiée.']},
{en:['Before a shared taxi','Seat price, drop point, and shared or private — three questions, before boarding.'],fr:['Avant un taxi partagé','Prix par place, lieu de dépose, partagé ou privé — trois questions, avant de monter.']}];
let tgCat='all';
function tgSaved(){try{return JSON.parse(localStorage.getItem('movocco.savedGuides')||'[]')}catch(e){return[]}}
function renderDemoTransport(){
  const el=$('transport-guides'); if(!el) return;
  const u=TG_UI[lang];
  document.querySelectorAll('[data-tg]').forEach(n=>{const k=n.dataset.tg;if(u[k])n.textContent=u[k]});
  const ph=$('tg-search'); if(ph)ph.placeholder=u.searchPh;
  const cats=[['all',u.all],['bus',lang==='fr'?'Bus':'Bus'],['taxi','Taxi'],['airport',u.airport],['app','Apps & rental']];
  const chips=$('tg-chips');
  if(chips)chips.innerHTML=cats.map(([c,l])=>`<button type="button" aria-pressed="${tgCat===c}" class="tg-chip${tgCat===c?' on':''}" data-cat="${c}">${esc(l)}</button>`).join('');
  const q=(ph?ph.value:'').trim().toLowerCase(), loc=($('tg-loc')||{}).value||'';
  const saved=tgSaved();
  const list=TG_GUIDES.filter(g=>(tgCat==='all'||g.cat===tgCat)&&(!loc||g.loc.includes(loc))&&(!q||(g[lang].t+' '+g[lang].o+' '+g.id).toLowerCase().includes(q)));
  el.innerHTML=list.map(g=>{const m=g.mode?D.modes.find(x=>x.id===g.mode):null;const c=g[lang];
    const rows=[[u.overview,c.o],[u.how,c.how],[u.where,c.where],[u.pricing,m?m.fareLabel[lang]:(lang==='fr'?'Prix inconnu — demandez à la gare.':'Price unknown — ask at the station.')],[u.routes,c.routes],[u.hours,c.hours||u.unknownHours],[u.tips,c.tips],[u.rules,c.rules]];
    const readLabel=lang==='fr'?'Lire le guide':'Read the guide',backLabel=lang==='fr'?'Retour':'Back',closeLabel=lang==='fr'?'Fermer le guide':'Close guide';
    return `<article class="tg-card tg-flip" id="mode-${g.id}"><div class="tg-flip-inner"><div class="tg-face tg-face-front"><span class="tg-card-img"><img src="assets/transport/${g.img}.jpg?v=20261215h151" alt="${esc(c.t)}" width="640" height="420" loading="lazy"></span><div class="tg-card-b"><small>${esc((cats.find(x=>x[0]===g.cat)||[])[1]||'')}</small><h3>${esc(c.t)}</h3><p class="tg-card-desc">${esc(c.o)}</p><p class="tg-fare">${esc(m?m.fareLabel[lang]:(lang==='fr'?'Prix inconnu':'Price unknown'))}</p><button type="button" class="tg-read" data-flip-open aria-expanded="false" aria-controls="guide-${g.id}">${esc(readLabel)} <span aria-hidden="true">↻</span></button><div class="tg-actions"><button type="button" class="tg-save" data-save="${g.id}" aria-pressed="${saved.includes(g.id)}">${esc(saved.includes(g.id)?u.saved:u.save)}</button><a href="destinations.html">${esc(u.plan)}</a><a href="hubs.html">${esc(u.stations)}</a></div></div></div><section class="tg-face tg-face-back" id="guide-${g.id}" aria-label="${esc(c.t)} — ${esc(readLabel)}" aria-hidden="true" inert><div class="tg-guide-head"><div><small>${esc((cats.find(x=>x[0]===g.cat)||[])[1]||'')}</small><h3>${esc(c.t)}</h3></div><button type="button" class="tg-flip-close" data-flip-close aria-label="${esc(closeLabel)}">×</button></div><div class="tg-guide-scroll">${rows.map(([k,v])=>`<h4>${esc(k)}</h4><p>${esc(v)}</p>`).join('')}</div><button type="button" class="tg-read tg-back" data-flip-close>${esc(backLabel)} <span aria-hidden="true">↩</span></button></section></div></article>`}).join('');
  const em=$('tg-empty'); if(em)em.hidden=list.length>0;
  const cnt=$('tg-count'); if(cnt)cnt.textContent=list.length+' '+u.guides;
  const und=$('tg-understand'); if(und){const faqItem=(x,i)=>`<details class="tg-faq" style="--i:${i}"${i===0?' open':''}><summary>${esc(x[lang][0])}</summary><p>${esc(x[lang][1])}</p></details>`;und.innerHTML=[0,1].map(c=>`<div class="tg-faq-col">${TG_UNDER.map((x,i)=>i%2===c?faqItem(x,i):'').join('')}</div>`).join('');}
  if(und){const faqs=[...und.querySelectorAll('.tg-faq')];const openFaq=d=>faqs.forEach(x=>{x.open=x===d});
    faqs.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)faqs.forEach(x=>{if(x!==d)x.open=false})}));
    if(matchMedia('(hover:hover) and (pointer:fine)').matches)faqs.forEach(d=>{d.onmouseenter=()=>openFaq(d);d.onmouseleave=()=>{d.open=false};d.onfocusin=()=>openFaq(d)});}
  const cards=(id,arr)=>{const n=$(id);if(n)n.innerHTML=arr.map((x,i)=>`<article class="tg-mini"><small>0${i+1}</small><h3>${esc(x[lang][0])}</h3><p>${esc(x[lang][1])}</p>${x.href?`<a href="${x.href}">${esc(u.plan)}</a>`:''}</article>`).join('')};
  cards('tg-local',TG_LOCAL);cards('tg-tips',TG_TIPS);
  const cmp=$('tg-compare');
  if(cmp){const rows=TG_GUIDES.map(g=>{const m=g.mode?D.modes.find(x=>x.id===g.mode):null;return `<tr><td data-label="${esc(u.type)}"><a href="#mode-${g.id}">${esc(g[lang].t)}</a></td><td data-label="${esc(u.cover)}">${esc(g[lang].routes.split('.')[0])}.</td><td data-label="${esc(u.pay)}">${esc(m?m.fareLabel[lang]:(lang==='fr'?'Prix inconnu':'Price unknown'))}</td><td data-label="${esc(u.avail)}">${esc(g[lang].hours.split('.')[0])}.</td></tr>`}).join('');
    cmp.innerHTML=`<thead><tr><th>${esc(u.type)}</th><th>${esc(u.cover)}</th><th>${esc(u.pay)}</th><th>${esc(u.avail)}</th></tr></thead><tbody>${rows}</tbody>`}
  if(chips)chips.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{tgCat=b.dataset.cat;renderDemoTransport()});
  if(ph&&!ph.dataset.wired){ph.dataset.wired=1;ph.oninput=()=>renderDemoTransport()}
  const lc=$('tg-loc'); if(lc&&!lc.dataset.wired){lc.dataset.wired=1;lc.onchange=()=>renderDemoTransport()}
  el.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{let s=tgSaved();const id=b.dataset.save;s=s.includes(id)?s.filter(x=>x!==id):[...s,id];try{localStorage.setItem('movocco.savedGuides',JSON.stringify(s))}catch(e){}renderDemoTransport()});
  const setFlip=(card,open,focus)=>{if(!card)return;const front=card.querySelector('.tg-face-front'),back=card.querySelector('.tg-face-back'),read=card.querySelector('[data-flip-open]');card.classList.toggle('is-flipped',open);if(read)read.setAttribute('aria-expanded',String(open));if(front){front.toggleAttribute('inert',open);front.setAttribute('aria-hidden',String(open))}if(back){back.toggleAttribute('inert',!open);back.setAttribute('aria-hidden',String(!open))}if(focus)setTimeout(()=>{const target=open?card.querySelector('.tg-flip-close'):read;if(target)target.focus()},reducedMotion()?0:380)};
  el.querySelectorAll('[data-flip-open]').forEach(b=>b.onclick=()=>setFlip(b.closest('.tg-flip'),true,true));
  el.querySelectorAll('[data-flip-close]').forEach(b=>b.onclick=()=>setFlip(b.closest('.tg-flip'),false,true));
  el.querySelectorAll('.tg-flip').forEach(card=>card.onkeydown=ev=>{if(ev.key==='Escape'&&card.classList.contains('is-flipped')){ev.preventDefault();setFlip(card,false,true)}});
  const openHash=()=>{if(!location.hash)return;let t=null;try{t=document.querySelector(location.hash)}catch(e){}if(t&&t.classList.contains('tg-flip')){t.classList.add('is-current');setFlip(t,true,false)}};
  if(!el.dataset.flipHash){el.dataset.flipHash='1';window.addEventListener('hashchange',()=>{const grid=$('transport-guides');if(!grid||!location.hash)return;let t=null;try{t=grid.querySelector(location.hash)}catch(e){}if(t&&t.classList.contains('tg-flip')){t.classList.add('is-current');const front=t.querySelector('.tg-face-front'),back=t.querySelector('.tg-face-back'),read=t.querySelector('[data-flip-open]');t.classList.add('is-flipped');if(read)read.setAttribute('aria-expanded','true');if(front){front.setAttribute('inert','');front.setAttribute('aria-hidden','true')}if(back){back.removeAttribute('inert');back.setAttribute('aria-hidden','false')}}})}
  openHash();
}

// Saved page: each saved pair is re-planned so the price shown is today's, not a
// snapshot taken when it was saved. A mode we no longer hold says so.
async function renderSaved(){
  const list=$('saved-list'), empty=$('saved-empty'); if(!list||!empty) return;
  const items=getSaved().filter(s=>place(s.from)&&place(s.to));
  if(!items.length){list.innerHTML='';empty.hidden=false;return}
  empty.hidden=true;
  const cards=[];
  for(const s of items){
    const a=place(s.from), b=place(s.to);
    let row=null;
    try{const d=await movCachedJSON(`/api/plan?from=${encodeURIComponent(s.from)}&to=${encodeURIComponent(s.to)}`,300000);if(d){row=(d.options||[]).find(o=>o.mode===s.mode)}}
    catch(e){const l=localRows(a,b);row=l.rows.find(o=>o.id===s.mode)}
    const title=esc(a[lang])+' → '+esc(b[lang]);
    const price=row?(row.fare===null&&!row.showLabel?T[lang].unknown:(row.fareLabel&&typeof row.fareLabel==='object'?(row.fareLabel[lang]||row.fareLabel.en):row.fareLabel)):T[lang].savedGone;
    const rt=row?(typeof row.time==='string'?row.time:(row.time&&row.time[lang])||T[lang].timenotpub):'';
    const meta=row?`<span>◷ ${esc(rt)}</span>`:'';
    cards.push(`<article class="result-card mode-card mode-${esc(s.mode)}" style="--mode-color:${modeColor(s.mode)}"><div class="result-top"><div class="result-type"><span class="mode-symbol">${esc(row&&row.icon?row.icon:'')}</span><div><h3>${title}</h3><span class="subtitle">${esc(row?row[lang]:'')}</span></div></div><div class="result-price">${esc(price)}</div></div><div class="result-meta">${meta}</div><div class="result-footer"><a class="saved-open" href="destinations.html?from=${encodeURIComponent(s.from)}&to=${encodeURIComponent(s.to)}">${esc(T[lang].tripgo)} →</a><button class="save-btn" type="button" data-from="${esc(s.from)}" data-to="${esc(s.to)}" data-mode="${esc(s.mode)}">${esc(T[lang].removeBtn)}</button><a href="${gmap(a,b,s.mode)}" target="_blank" rel="noopener">${esc(T[lang].openin)}</a></div></article>`);
  }
  list.innerHTML=cards.join('');
  list.querySelectorAll('.save-btn').forEach(btn=>{btn.onclick=()=>{toggleSaved(btn.dataset.from,btn.dataset.to,btn.dataset.mode);renderSaved()}});
}

function wireSaveButtons(){
  document.querySelectorAll('.save-btn[data-from]').forEach(btn=>{
    const {from,to,mode}=btn.dataset;
    const on=savedIndex(from,to,mode)>=0;
    btn.textContent=on?T[lang].savedBtn:T[lang].saveBtn;
    btn.setAttribute('aria-pressed',String(on));
    btn.onclick=()=>{const now=toggleSaved(from,to,mode);btn.textContent=now?T[lang].savedBtn:T[lang].saveBtn;btn.setAttribute('aria-pressed',String(now))};
  });
}

// Home page in the demo's own markup: the search panel goes to destinations.html, the
// strip to the transport guide, and the featured cards are our own places.
function renderHome(){
  const dl=$('places');
  if(dl) dl.innerHTML=D.places.map(p=>`<option value="${esc(p[lang])}">`).join('');
  const strip=$('home-strip');
  if(strip){
    const items=[['mode-alsa','alsa','ALSA city bus in Agadir','Bus urbain ALSA à Agadir'],['mode-amalway','amalway','Amalway Trambus station in Agadir','Station du Trambus Amalway à Agadir'],['mode-petit','petit','Orange-red petit taxi in Agadir','Petit taxi orange-rouge à Agadir'],['mode-grand','grand','Grand taxi in Agadir','Grand taxi à Agadir'],['mode-app','app','inDrive, Uber and SimpleRide ride apps in Agadir','Applications inDrive, Uber et SimpleRide à Agadir']];
    strip.innerHTML=items.map(([id,key,altEn,altFr])=>{
      const m=D.modes.find(x=>x.id===key);
      return `<a href="transport.html#${id}"><img src="assets/transport/${key}.jpg?v=20261215h151" alt="${esc(lang==='fr'?altFr:altEn)}" width="640" height="420" loading="lazy"><span>${esc(m?m[lang]:key)}</span></a>`;
    }).join('')+`<a href="transport.html"><img src="assets/transport/guide.jpg?v=20261214h23" alt="${esc(lang==='fr'?'Gare routière d\'Agadir':'Agadir bus station')}" width="640" height="420" loading="lazy"><span>${esc(lang==='fr'?'Transport touristique':'Transport touristic')}</span></a>`+`<a href="transport.html"><img src="assets/transport/rental.jpg?v=20261214h23" alt="${esc(lang==='fr'?'Location de voitures à Agadir':'Rented cars in Agadir')}" width="640" height="420" loading="lazy"><span>${esc(lang==='fr'?'Location de voitures':'Location / rented cars')}</span></a>`;
  }
  const feat=$('featured-destinations');
  if(feat){
    const picks=['souk','marina','taghazout','oufella'].map(id=>place(id)).filter(Boolean);
    const destAlt={souk:['Souk El Had entrance in Agadir','Entrée du Souk El Had à Agadir'],marina:['Agadir Marina entrance','Entrée de la Marina d\'Agadir'],taghazout:['Fishing boats on the beach at Taghazout','Barques de pêche sur la plage de Taghazout'],oufella:['Walls of Agadir Oufella Kasbah','Murailles de la Kasbah Agadir Oufella']};
    feat.innerHTML=picks.map(p=>`<a class="destination-card" href="destination.html?place=${encodeURIComponent(p.id)}"><img src="assets/destinations/${p.id}.jpg?v=20261214h23" alt="${esc(destAlt[p.id][lang==='fr'?1:0])}" width="640" height="420" loading="lazy"><div class="destination-card-body"><small>${esc(T[lang]['kind'+p.kind]||p.kind)}</small><h3>${esc(p[lang])} ↗</h3><p>${esc(T[lang].destDetailStop)}: ${esc(p.stop)}</p></div></a>`).join('');
  }
  const form=$('home-search'), from=$('home-from'), to=$('home-to');
  if(from&&!from.value){const start=place('talborjt');if(start)from.value=start[lang]}
  const find=v=>{const q=String(v||'').trim().toLowerCase();if(!q)return null;const exact=D.places.find(p=>p.id===q||String(p.en).toLowerCase()===q||String(p.fr).toLowerCase()===q);if(exact)return exact;const part=D.places.filter(p=>String(p.en).toLowerCase().includes(q)||String(p.fr).toLowerCase().includes(q));return part.length===1?part[0]:null};
  if(form&&from&&to){
    form.onsubmit=ev=>{
      ev.preventDefault();
      const a=find(from.value), b=find(to.value);
      if(!a||!b||a===b){const el=$('toast');if(el){el.textContent=T[lang].homeNoMatch;el.classList.add('visible');setTimeout(()=>el.classList.remove('visible'),3200)}return}
      location.href=`destinations.html?from=${encodeURIComponent(a.id)}&to=${encodeURIComponent(b.id)}`;
    };
  }
  if($('map')){const ma=place('talborjt'), mb=place('souk'); if(ma&&mb) drawMap(ma,mb)}
  const sw=$('home-swap');
  if(sw&&from&&to) sw.onclick=()=>{const v=from.value;from.value=to.value;to.value=v};
}


// Roadmap v2: 3D five roads, nearest hub, contact/report (homepage only).
function roadRows(a,b){
  const route=D.routes[[a.id,b.id].sort().join('|')];const byMode={};
  if(route)for(const o of route.options)byMode[o.mode]=o;
  const mk=(id)=>{const m=mode(id),o=byMode[id];
    if(o)return{id,icon:m.icon,name:m[lang],fare:o.fare,label:(o.fareLabel&&o.fareLabel[lang])||'',note:o.note?o.note[lang]:''};
    if(id==='alsa'||id==='amalway')return{id,icon:m.icon,name:m[lang],fare:null,label:'',note:T[lang].roadNoLine};
    if(m.fare===null)return{id,icon:m.icon,name:m[lang],fare:null,label:m.fareLabel[lang],note:'',priceText:m.showLabel?T[lang].metered:T[lang].unknown};
    return{id,icon:m.icon,name:m[lang],fare:m.fare,label:'',note:''}};
  let rows=[mk('alsa'),mk('amalway'),mk('petit')];if(a.id!=='talborjt'&&b.id!=='talborjt')rows.push(mk('grand'));
  if(route&&route.walkKm){const m=mode('walk');rows.push({id:'walk',icon:m.icon,name:m[lang],fare:0,label:'',note:`${route.walkKm} km ${T[lang].walkest.replace('{m}',Math.round(route.walkKm/4.5*60))}`})}
  else rows.push(mk('app'));
  return sortRows(rows,a,b)}
function renderRoads(){
  const scene=$('roads-scene'),from=$('road-from'),to=$('road-to');if(!scene||!from||!to)return;
  for(const sel of[from,to]){const v=sel.value;sel.innerHTML=D.places.map(p=>`<option value="${esc(p.id)}">${esc(p[lang])}</option>`).join('');if(v)sel.value=v}
  if(!from.value)from.value='talborjt';if(!to.value)to.value=from.value==='souk'?'talborjt':'souk';
  if(to.value===from.value)to.value=from.value==='talborjt'?'souk':'talborjt';
  const a=place(from.value),b=place(to.value);if(!a||!b)return;
  const rows=roadRows(a,b);renderSortChips(renderRoads);
  // A small stage, not the real map: the origin, the hub it snaps to, and the five roads out of
  // it. Everything on it comes from the same rows a search uses.
  const hub=hubsWithCoords().map(h=>({...h,km:kmBetween(a,h)})).sort((x,y)=>x.km-y.km)[0];
  const snap=hub?(hub.km<0.05?T[lang].rsSnapHere.replace('{place}',a[lang])
      :T[lang].rsSnap.replace('{hub}',hub.label).replace('{km}',hub.km.toFixed(1))):'';
  const price=r=>r.fare===null?(r.priceText||T[lang].unknown):(r.fare===0?T[lang].free:fmtMoney(r.fare));
  scene.innerHTML=`<div class="road-stage" id="road-stage">
<div class="rs-origin"><span class="rs-dot" id="rs-hub-dot" aria-hidden="true"></span><span class="rs-ring" aria-hidden="true"></span><b>${esc(a[lang])}</b><small>${esc(snap)}</small></div>
<ul class="rs-roads">${rows.map((r,i)=>`<li class="rs-road" style="--i:${i}"><span class="rs-link" aria-hidden="true"></span><a class="rs-card" href="destinations.html?from=${encodeURIComponent(a.id)}&to=${encodeURIComponent(b.id)}"><span class="rs-icon" aria-hidden="true">${r.icon}</span><span class="rs-body"><span class="rs-name">${esc(r.name)}</span><strong class="rs-price">${esc(price(r))}</strong></span></a></li>`).join('')}</ul>
<p class="rs-dest">${esc(T[lang].rsTo)} <b>${esc(b[lang])}</b></p></div>`;
  const stage=$('road-stage');
  if(stage){
    const play=()=>stage.classList.add('rs-play');
    if(reduced()) play();
    else if('IntersectionObserver' in window){
      const io=new IntersectionObserver(es=>{for(const e of es) if(e.isIntersecting){play();io.disconnect()}},{threshold:.25});
      io.observe(stage);
    } else play();
  }
  if(!scene.dataset.wired){scene.dataset.wired='1';from.onchange=renderRoads;to.onchange=renderRoads;
    const sw=$('road-swap');if(sw)sw.onclick=()=>{const v=from.value;from.value=to.value;to.value=v;renderRoads()}}}
function showNearestHubs(origin){
  const el=$('hub-near-results');if(!el)return;
  const hubs=hubsWithCoords().map(h=>({...h,km:kmBetween(origin,h)})).sort((x,y)=>x.km-y.km).slice(0,3);
  el.innerHTML='<ol class="hub-near-list">'+hubs.map(h=>`<li><a href="hubs.html#hub-${esc(h.id)}"><b>${esc(h.label)}</b><span>${h.km.toFixed(1)} ${esc(T[lang].hubNearKm)}</span></a></li>`).join('')+'</ol>'}
function renderNearestHub(){
  const sel=$('hub-from');if(!sel)return;const v=sel.value;
  sel.innerHTML=D.places.map(p=>`<option value="${esc(p.id)}">${esc(p[lang])}</option>`).join('');sel.value=v||'talborjt';
  showNearestHubs(place(sel.value));
  if(sel.dataset.wired)return;sel.dataset.wired='1';
  sel.onchange=()=>showNearestHubs(place(sel.value));
  const btn=$('hub-geo');if(btn)btn.onclick=()=>{
    const el=$('hub-near-results');
    if(!navigator.geolocation){el.innerHTML=`<p class="src">${esc(T[lang].hubNearNone)}</p>`;return}
    el.innerHTML=`<p class="src">${esc(T[lang].hubNearAsk)}</p>`;
    navigator.geolocation.getCurrentPosition(
      pos=>showNearestHubs({lat:pos.coords.latitude,lon:pos.coords.longitude}),
      ()=>{el.innerHTML=`<p class="src">${esc(T[lang].hubNearNone)}</p>`},
      {timeout:10000,maximumAge:60000})}}

// Sign-in popup: every Send button checks the session first. Signed in ->
// the form sends as before. Not signed in -> this popup opens, and after
// signing in here the same form sends by itself.
const SIGN_UI={
  en:{title:'Sign in',create:'Create an account',email:'Email',password:'Password (8+ characters)',name:'Display name (optional)',signin:'Sign in',signup:'Create account',toSignup:'Create an account',toSignin:'I already have an account',close:'Close',confirm:'Confirm your email, then sign in.',fail:'Email or password is wrong.',taken:'That email already has an account. Sign in instead.',weak:'Password needs at least 8 characters.',bademail:'Enter a valid email address.',generic:'Something went wrong. Try again.'},
  fr:{title:'Se connecter',create:'Créer un compte',email:'Email',password:'Mot de passe (8 caractères min.)',name:'Nom affiché (optionnel)',signin:'Se connecter',signup:'Créer le compte',toSignup:'Créer un compte',toSignin:"J'ai déjà un compte",close:'Fermer',confirm:'Confirmez votre email, puis connectez-vous.',fail:'Email ou mot de passe incorrect.',taken:'Cet email a déjà un compte. Connectez-vous.',weak:'Le mot de passe doit faire au moins 8 caractères.',bademail:'Entrez un email valide.',generic:'Quelque chose a échoué. Réessayez.'}};
let _signPending=null,_signMode='signin';
function signModal(){
  let m=$('signin-modal');
  if(m)return m;
  m=document.createElement('div');m.id='signin-modal';m.className='signin-modal';m.hidden=true;
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','signin-title');
  document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m)closeSignIn()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)closeSignIn()});
  return m;
}
function closeSignIn(){const m=$('signin-modal');if(m)m.hidden=true;_signPending=null}
function openSignIn(form){
  _signPending=form||null;_signMode='signin';
  const m=signModal(),u=SIGN_UI[lang];
  const draw=()=>{
    const up=_signMode==='signup';
    m.innerHTML=`<div class="signin-panel">
      <button type="button" class="signin-close" aria-label="${esc(u.close)}">×</button>
      <h2 id="signin-title">${esc(up?u.create:u.title)}</h2>
      <form id="signin-form" novalidate>
        ${up?`<label class="acc-label" for="si-name">${esc(u.name)}</label><input class="acc-field" id="si-name" maxlength="60" autocomplete="nickname">`:''}
        <label class="acc-label" for="si-email">${esc(u.email)}</label>
        <input class="acc-field" id="si-email" type="email" autocomplete="email" required>
        <label class="acc-label" for="si-pass">${esc(u.password)}</label>
        <input class="acc-field" id="si-pass" type="password" autocomplete="${up?'new-password':'current-password'}" required minlength="8">
        <p class="acc-msg acc-msg-err" id="si-err" role="alert" hidden></p>
        <p class="acc-msg acc-msg-ok" id="si-ok" role="status" hidden></p>
        <button type="submit" class="authbtn">${esc(up?u.signup:u.signin)}</button>
        <button type="button" class="acc-link signin-switch">${esc(up?u.toSignin:u.toSignup)}</button>
      </form></div>`;
    m.querySelector('.signin-close').onclick=closeSignIn;
    m.querySelector('.signin-switch').onclick=()=>{_signMode=up?'signin':'signup';draw();const f=$('si-email');if(f)f.focus()};
    $('signin-form').onsubmit=async ev=>{
      ev.preventDefault();
      const err=$('si-err'),ok=$('si-ok');err.hidden=true;ok.hidden=true;
      const body={email:$('si-email').value,password:$('si-pass').value,remember:true};
      if(up)body.displayName=$('si-name').value;
      try{
        const r=await fetch(up?'/api/auth/signup':'/api/auth/signin',{method:'POST',headers:{'Content-Type':'application/json','X-Movocco-Auth':'1'},body:JSON.stringify(body)});
        const d=await r.json().catch(()=>({}));
        if(!r.ok)throw new Error(d.error||'generic');
        if(d.needsConfirmation){ok.textContent=u.confirm;ok.hidden=false;_signMode='signin';setTimeout(draw,1600);return}
        const pending=_signPending;
        document.dispatchEvent(new CustomEvent('movocco-signedin',{detail:d.user||null}));
        closeSignIn();
        if(pending&&document.contains(pending))pending.requestSubmit();
      }catch(e){
        err.textContent={invalid_credentials:u.fail,email_taken:u.taken,weak_password:u.weak,invalid_email:u.bademail,email_not_confirmed:u.confirm}[e.message]||u.generic;
        err.hidden=false;
      }
    };
    const f=$('si-email');if(f)f.focus();
  };
  draw();m.hidden=false;
}
async function requireSignIn(form){
  try{
    const r=await fetch('/api/auth/me');
    const d=await r.json().catch(()=>({}));
    if(r.ok&&d.user)return true;
  }catch(e){/* not signed in / offline: popup below */}
  openSignIn(form);
  return false;
}
function renderContact(){
  const form=$('contact-form');if(!form||form.dataset.wired)return;form.dataset.wired='1';
  form.onsubmit=async ev=>{ev.preventDefault();const err=$('contact-err'),msg=$('contact-msg').value.trim(),email=$('contact-email').value.trim();
    const show=(t,ok)=>{err.textContent=t;err.hidden=false;err.className='formerr'+(ok?' acc-msg-ok':'')};
    if(msg.length<10)return show(T[lang].contactShort);
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return show(T[lang].contactBadEmail);
    if(!(await requireSignIn(form)))return;
    try{const r=await fetch('/api/contributions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:$('contact-kind').value,message:(email?`[contact: ${email}] `:'')+msg})});
      if(r.status===401||r.status===403){openSignIn(form);return}
      if(!r.ok)throw new Error('send '+r.status);
      $('contact-msg').value='';show(T[lang].contactSent,true)}
    catch(e){show(T[lang].contactFail)}}}


// Hubs page: one card per interchange. Services and fares come from D.modes, place
// names and stops from D.places, so a number here can never drift from the rest.
// Hubs map: every hub we hold coordinates for, on the live Leaflet map, and
// on the bundled still map if tiles cannot load. A station outside the city window keeps a
// marker on the frame, pointing the way it really lies, so no hub goes missing.
function hbAll(){const list=D.hubs.slice();if(!list.some(h=>h.id==='airport'))list.push({id:'airport',place:'airport',kind:'airport',services:['airport','petit','grand'],note:{en:'Agadir Al Massira Airport. The airport bus, petit taxis and grand taxis all serve it — pick the one that fits your trip.',fr:"Aéroport Agadir Al Massira. Le bus de l'aéroport, les petits taxis et les grands taxis le desservent — choisissez celui qui va bien pour votre trajet."},coords:{lat:30.3310,lon:-9.4104},dests:{en:'Agadir city centre by airport bus L-AE, or by taxi.',fr:"Centre d'Agadir en bus aéroport L-AE, ou en taxi."},srcs:[{s:'owner',date:{en:'14 Dec 2026',fr:'14 déc. 2026'}}]});return list}
function hbCats(h){const c=[];if(h.services.some(s=>['alsa','amalway'].includes(s)))c.push('bus');if(h.services.includes('petit'))c.push('petit');if(h.services.includes('grand'))c.push('grand');if(h.id==='gare')c.push('intercity');if(h.id==='airport')c.push('airport');return c}
const HB_ICON={bus:'🚌',petit:'🚕',grand:'🚐',intercity:'🧳',railway:'🚆',airport:'✈️'};
function hubsWithCoords(){return hbAll().filter(h=>typeof hbCat==='undefined'||hbCat==='all'||hbCats(h).includes(hbCat)).map(h=>{
  const c=h.coords||(h.lat!==undefined?{lat:h.lat,lon:h.lon}:null);if(!c)return null;
  const p=h.place?place(h.place):null;
  return {id:h.id,lat:c.lat,lon:c.lon,label:p?p[lang]:(h[lang]||h.en),icon:HB_ICON[hbCats(h)[0]]||'📍',cat:hbCats(h)[0]||'bus'};}).filter(Boolean)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hub]');
  if(b&&b.tagName!=='ARTICLE'){e.preventDefault();goHub(b.dataset.hub)}});
let _hubsMap=null,_hubMarkers=[];
function hubPinEl(p){
  const b=document.createElement('button');b.type='button';b.className='hubpin t-'+(p.cat||'bus');b.dataset.hub=p.id;b.setAttribute('aria-label',p.label);
  const i=document.createElement('i');i.setAttribute('aria-hidden','true');
  b.append(i,pinTip((p.icon?p.icon+' ':'')+p.label,p.lat,p.lon));return b}
function initHubsMap(){
  const el=$('hubs-map');if(!el)return;
  const pts=hubsWithCoords();if(!pts.length)return;mapLegend('hubs-map',pts.map(p=>p.cat));
  if(_hubsMap&&leafletOK()){
    _hubMarkers.forEach(m=>m.remove());_hubMarkers=[];
    for(const p of pts)_hubMarkers.push(pinMarker(_hubsMap,hubPinEl(p),p.lat,p.lon));
    return}
  $('hubs-map-cred')?.remove();
  el.innerHTML='';el.classList.remove('nogl');
  const centre=place('talborjt')||pts[0];
  const near=pts.filter(p=>kmBetween(centre,p)<=9);
  const aspect=innerWidth<750?1.55:3.3;
  const win=stillWindow(near.length?near:pts,aspect,400);
  if(leafletOK()){
    try{
      _hubsMap=leafletMap(el,{center:[centre.lat,centre.lon],zoom:12});
      osmTiles(_hubsMap,()=>{try{_hubsMap.remove()}catch(e){}_hubsMap=null;_hubMarkers=[];
        el.classList.add('nogl');
        el.innerHTML=stillMapHtml(pts,el,{win:win,aria:T[lang].hubsMapH2})+`<p class="mapoff">${esc(T[lang].maperr)}</p>`});
      mapCredit(el,'hubs-map-cred');
      _hubMarkers=pts.map(p=>pinMarker(_hubsMap,hubPinEl(p),p.lat,p.lon));
      _hubsMap.invalidateSize();
      _hubsMap.fitBounds(llBounds(pts),{padding:[36,36],maxZoom:13,animate:false});
    }catch(e){_hubsMap=null}
  }
  if(!_hubsMap){
    el.classList.add('nogl');
    el.innerHTML=stillMapHtml(pts,el,{win:win,aria:T[lang].hubsMapH2})+`<p class="mapoff">${esc(T[lang].hubsMapOff)}</p>`;
  }
}
// Plan your trip page. The production CSP sets form-action 'none', so a plain form submit is
// blocked by the browser and the page looks dead: the submit is handled here instead, with a
// message when the pair is unusable. Location is only ever asked for on a click.
const GEO_MAX_KM=25;
// In-place options under the search bar on the plan page. It renders the same cards the
// results page renders, from the same rows, and only the reveal differs: a fade and a small
// slide the first time, a cross-fade when a new pair replaces a list, and nothing at all when
// the same pair is searched again.
let _planKey='';
// Only the newest search may paint: a slow answer for an older pair is dropped when a
// newer one has already been asked for.
let _planSeq=0;
const reduced=()=>!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
async function renderPlanInline(a,b,silent){
  const wrap=$('plan-results-wrap'), el=$('plan-results'), st=$('plan-status'), bar=$('plan-search');
  if(!wrap||!el) return;
  const key=a.id+'|'+b.id, first=wrap.hidden, same=!first&&key===_planKey;
  if(!same) _planKey=key;
  // A new pair marks the region busy while the options load, so the search answers at once
  // even before the rows land.
  if(!same){el.setAttribute('aria-busy','true');if(!el.querySelector('.way-card')){wrap.hidden=false;el.innerHTML=movSkeleton('row',3)}}
  const seq=++_planSeq;
  const{rows,note}=await planData(a,b);
  if(seq!==_planSeq) return;
  el.removeAttribute('aria-busy');
  const barBox=bar?bar.getBoundingClientRect():null;
  const barTop=barBox?barBox.top+window.scrollY:0;
  const barOut=barBox?(barBox.bottom>window.innerHeight-24||barBox.top<0):false;
  wrap.hidden=false;
  el.classList.remove('plan-in','plan-fade','plan-still');
  void el.offsetWidth;
  el.classList.add(first?'plan-in':same?'plan-still':'plan-fade');
  renderWays(a,b,rows,note,el);
  if(!silent)try{history.replaceState({from:a.id,to:b.id},'',`?from=${encodeURIComponent(a.id)}&to=${encodeURIComponent(b.id)}${$('plan-date')?.value?'&date='+$('plan-date').value:''}`)}catch(e){}
  // The bar must not move under the pointer: the region sits below it, so adding the list cannot
  // push it, and the page only scrolls when the bar itself was out of view.
  if(barOut&&!reduced()) window.scrollTo({top:Math.max(0,barTop-72),behavior:'smooth'});
  const announce=()=>{if(st)st.textContent=T[lang].resCount.replace('{n}',rows.length).replace('{a}',a[lang]).replace('{b}',b[lang])};
  if(same){if(st)st.textContent=''}
  else if(reduced()) announce();
  else setTimeout(announce,first?300:170);
}
function planEntries(){const places=D.places.map(p=>({id:p.id,label:p[lang],sub:(T[lang]['kind'+p.kind]||p.kind)+' · '+p.stop,search:(p.en+' '+p.fr+' '+p.kind+' '+p.stop).toLowerCase()}));
 const hubs=D.hubs.filter(h=>h.coords||h.place).map(h=>{const p=h.place?place(h.place):D.places.reduce((best,x)=>kmBetween(h.coords,x)<kmBetween(h.coords,best)?x:best,D.places[0]);
  const label=h[lang]||h.en||p[lang];return{id:p.id,label:label,sub:T[lang].plan2Station+' · '+p[lang],search:(label+' '+(h.en||'')+' '+(h.fr||'')+' station').toLowerCase()}});
 return[...places,...hubs]}
function syncPlanText(){for(const w of['from','to']){const inp=$(w+'-text'),p=place($(w)?.value);if(inp&&document.activeElement!==inp)inp.value=p?p[lang]:''}}
function wireAutocomplete(which){
 const inp=$(which+'-text'),list=$(which+'-list'),hidden=$(which);if(!inp||!list||inp.dataset.wired)return;inp.dataset.wired='1';
 const close=()=>{list.hidden=true;inp.setAttribute('aria-expanded','false')};
 const show=()=>{const q=inp.value.trim().toLowerCase();const items=planEntries().filter(e=>!q||e.search.includes(q)).slice(0,8);
  list.innerHTML=items.length?items.map((e,i)=>`<button type="button" role="option" data-id="${esc(e.id)}" data-label="${esc(e.label)}"><b>${esc(e.label)}</b><span>${esc(e.sub)}</span></button>`).join(''):`<p>${esc(T[lang].nomatch)}</p>`;
  list.hidden=false;inp.setAttribute('aria-expanded','true');
  list.querySelectorAll('[data-id]').forEach(b=>b.onmousedown=ev=>{ev.preventDefault();hidden.value=b.dataset.id;inp.value=b.dataset.label;close();planSearch()})};
 inp.addEventListener('focus',show);inp.addEventListener('input',show);
 inp.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('[data-id]')?.focus()}});
 inp.addEventListener('blur',()=>setTimeout(()=>{close();syncPlanText()},150));
}
function renderPlanForm(){
  const form=$('plan-form'); if(!form) return;
  const tick=()=>{const t=$('plan-time');if(t)t.textContent=new Intl.DateTimeFormat(lang==='fr'?'fr-FR':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Casablanca'}).format(new Date())};tick();if(window._planClock)clearInterval(window._planClock);window._planClock=setInterval(tick,30000);
  const a=$('from'), b=$('to'), msg=$('plan-msg');
  wireAutocomplete('from');wireAutocomplete('to');syncPlanText();
  document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>openMapPicker(btn.dataset.pick));
  const say=(k,extra)=>{if(!msg)return;msg.textContent=(T[lang][k]||'')+(extra||'');msg.hidden=false};
  form.onsubmit=ev=>{
    ev.preventDefault();
    const pa=place(a&&a.value), pb=place(b&&b.value);
    if(!pa||!pb){say('planPickBoth');return}
    if(pa===pb){say('planSame');return}
    if(msg) msg.hidden=true;_planFilter='all';_planGuide=null;
    renderPlanInline(pa,pb);
    const cmp=$('plan-compare'); if(cmp)cmp.scrollIntoView({behavior:reduced()?'auto':'smooth'});
  };
  setTimeout(()=>{
    const q=new URLSearchParams(location.search), f=place(q.get('from')), g=place(q.get('to')), d=q.get('date');
    if(d&&$('plan-date'))$('plan-date').value=d;
    if(f&&g&&f!==g){a.value=f.id;b.value=g.id;syncPlanText();renderPlanInline(f,g);return}
    const pa=place(a.value), pb=place(b.value);
    if(pa&&pb&&pa!==pb) renderPlanInline(pa,pb,true);
  },0);
  const geo=$('plan-geo');
  if(geo) geo.onclick=()=>{
    if(!navigator.geolocation){say('geoUnavailable');return}
    geo.disabled=true;
    navigator.geolocation.getCurrentPosition(pos=>{
      geo.disabled=false;
      const here={lat:pos.coords.latitude,lon:pos.coords.longitude};
      let best=null,bd=Infinity;
      for(const p of D.places){const d=kmBetween(here,p);if(d<bd){bd=d;best=p}}
      if(!best||bd>GEO_MAX_KM){say('geoFar');return}
      a.value=best.id;syncPlanText();
      say('geoPicked',` ${best[lang]} · ${bd<10?bd.toFixed(1):Math.round(bd)} km`);
    },err=>{
      geo.disabled=false;
      say(err&&err.code===1?'geoDenied':err&&err.code===3?'geoTimeout':'geoUnavailable');
    },{timeout:8000,maximumAge:0,enableHighAccuracy:false});
  };
}
// Map picker. Real Leaflet map: tap anywhere and it snaps to the nearest stop
// we hold, shows the walk leg, and confirms that stop into From or To.
let _pickMap=null,_pickPins=[],_pickLine=null,_pickTap=null,_pickStop=null;
function openMapPicker(which){
  const box=$('pickmap'), canvas=$('pickmap-canvas'), out=$('pickmap-out'), ok=$('pickmap-ok');
  if(!box||!canvas) return;
  const title=$('pickmap-title'); if(title) title.textContent=T[lang].pickTitle;
  const hint=$('pickmap-hint'); if(hint) hint.textContent=T[lang].pickHint;
  const cancel=$('pickmap-cancel'); if(cancel) cancel.textContent=T[lang].pickCancel;
  ok.disabled=true; ok.textContent=T[lang].pickConfirm;
  out.textContent='';document.getElementById('pickmap-glink')?.remove();
  let chosen=null;
  box.hidden=false;
  const close=()=>{box.hidden=true;document.removeEventListener('keydown',onKey)};
  const onKey=e=>{if(e.key==='Escape')close()};
  document.addEventListener('keydown',onKey);
  if(cancel) cancel.onclick=close;
  const choose=(best,here)=>{
    if(!best) return;
    chosen=best;
    const bd=kmBetween(here,best);
    if(_pickLine)_pickLine.remove();
    if(_pickTap)_pickTap.remove();
    if(_pickStop)_pickStop.remove();
    if(_pickMap){
      _pickLine=L.polyline([[here.lat,here.lon],[best.lat,best.lon]],
        {color:'#F36D3C',weight:3,dashArray:'6 5'}).addTo(_pickMap);
      _pickTap=L.circleMarker([here.lat,here.lon],
        {radius:6,color:'#fff',weight:2,fillColor:'#0b6ea8',fillOpacity:1}).addTo(_pickMap);
      _pickStop=L.circleMarker([best.lat,best.lon],
        {radius:8,color:'#fff',weight:2,fillColor:'#F36D3C',fillOpacity:1}).addTo(_pickMap);
    }
    const mins=Math.max(1,Math.round(bd/4.5*60));
    const dist=bd<1?Math.round(bd*1000)+' m':bd.toFixed(1)+' km';
    const far=bd>3?T[lang].pickFar.replace('{km}',bd<10?bd.toFixed(1):Math.round(bd))+' ':'';
    out.textContent=far+T[lang].pickNearest+': '+best[lang]+' · '+dist+' '+T[lang].pickWalk+' · '+T[lang].pickAbout.replace('{m}',mins);
    ok.disabled=false;
  };
  if(leafletOK()){
    if(!_pickMap){
      canvas.innerHTML='';
      _pickMap=leafletMap(canvas,{center:[30.42,-9.60],zoom:12,scrollWheelZoom:true});
      osmTiles(_pickMap,null);
      mapCredit(canvas,'pick-map-cred');
      _pickMap.on('click',ev=>{
        const here={lat:ev.latlng.lat,lon:ev.latlng.lng};
        let best=null,bd=Infinity;
        for(const p of D.places){const d=kmBetween(here,p);if(d<bd){bd=d;best=p}}
        choose(best,here);
      });
    }
    _pickPins.forEach(m=>m.remove());_pickPins=[];
    if(_pickLine){_pickLine.remove();_pickLine=null}
    if(_pickTap){_pickTap.remove();_pickTap=null}
    if(_pickStop){_pickStop.remove();_pickStop=null}
    const short=p=>p[lang].replace(/\s*\([^)]*\)\s*$/,'');
    for(const p of D.places){
      const b=document.createElement('button');b.type='button';b.className='hubpin pickpin t-'+placeTransport(p);b.setAttribute('aria-label',short(p));
      const i=document.createElement('i');i.setAttribute('aria-hidden','true');
      b.append(i,pinTip(short(p),p.lat,p.lon));
      b.addEventListener('click',ev=>{ev.stopPropagation();choose(p,{lat:p.lat,lon:p.lon})});
      _pickPins.push(pinMarker(_pickMap,b,p.lat,p.lon));
    }
    mapLegend('pickmap-canvas',D.places.map(placeTransport));
    requestAnimationFrame(()=>{
      _pickMap.invalidateSize();
      _pickMap.fitBounds(llBounds(D.places),{padding:[42,42],maxZoom:13,animate:false});
    });
  }else{
    canvas.innerHTML='<p class="hb-note">'+D.places.map(p=>esc(p[lang])).join(' · ')+'</p>';
  }
  ok.onclick=()=>{
    if(!chosen) return;
    const sel=$(which==='from'?'from':'to');
    if(sel) sel.value=chosen.id; if(typeof syncPlanText==='function')syncPlanText();
    const note=$(which==='from'?'from-note':'to-note');
    if(note){note.textContent=chosen[lang]+' · '+T[lang].pickChosen;note.hidden=false}
    const msg=$('plan-msg'); if(msg) msg.hidden=true;
    close();
  };
}

const HB_UI={
en:{kicker:'Discover · Locate · Navigate',h1:'Find your way to the right place.',intro:'Discover bus stations, taxi stands, transport terminals and important travel points across Morocco. Know where to go before starting your journey.',searchPh:'Search a station, city or destination…',allCities:'All cities',allProviders:'All transport',sortName:'Name',sortDist:'Distance',sortCat:'Type',searchL:'Search',cityL:'City',provL:'Transport',sortL:'Sort by',filterL:'Filter',reset:'Reset',count:'hubs',repKindL:'What is wrong?',repMsgL:'Your message',featTag:'Important hub',mapK:'01 / Map',mapH:'Where the hubs are',mapNote:'Tap a pin to open its card.',nearK:'02 / Nearby',nearH:'Hubs near you',geo:'⌖ Use my location',nearAsk:'Waiting for location…',nearNone:'Location unavailable. Search or pick a city instead.',nearHint:'Use your location to see the closest hubs first, with distance.',featK:'03 / Important hubs',featH:'Start with these',browseK:'04 / All hubs',browseH:'Agadir and Souss-Massa',repK:'05 / Help us keep it right',repH:'Wrong address? Missing station?',repB:'Tell us what changed. A person checks every message before anything is published.',repWrong:'Wrong information',repMissing:'Suggest a missing hub',repClosed:'Closed or moved station',repPh:'Which station? What did you see?',repSend:'Send for review',planBtn:'Plan my trip →',guideBtn:'Transport guide →',destBtn:'Destinations →',all:'All',bus:'City bus',petit:'Petit taxi',grand:'Grand taxi',intercity:'Intercity bus',railway:'Railway',airport:'Airport',empty:'No hub matches. Try another word or type.',emptyRail:'No railway station is listed for Agadir and Souss-Massa here yet. For other cities, check ONCF before you travel.',details:'Hub details',basic:'Place',services:'Transport here',dests:'Destinations',boarding:'Where to wait',facilities:'Facilities',facUnknown:'Check on site.',facNone:'Reported without basic facilities.',checked:'Checked',coords:'Place on map',noCoords:'No checked map place yet — ask locally before you go.',plan:'Plan a trip from here →',guide:'Transport guide →',dirs:'Directions →',onMap:'See on map',away:'km away',status:'Good to know',short:'Please write at least 10 characters.',sent:'Sent for review. Thank you!',fail:'Could not send. Try again.',boardBus:'Wait at the signed stop or station entrance, check the line number before you board, and pay the driver or at the station.',boardPetit:'Wait at the rank, or hail an orange petit taxi in the street. Check the meter starts.',boardGrand:'Find the car for your destination, ask shared or private, and fix the seat price before you board. Shared cars leave when full.',boardInter:'Buy your ticket at the station, arrive early, and keep your luggage tag.',boardAirport:'Follow the signs for the airport bus and taxis outside arrivals. Fix a taxi price before you ride, or take the L-AE bus.',boardRail:'Check your train and platform on the station board before you board.'},
fr:{kicker:'Découvrir · Trouver · Aller',h1:'Trouvez le bon endroit.',intro:'Découvrez les gares routières, stations de taxis et grands points de transport au Maroc. Sachez où aller avant de commencer votre trajet.',searchPh:'Chercher une station, une ville ou une destination…',allCities:'Toutes les villes',allProviders:'Tous les transports',sortName:'Nom',sortDist:'Distance',sortCat:'Type',searchL:'Chercher',cityL:'Ville',provL:'Transport',sortL:'Trier par',filterL:'Filtre',reset:'Tout effacer',count:'stations',repKindL:'Quel est le problème ?',repMsgL:'Votre message',featTag:'Station importante',mapK:'01 / Carte',mapH:'Où sont les stations',mapNote:"Touchez un point pour ouvrir sa carte. Pas de point = nous n'avons pas encore d'endroit vérifié sur la carte.",nearK:'02 / Près de vous',nearH:'Stations près de vous',geo:'⌖ Utiliser ma position',nearAsk:"En attente de la position…",nearNone:'Position indisponible. Cherchez ou choisissez une ville.',nearHint:'Utilisez votre position pour voir les stations les plus proches, avec la distance.',featK:'03 / Stations importantes',featH:'Commencez par celles-ci',browseK:'04 / Toutes les stations',browseH:'Agadir et Souss-Massa',repK:'05 / Aidez-nous',repH:'Adresse fausse ? Station manquante ?',repB:'Dites-nous ce qui a changé. Une personne vérifie chaque message avant de publier.',repWrong:'Information fausse',repMissing:'Proposer une station',repClosed:'Station fermée ou déplacée',repPh:'Quelle station ? Qu’avez-vous vu ?',repSend:'Envoyer',planBtn:'Planifier mon trajet →',guideBtn:'Guide des transports →',destBtn:'Destinations →',all:'Tout',bus:'Bus de ville',petit:'Petit taxi',grand:'Grand taxi',intercity:'Bus entre villes',railway:'Train',airport:'Aéroport',empty:'Aucune station. Essayez un autre mot ou un autre type.',emptyRail:"Aucune gare de train n'est listée ici pour Agadir et Souss-Massa pour l’instant. Pour les autres villes, vérifiez l’ONCF avant de voyager.",details:'Détails de la station',basic:'Lieu',services:'Transports ici',dests:'Destinations',boarding:'Où attendre',facilities:'Services sur place',facUnknown:'Vérifiez sur place.',facNone:'Signalée sans services de base.',checked:'Vérifié le',coords:'Endroit sur la carte',noCoords:"Pas encore d'endroit vérifié sur la carte — demandez sur place avant d'y aller.",plan:'Planifier un trajet d’ici →',guide:'Guide des transports →',dirs:'Itinéraire →',onMap:'Voir sur la carte',away:'km',status:'Bon à savoir',short:'Écrivez au moins 10 lettres.',sent:'Envoyé. Merci !',fail:'Envoi impossible. Réessayez.',boardBus:"Attendez à l'arrêt ou à l'entrée de la station, vérifiez le numéro de ligne avant de monter, et payez le chauffeur ou à la station.",boardPetit:"Attendez à la station, ou arrêtez un petit taxi orange dans la rue. Vérifiez que le compteur démarre.",boardGrand:'Trouvez la voiture pour votre destination, demandez partagé ou privé, et fixez le prix par place avant de monter. Les voitures partagées partent pleines.',boardInter:'Achetez votre ticket à la station, arrivez en avance, et gardez votre étiquette bagage.',boardAirport:"Suivez les panneaux pour le bus de l'aéroport et les taxis à la sortie. Fixez le prix du taxi avant de monter, ou prenez le bus L-AE.",boardRail:'Vérifiez votre train et votre quai sur le tableau de la station avant de monter.'}};
let hbCat='all',hbGeo=null,hbSelected=null;
function goHub(id){hbSelected=id;const card=document.querySelector(`[data-hub-card="${id}"]`);if(!card){hbCat='all';const s=$('hb-search'),c=$('hb-city'),p=$('hb-provider');if(s)s.value='';if(c)c.value='';if(p)p.value='';renderHubs();initHubsMap()}const t=document.querySelector(`[data-hub-card="${id}"]`);document.querySelectorAll('.hb-card.is-current,.hubpin.is-current').forEach(x=>x.classList.remove('is-current'));if(t){t.classList.add('is-current');t.scrollIntoView({behavior:reducedMotion()?'auto':'smooth',block:'center'})}document.querySelectorAll(`.hubpin[data-hub="${id}"]`).forEach(x=>x.classList.add('is-current'))}
function hbCity(h){return {inezgane:'Inezgane','ait-melloul':'Aït Melloul',belfaa:'Belfaa',elhajeb:'El Hajeb · Tikiouine',airport:'Agadir Al Massira'}[h.id]||'Agadir'}
function hbName(h){const p=h.place?place(h.place):null;return p?p[lang]:(h[lang]||h.en)}
function hbClean(t){if(!t)return'';const s=typeof t==='string'?t:(t[lang]||t.en||'');return s.split(/(?<=[.!?])\s+/).filter(x=>!/TrajetMaroc|le360|Frommer|ArrivalGuides|Agadir Expat|blog|operator|opérateur|coordinates|coordonnées|we hold|nous n'avons|nous ne|do not publish|ne le publions|indicative|indicatif|source/i.test(x)).join(' ')}
function hbDist(h){return hbGeo&&h.coords?kmBetween(hbGeo,h.coords):null}
function renderHubs(){
  const el=$('hub-grid'); if(!el) return;
  const u=HB_UI[lang];
  document.querySelectorAll('[data-hb]').forEach(n=>{const k=n.dataset.hb;if(u[k])n.textContent=u[k]});
  const search=$('hb-search'); if(search)search.placeholder=u.searchPh;
  const msg=$('hb-report-msg'); if(msg)msg.placeholder=u.repPh;
  const hubs=hbAll();
  const citySel=$('hb-city'),provSel=$('hb-provider'),sortSel=$('hb-sort');
  if(citySel&&citySel.options.length<2){[...new Set(hubs.map(hbCity))].sort().forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;citySel.appendChild(o)})}
  if(provSel&&provSel.options.length<2){['alsa','amalway','petit','grand','airport'].forEach(id=>{const m=D.modes.find(x=>x.id===id);if(m){const o=document.createElement('option');o.value=id;o.textContent=m[lang];provSel.appendChild(o)}})}
  const cats=['all','bus','petit','grand','intercity','railway','airport'];
  const chips=$('hb-chips');
  if(chips)chips.innerHTML=cats.map(c=>{const n=c==='all'?hubs.length:hubs.filter(h=>hbCats(h).includes(c)).length;return `<button type="button" aria-pressed="${hbCat===c}" class="tg-chip${hbCat===c?' on':''}" data-hb-cat="${c}">${c==='all'?'':HB_ICON[c]+' '}${esc(u[c])} <span>${n}</span></button>`}).join('');
  const feat=$('hb-featured');
  if(feat)feat.innerHTML=['gare','battoir','inezgane','talborjt-rank','airport'].map(id=>hubs.find(h=>h.id===id)).filter(Boolean).map(h=>`<button type="button" class="hb-feat-card${hbSelected===h.id?' is-current':''}" data-hub="${esc(h.id)}"><span class="hb-feat-tag">${esc(u.featTag)}</span><span class="hb-feat-icon" aria-hidden="true">${HB_ICON[hbCats(h)[0]]||'📍'}</span><strong>${esc(hbName(h))}</strong><small>${esc(hbCats(h).map(c=>u[c]).join(' · '))} · ${esc(hbCity(h))}</small><span class="hb-feat-note">${esc(hbClean(h.note))}</span></button>`).join('');
  const cities=$('hb-cities');
  if(cities)cities.innerHTML=[...new Set(hubs.map(hbCity))].sort().map(c=>`<button type="button" class="hb-city-btn${citySel&&citySel.value===c?' on':''}" data-hb-city="${esc(c)}">${esc(c)}</button>`).join('');
  const q=(search?search.value:'').trim().toLowerCase(),city=citySel?citySel.value:'',prov=provSel?provSel.value:'',sort=sortSel?sortSel.value:'name';
  let list=hubs.filter(h=>(hbCat==='all'||hbCats(h).includes(hbCat))&&(!city||hbCity(h)===city)&&(!prov||h.services.includes(prov))&&(!q||(hbName(h)+' '+hbCity(h)+' '+hbCats(h).map(c=>u[c]).join(' ')+' '+h.services.join(' ')+' '+hbClean(h.dests)+' '+hbClean(h.note)).toLowerCase().includes(q)));
  list.sort((a,b)=>sort==='distance'?((hbDist(a)??1e9)-(hbDist(b)??1e9))||hbName(a).localeCompare(hbName(b)):sort==='category'?(hbCats(a)[0]||'').localeCompare(hbCats(b)[0]||'')||hbName(a).localeCompare(hbName(b)):hbName(a).localeCompare(hbName(b)));
  const card=h=>{
    const catsH=hbCats(h),cat=catsH[0]||'bus',d=hbDist(h),p=h.place?place(h.place):null;
    const modes=h.services.map(id=>D.modes.find(x=>x.id===id)).filter(Boolean);
    const checked=h.srcs&&h.srcs[0]?hbClean(h.srcs[0].date):'';
    const board=u[{bus:'boardBus',petit:'boardPetit',grand:'boardGrand',intercity:'boardInter',airport:'boardAirport',railway:'boardRail'}[cat]];
    const fac=h.id==='sidi-youssef'?u.facNone:u.facUnknown;
    const guideMode={bus:'alsa',petit:'petit',grand:'grand',intercity:'intercity',airport:'airport',railway:'intercity'}[cat];
    const rows=[[u.basic,`${hbCity(h)} · Souss-Massa`],[u.services,modes.map(m=>m[lang]).join(' · ')],hbClean(h.dests)?[u.dests,hbClean(h.dests)]:null,[u.boarding,board],[u.facilities,fac],].filter(Boolean);
    const plan=p?`destinations.html?from=${encodeURIComponent(p.id)}&to=${p.id==='talborjt'?'souk':'talborjt'}`:'destinations.html';
    const dirs=h.coords?`https://www.google.com/maps/dir/?api=1&destination=${h.coords.lat},${h.coords.lon}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hbName(h)+', '+hbCity(h)+', Morocco')}`;
    return `<article class="hb-card${hbSelected===h.id?' is-current':''}" id="hub-${esc(h.id)}" data-hub-card="${esc(h.id)}"><div class="hb-card-top"><span class="hb-icon" aria-hidden="true">${HB_ICON[cat]}</span><div><small>${esc(catsH.map(c=>u[c]).join(' · '))} · ${esc(hbCity(h))}</small><h3>${esc(hbName(h))}</h3>${d!==null?`<p class="hb-dist">⌖ ${d<1?Math.round(d*1000)+' m':d.toFixed(1)+' '+u.away}</p>`:''}</div></div>${h.status?`<p class="hub-status">${esc(u.status)}: ${esc(hbClean(h.status)|| (typeof h.status==='string'?h.status:h.status[lang]))}</p>`:''}<p class="hb-card-note">${esc(hbClean(h.note))}</p><ul class="hub-chips">${modes.map(m=>`<li class="hub-chip"><b>${esc(m[lang])}</b></li>`).join('')}</ul><details class="tg-det"><summary>${esc(u.details)}</summary>${rows.map(([k,v])=>`<h4>${esc(k)}</h4><p>${esc(v)}</p>`).join('')}</details><div class="tg-actions"><a href="${plan}">${esc(u.plan)}</a><a href="transport.html#mode-${guideMode}">${esc(u.guide)}</a><a href="${dirs}" target="_blank" rel="noopener">${esc(u.dirs)}</a>${h.coords?`<button type="button" class="hb-map-btn" data-hb-map="${esc(h.id)}">${esc(u.onMap)}</button>`:''}</div></article>`};
  el.innerHTML=list.map(card).join('');
  const em=$('hb-empty'); if(em){em.hidden=list.length>0;em.textContent=hbCat==='railway'?u.emptyRail:u.empty}
  const cnt=$('hb-count');if(cnt)cnt.textContent=list.length+' '+u.count;
  const ml=$('hb-map-list');if(ml)ml.innerHTML=list.filter(h=>h.coords).map(h=>`<button type="button" class="hb-map-item${hbSelected===h.id?' is-current':''}" data-hub="${esc(h.id)}"><span class="hb-map-dot t-${hbCats(h)[0]||'bus'}"></span><span><strong>${esc(hbName(h))}</strong><small>${esc(hbCats(h).map(c=>u[c]).join(' · '))} · ${esc(hbCity(h))}</small></span><span class="hb-map-arrow">→</span></button>`).join('');
  const rst=$('hb-reset');if(rst&&!rst.dataset.hbWired){rst.dataset.hbWired='1';rst.onclick=()=>{hbCat='all';hbSelected=null;if(search)search.value='';if(citySel)citySel.value='';if(provSel)provSel.value='';if(sortSel)sortSel.value='name';renderHubs();initHubsMap()}}
  const near=$('hb-near');
  if(near){if(hbGeo){const nn=hubs.filter(h=>h.coords).map(h=>[kmBetween(hbGeo,h.coords),h]).sort((a,b)=>a[0]-b[0]).slice(0,5);
    near.innerHTML=nn.map(([d,h])=>`<button type="button" class="hb-near-btn" data-hub="${esc(h.id)}"><span><strong>${HB_ICON[hbCats(h)[0]]} ${esc(hbName(h))}</strong><small>${esc(hbCats(h).map(c=>u[c]).join(' · '))} · ${esc(hbCity(h))}</small></span><b>${d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km'}</b></button>`).join('')}
    else near.innerHTML=`<p>${esc(u.nearHint)}</p>`}
  if(chips)chips.querySelectorAll('[data-hb-cat]').forEach(b=>b.onclick=()=>{hbCat=b.dataset.hbCat;renderHubs();initHubsMap()});
  if(cities)cities.querySelectorAll('[data-hb-city]').forEach(b=>b.onclick=()=>{if(citySel)citySel.value=citySel.value===b.dataset.hbCity?'':b.dataset.hbCity;renderHubs()});
  el.querySelectorAll('[data-hb-map]').forEach(b=>b.onclick=()=>{const m=$('hubs-map');if(m)m.scrollIntoView({behavior:reducedMotion()?'auto':'smooth',block:'center'});hbSelected=b.dataset.hbMap;document.querySelectorAll('.hb-card.is-current').forEach(x=>x.classList.remove('is-current'));document.querySelectorAll(`.hubpin[data-hub="${b.dataset.hbMap}"]`).forEach(x=>x.classList.add('is-current'))});
  const wire=(n,ev)=>{if(n&&!n.dataset.hbWired){n.dataset.hbWired='1';n.addEventListener(ev,()=>renderHubs())}};
  wire(search,'input');wire(citySel,'change');wire(provSel,'change');wire(sortSel,'change');
  const geo=$('hb-geo');
  if(geo&&!geo.dataset.hbWired){geo.dataset.hbWired='1';geo.onclick=()=>{const n=$('hb-near');if(n)n.innerHTML=`<p>${esc(HB_UI[lang].nearAsk)}</p>`;
    if(!navigator.geolocation){if(n)n.innerHTML=`<p>${esc(HB_UI[lang].nearNone)}</p>`;return}
    navigator.geolocation.getCurrentPosition(pos=>{hbGeo={lat:pos.coords.latitude,lon:pos.coords.longitude};if(sortSel)sortSel.value='distance';renderHubs()},
    ()=>{if(n)n.innerHTML=`<p>${esc(HB_UI[lang].nearNone)}</p>`},{timeout:10000})}}
  const form=$('hb-report');
  if(form&&!form.dataset.hbWired){form.dataset.hbWired='1';form.onsubmit=async ev=>{ev.preventDefault();const err=$('hb-report-err'),text=$('hb-report-msg').value.trim();
    const show=(t,ok)=>{err.innerHTML=t;err.hidden=false;err.className='formerr'+(ok?' acc-msg-ok':'')};
    if(text.length<10)return show(esc(HB_UI[lang].short));
    if(!(await requireSignIn(form)))return;
    try{const r=await fetch('/api/contributions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:$('hb-report-kind').value,message:'Hubs page report: '+text})});
      if(r.status===401||r.status===403){openSignIn(form);return}
      if(!r.ok)throw new Error('send '+r.status);
      $('hb-report-msg').value='';show(esc(HB_UI[lang].sent),true)}
    catch(e){show(esc(HB_UI[lang].fail))}}}
}

function render(){movPrefetchNav();renderChrome();wireSteps();renderSiteChrome();renderHome();renderRoads();renderNearestHub();renderContact();renderPlanForm();renderHubs();initHubsMap();renderDemoDestinations();renderDemoDestination();renderDemoTransport();renderTrips();renderModes();renderPrices();renderPhrases();renderStations();renderDestinations();renderDestination();renderSaved();renderExplore();renderExploreDetail();renderWisdom();watchCurrency();}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

// On the plan page the options render in place, so the pair controls must not call the
// results-page path: it writes into #results, which that page does not have.
function planSearch(){
  const w=$('plan-results-wrap'), a=place($('from').value), b=place($('to').value);
  if(w&&!w.hidden&&a&&b&&a!==b) renderPlanInline(a,b);
}
if($('go'))$('go').onclick=planSearch;if($('from'))$('from').onchange=planSearch;if($('to'))$('to').onchange=planSearch;
if($('swap'))$('swap').onclick=()=>{const v=$('from').value;$('from').value=$('to').value;$('to').value=v;if(typeof syncPlanText==='function')syncPlanText();planSearch()};
if($('search'))$('search').oninput=options;
if($('destsearch'))$('destsearch').oninput=renderDestinations;
if($('destination-search'))$('destination-search').oninput=renderDemoDestinations;
if($('lang'))$('lang').onclick=()=>{lang=lang==='en'?'fr':'en';try{localStorage.setItem('movocco-lang',lang)}catch(e){}render()};
// Explore Destinations: Discover -> Explore -> Experience. Agadir + Souss-Massa only.
// Fares only where held in data.js; elsewhere price unknown, ask first.
const EX_UI={
en:{kicker:'Discover · Explore · Experience',h1:'Discover Morocco, one destination at a time.',intro:'From coastal villages and beautiful beaches to historic towns and natural landscapes, discover the places that make Morocco worth exploring.',searchPh:'Search a place: beach, surf, souk…',searchLabel:'Search',areaLabel:'Area',sortLabel:'Sort',filterLabel:'Filter',featured:'Featured',count:'destinations',allAreas:'Coast and inland',coast:'Coast',inland:'Inland',sortFeat:'Sort: featured',sortName:'Sort: name',featK:'01 / Featured',featH:'Start with these',allK:'02 / Destinations',allH:'Agadir and Souss-Massa',mapK:'03 / Map',mapH:'Where they are',mapNote:'Tap a pin to open the place.',planBtn:'Plan my trip →',guideBtn:'Transport guide →',hubsBtn:'Hubs →',wisBtn:'Local wisdom →',checked:'',all:'All',empty:'No place matches. Try another word.',explore:'Explore →',by:'Reachable by',back:'← All destinations',over:'Overview',high:'Highlights',things:'Things to do',get:'How to get there',prac:'Practical information',near:'Nearby destinations',plan:'Plan a trip there →',guide:'Transport guide →',hubs:'Stations and hubs →',wisdom:'Local wisdom →',notFound:'That place is not here yet.',browse:'Browse destinations →',region:'Souss-Massa, Morocco',cats:{coastal:'Coastal',natural:'Nature',cultural:'Culture & history',city:'City & town',adventure:'Adventure'}},
fr:{kicker:'Découvrir · Explorer · Vivre',h1:'Découvrez le Maroc, un lieu à la fois.',intro:'Villages au bord de la mer, belles plages, vieilles villes et nature : découvrez les lieux qui donnent envie de visiter le Maroc.',searchPh:'Chercher un lieu : plage, surf, souk…',searchLabel:'Chercher',areaLabel:'Zone',sortLabel:'Tri',filterLabel:'Filtrer',featured:'À la une',count:'lieux',allAreas:'Côte et intérieur',coast:'Côte',inland:'Intérieur',sortFeat:'Tri : à la une',sortName:'Tri : nom',featK:'01 / À la une',featH:'Commencez par ceux-ci',allK:'02 / Lieux',allH:'Agadir et le Souss-Massa',mapK:'03 / Carte',mapH:'Où ils sont',mapNote:'Touchez un point pour ouvrir le lieu.',planBtn:'Planifier mon trajet →',guideBtn:'Guide des transports →',hubsBtn:'Stations →',wisBtn:'Conseils locaux →',checked:'',all:'Tout',empty:'Aucun lieu. Essayez un autre mot.',explore:'Découvrir →',by:'On y va en',back:'← Tous les lieux',over:'En bref',high:'À voir',things:'À faire',get:'Comment y aller',prac:'Infos pratiques',near:'Lieux proches',plan:'Planifier un trajet →',guide:'Guide des transports →',hubs:'Stations →',wisdom:'Conseils locaux →',notFound:'Ce lieu n’est pas encore ici.',browse:'Voir les lieux →',region:'Souss-Massa, Maroc',cats:{coastal:'Côte',natural:'Nature',cultural:'Culture et histoire',city:'Ville',adventure:'Aventure'}}};
const EXP=[
{id:'agadir',img:'assets/explore-hero.jpg',lat:30.4205162,lon:-9.5838532,coast:1,feat:1,cats:['coastal','city'],planTo:'corniche',
 en:{n:'Agadir',loc:'Agadir city',by:'Petit taxi · City bus',o:'The main city of Souss-Massa: a long beach, a marina, a big souk and the old kasbah above the bay. Most trips in the region start here.',high:['The beach and corniche','Souk El Had market','Agadir Oufella kasbah','The marina and port'],things:['Walk the corniche','Shop at Souk El Had','Go up to the kasbah for the view','Eat fish near the port'],get:'Inside the city: ALSA bus and Amalway Trambus, 5 DH. Petit taxis run on the meter (day 2 DH start + 2 DH/km).',prac:'Start from Talborjt, the centre. Agree taxi prices first if there is no meter.'},
 fr:{n:'Agadir',loc:'Ville d’Agadir',by:'Petit taxi · Bus de ville',o:'La grande ville du Souss-Massa : une longue plage, une marina, un grand souk et la vieille kasbah au-dessus de la baie. La plupart des trajets de la région partent d’ici.',high:['La plage et la corniche','Le marché Souk El Had','La kasbah Agadir Oufella','La marina et le port'],things:['Marcher sur la corniche','Acheter au Souk El Had','Monter à la kasbah pour la vue','Manger du poisson près du port'],get:'Dans la ville : bus ALSA et Trambus Amalway, 5 DH. Les petits taxis marchent au compteur (jour : 2 DH + 2 DH/km).',prac:'Partez de Talborjt, le centre. Fixez le prix du taxi avant s’il n’y a pas de compteur.'}},
{id:'taghazout',img:'assets/destinations/taghazout.jpg',lat:30.5442664,lon:-9.7079779,coast:1,feat:1,cats:['coastal','adventure'],planTo:'taghazout',
 en:{n:'Taghazout',loc:'Coast, north of Agadir',by:'Grand taxi · Bus',o:'A fishing village turned surf town, north of Agadir. Small streets, boats on the beach and surf spots along the coast.',high:['The village beach and boats','Surf spots on the coast','Cafés above the sea'],things:['Surf or take a lesson','Walk the village streets','Watch the boats come in'],get:'ALSA L32/L33 from Anezi in Agadir, or a shared grand taxi. The 5 DH city fare does not apply — price unknown, ask before boarding.',prac:'Shared grand taxis leave when full. Agree the seat price first.'},
 fr:{n:'Taghazout',loc:'Côte, au nord d’Agadir',by:'Grand taxi · Bus',o:'Un village de pêcheurs devenu ville de surf, au nord d’Agadir. Petites rues, bateaux sur la plage et spots de surf sur la côte.',high:['La plage du village et les bateaux','Les spots de surf','Les cafés au-dessus de la mer'],things:['Surfer ou prendre un cours','Marcher dans les rues du village','Regarder les bateaux rentrer'],get:'Bus ALSA L32/L33 depuis Anezi à Agadir, ou grand taxi partagé. Le prix de la ville (5 DH) ne vaut pas — prix inconnu, demandez avant de monter.',prac:'Les grands taxis partagés partent quand ils sont pleins. Fixez le prix par place avant.'}},
{id:'imsouane',img:'assets/destinations/imsouane.jpg',lat:30.8420,lon:-9.8190,coast:1,cats:['coastal','adventure'],
 en:{n:'Imsouane',loc:'Coast, north of Taghazout',by:'Grand taxi',o:'A quiet fishing village in a bay, known for long, easy waves and fresh fish. Further and calmer than Taghazout.',high:['The bay and the harbour','Long surf waves','Fish restaurants by the port'],things:['Surf the bay','Eat grilled fish','Walk around the harbour'],get:'Shared grand taxi along the coast, via Taghazout. Price unknown — agree the seat price before boarding.',prac:'It is a long ride. Go early, and check how you will come back before you leave.'},
 fr:{n:'Imsouane',loc:'Côte, au nord de Taghazout',by:'Grand taxi',o:'Un village de pêcheurs calme dans une baie, connu pour ses vagues longues et faciles et son poisson frais. Plus loin et plus calme que Taghazout.',high:['La baie et le port','Les vagues longues pour surfer','Les restaurants de poisson près du port'],things:['Surfer dans la baie','Manger du poisson grillé','Marcher autour du port'],get:'Grand taxi partagé le long de la côte, par Taghazout. Prix inconnu — fixez le prix par place avant de monter.',prac:'Le trajet est long. Partez tôt, et vérifiez le retour avant de partir.'}},
{id:'tiznit',img:'assets/destinations/tiznit.jpg',lat:29.6974,lon:-9.7316,coast:0,cats:['cultural','city'],
 en:{n:'Tiznit',loc:'Inland, south of Agadir',by:'Intercity bus · Grand taxi',o:'A walled town famous for silver jewellery. Old walls, a medina and workshops where silver is made by hand.',high:['The old town walls','Silver jewellery shops','The medina streets'],things:['Look at silver work','Walk inside the walls','Visit the local souks'],get:'Intercity bus from Agadir bus station (Gare Routière), or shared grand taxi via Inezgane. Price unknown — check at the station, agree taxi prices first.',prac:'Ask the price of silver by weight and work before you buy.'},
 fr:{n:'Tiznit',loc:'Intérieur, au sud d’Agadir',by:'Bus entre villes · Grand taxi',o:'Une ville avec de vieux murs, connue pour les bijoux en argent. Une médina et des ateliers où l’argent est fait à la main.',high:['Les vieux murs de la ville','Les boutiques de bijoux en argent','Les rues de la médina'],things:['Regarder le travail de l’argent','Marcher dans les murs','Visiter les souks'],get:'Bus entre villes depuis la gare routière d’Agadir, ou grand taxi partagé par Inezgane. Prix inconnu — demandez à la gare, fixez le prix du taxi avant.',prac:'Demandez le prix de l’argent au poids et au travail avant d’acheter.'}},
{id:'taroudant',img:'assets/destinations/taroudant.jpg',lat:30.4703,lon:-8.8770,coast:0,cats:['cultural','city'],
 en:{n:'Taroudant',loc:'Souss valley, east of Agadir',by:'Intercity bus · Grand taxi',o:'An old walled city in the Souss valley, with ramparts, souks and a slower pace than Agadir.',high:['The city ramparts','The souks','Old gates of the city'],things:['Walk along the walls','Shop in the souks','Drink tea in the centre'],get:'Intercity bus from Agadir bus station, or shared grand taxi via Inezgane. Price unknown — check at the station, agree taxi prices first.',prac:'It can be hot in the valley. Take water and a hat.'},
 fr:{n:'Taroudant',loc:'Vallée du Souss, à l’est d’Agadir',by:'Bus entre villes · Grand taxi',o:'Une vieille ville avec des murs, dans la vallée du Souss : remparts, souks et un rythme plus calme qu’Agadir.',high:['Les remparts de la ville','Les souks','Les vieilles portes'],things:['Marcher le long des murs','Acheter dans les souks','Boire un thé au centre'],get:'Bus entre villes depuis la gare routière d’Agadir, ou grand taxi partagé par Inezgane. Prix inconnu — demandez à la gare, fixez le prix du taxi avant.',prac:'Il peut faire chaud dans la vallée. Prenez de l’eau et un chapeau.'}},
{id:'paradise',img:'assets/destinations/paradise.jpg',lat:30.5880,lon:-9.5270,coast:0,cats:['natural','adventure'],
 en:{n:'Paradise Valley',loc:'Mountains, near Agadir',by:'Grand taxi',o:'A green valley in the hills with palm trees, rocks and natural pools. A nature break close to the coast.',high:['Natural pools','Palm trees and rocks','The valley path'],things:['Swim in the pools','Walk the valley','Rest in the shade'],get:'Shared grand taxi or a hired car from Agadir. Price unknown — agree the price and the return time before you go.',prac:'Water level changes with the season. Wear shoes that can get wet, and take your rubbish back.'},
 fr:{n:'Paradise Valley',loc:'Montagne, près d’Agadir',by:'Grand taxi',o:'Une vallée verte dans les collines : palmiers, rochers et bassins naturels. Une pause nature près de la côte.',high:['Les bassins naturels','Les palmiers et les rochers','Le chemin de la vallée'],things:['Nager dans les bassins','Marcher dans la vallée','Se reposer à l’ombre'],get:'Grand taxi partagé ou voiture louée depuis Agadir. Prix inconnu — fixez le prix et l’heure du retour avant de partir.',prac:'L’eau change avec la saison. Mettez des chaussures qui peuvent être mouillées, et rapportez vos déchets.'}},
{id:'massa',img:'assets/destinations/massa.jpg',lat:30.0600,lon:-9.6600,coast:1,cats:['natural','coastal'],
 en:{n:'Massa',loc:'Coast and river, south of Agadir',by:'Grand taxi',o:'Where the Massa river meets the sea, inside the Souss-Massa National Park. Birds, dunes and a wild beach.',high:['The river mouth','Birds of the national park','Dunes and wild beach'],things:['Watch birds','Walk near the river','See the dunes'],get:'Shared grand taxi south from Agadir via Inezgane. Price unknown — agree the seat price before boarding.',prac:'It is a protected park: stay on paths and do not disturb the birds.'},
 fr:{n:'Massa',loc:'Côte et rivière, au sud d’Agadir',by:'Grand taxi',o:'Là où la rivière Massa arrive à la mer, dans le parc national du Souss-Massa. Oiseaux, dunes et plage sauvage.',high:['La bouche de la rivière','Les oiseaux du parc','Les dunes et la plage sauvage'],things:['Regarder les oiseaux','Marcher près de la rivière','Voir les dunes'],get:'Grand taxi partagé vers le sud depuis Agadir, par Inezgane. Prix inconnu — fixez le prix par place avant de monter.',prac:'C’est un parc protégé : restez sur les chemins et ne dérangez pas les oiseaux.'}}];
let exCat='all',_exMap=null,_exdMap=null,_exMarkers=[],_exdMarkers=[];
function exCard(d,big){const u=EX_UI[lang],c=d[lang];
 return `<article class="ex-card${big?' big':''}"><a href="destination.html?place=${d.id}"><span class="ex-card-img"><img src="${d.img}?v=20261214h96" alt="${esc(c.n)}, Souss-Massa" loading="lazy">${big?`<span class="ex-card-tag">${esc(u.featured)}</span>`:''}</span><div class="ex-card-b"><small>${esc(c.loc)}</small><h3>${esc(c.n)}</h3><p class="ex-card-desc">${esc(c.o)}</p><p class="ex-card-cats">${d.cats.map(k=>esc(u.cats[k])).join(' · ')}</p><div class="ex-card-foot"><p class="ex-by"><span>${esc(u.by)}:</span> ${esc(c.by)}</p><span class="ex-go">${esc(u.explore)}</span></div></div></a></article>`}
function exPinEl(p){
  const b=document.createElement(p.href?'a':'span');b.className='hubpin ex-pin t-'+(p.cat||'dest');if(p.href)b.href=p.href;
  b.setAttribute('aria-label',p.label);
  const i=document.createElement('i');i.setAttribute('aria-hidden','true');
  b.append(i,pinTip(p.label,p.lat,p.lon));return b}
function exMap(elId,pts,zoom){const el=$(elId);if(!el)return;
  const existing=elId==='ex-map'?_exMap:_exdMap;
  if(existing&&leafletOK()){
    const old=elId==='ex-map'?_exMarkers:_exdMarkers;old.forEach(m=>m.remove());
    const fresh=pts.map(p=>pinMarker(existing,exPinEl(p),p.lat,p.lon));
    if(elId==='ex-map')_exMarkers=fresh;else _exdMarkers=fresh;
    existing.invalidateSize();
    if(pts.length>1)existing.fitBounds(llBounds(pts),{padding:[50,50],animate:false});
    else if(pts.length)existing.setView([pts[0].lat,pts[0].lon],zoom||10,{animate:false});
    return}
  el.innerHTML='';
  if(!leafletOK()||!pts.length){el.innerHTML='<p class="hb-note">'+pts.map(p=>esc(p.label)).join(' · ')+'</p>';return}
  try{
    const m=leafletMap(el,{center:[pts[0].lat,pts[0].lon],zoom:zoom||8});
    osmTiles(m,()=>{try{m.remove()}catch(e){}
      if(elId==='ex-map'){_exMap=null;_exMarkers=[]}else{_exdMap=null;_exdMarkers=[]}
      el.innerHTML='<p class="hb-note">'+pts.map(p=>esc(p.label)).join(' · ')+'</p>'});
    mapCredit(el,elId+'-cred');
    const fresh=pts.map(p=>pinMarker(m,exPinEl(p),p.lat,p.lon));
    if(elId==='ex-map'){_exMarkers=fresh;_exMap=m}else{_exdMarkers=fresh;_exdMap=m}
    m.invalidateSize();
    if(pts.length>1)m.fitBounds(llBounds(pts),{padding:[50,50],animate:false});
  }catch(e){el.innerHTML='<p class="hb-note">'+pts.map(p=>esc(p.label)).join(' · ')+'</p>'}}
function renderExplore(){const grid=$('ex-grid');if(!grid)return;const u=EX_UI[lang];
 document.querySelectorAll('[data-ex]').forEach(n=>{const k=n.dataset.ex;if(u[k])n.textContent=u[k]});
 const search=$('ex-search');if(search)search.placeholder=u.searchPh;
 const chips=$('ex-chips');
 if(chips){chips.innerHTML=['all','coastal','natural','cultural','city','adventure'].map(k=>`<button type="button" class="tg-chip${exCat===k?' on':''}" aria-pressed="${exCat===k}" data-ex-cat="${k}">${esc(k==='all'?u.all:u.cats[k])}</button>`).join('');
  chips.querySelectorAll('[data-ex-cat]').forEach(b=>b.onclick=()=>{exCat=b.dataset.exCat;renderExplore()})}
 const feat=$('ex-featured');if(feat)feat.innerHTML=EXP.filter(d=>d.feat).map(d=>exCard(d,true)).join('');
 const q=(search?.value||'').toLowerCase(),area=$('ex-area')?.value||'',sort=$('ex-sort')?.value||'featured';
 let list=EXP.filter(d=>(exCat==='all'||d.cats.includes(exCat))&&(!area||(area==='coast')===!!d.coast)&&
  (!q||(d.en.n+' '+d.fr.n+' '+d.en.o+' '+d.fr.o+' '+d.cats.join(' ')).toLowerCase().includes(q)));
 if(sort==='name')list=list.slice().sort((a,b)=>a[lang].n.localeCompare(b[lang].n));
 grid.innerHTML=list.map(d=>exCard(d)).join('');
 const count=$('ex-count');if(count)count.textContent=list.length+' '+u.count;
 const mapList=$('ex-map-list');if(mapList)mapList.innerHTML=list.map(d=>`<a href="destination.html?place=${d.id}"><span class="ex-map-dot" aria-hidden="true"></span><span><strong>${esc(d[lang].n)}</strong><small>${esc(d[lang].loc)}</small></span><span class="ex-map-arrow" aria-hidden="true">→</span></a>`).join('');
 const empty=$('ex-empty');if(empty){empty.hidden=list.length>0;empty.textContent=u.empty}
 if(search&&!search.dataset.wired){search.dataset.wired=1;search.oninput=renderExplore;
  $('ex-area').onchange=renderExplore;$('ex-sort').onchange=renderExplore}
 exMap('ex-map',list.map(d=>({lat:d.lat,lon:d.lon,label:d[lang].n,cat:'dest',href:'destination.html?place='+d.id})),8);mapLegend('ex-map',['dest'])}
function renderExploreDetail(){const el=$('exd');if(!el)return;const u=EX_UI[lang];
 const id=new URLSearchParams(location.search).get('place')||new URLSearchParams(location.search).get('id');
 const d=EXP.find(x=>x.id===id);
 if(!d){const p=place(id);
  el.innerHTML=`<section class="tg-hero ex-hero"><div class="container"><a class="ex-back" href="explore.html">${esc(u.back)}</a><h1>${esc(p?p[lang]:u.notFound)}</h1>${p?`<p>${esc(T[lang].destDetailStop)}: ${esc(p.stop)}</p><div class="tg-foot"><a class="tg-btn" href="destinations.html?from=talborjt&to=${encodeURIComponent(p.id)}">${esc(u.plan)}</a><a class="tg-btn ghost" href="explore.html">${esc(u.browse)}</a></div>`:`<div class="tg-foot"><a class="tg-btn" href="explore.html">${esc(u.browse)}</a></div>`}</div></section>`;return}
 const c=d[lang];document.title=c.n+' | Movocco';
 const near=EXP.filter(x=>x.id!==d.id).sort((a,b)=>kmBetween(d,a)-kmBetween(d,b)).slice(0,3);
 el.innerHTML=`
 <section class="exd-hero"><img src="${d.img}?v=20261214h96" alt="${esc(c.n)}, Souss-Massa"><div class="container exd-hero-in"><a class="ex-back" href="explore.html">${esc(u.back)}</a><span class="eyebrow">${esc(c.loc)} · ${esc(u.region)}</span><h1>${esc(c.n)}</h1><p>${esc(c.o)}</p><p class="ex-by light"><span>${esc(u.by)}:</span> ${esc(c.by)}</p></div></section>
 <section class="container tg-sec exd-grid"><div>
  <span class="eyebrow">01 / ${esc(u.over)}</span><h2>${esc(u.high)}</h2><ul class="ex-list">${c.high.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>
  <h2>${esc(u.things)}</h2><ul class="ex-list">${c.things.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>
  <span class="eyebrow">02 / ${esc(u.get)}</span><h2>${esc(u.get)}</h2><p>${esc(c.get)}</p>
  <div class="tg-foot">${d.planTo?`<a class="tg-btn" href="destinations.html?from=talborjt&to=${d.planTo}">${esc(u.plan)}</a>`:''}<a class="tg-btn ghost" href="transport.html">${esc(u.guide)}</a><a class="tg-btn ghost" href="hubs.html">${esc(u.hubs)}</a><a class="tg-btn ghost" href="wisdom.html">${esc(u.wisdom)}</a></div>
  <h2>${esc(u.prac)}</h2><p>${esc(c.prac)}</p></div>
  <div><div id="exd-map" class="hubmap exd-map" role="region" aria-label="Map of ${esc(c.n)}"></div><p class="hb-note">${esc(u.mapNote)}</p></div></section>
 <section class="tg-band light"><div class="container tg-sec"><span class="eyebrow">03 / ${esc(u.near)}</span><h2>${esc(u.near)}</h2><div class="ex-grid">${near.map(x=>exCard(x)).join('')}</div></div></section>`;
 const hubPts=(D.hubs||[]).filter(h=>h.coords).map(h=>({lat:h.coords.lat,lon:h.coords.lon,label:(h.place&&place(h.place)?place(h.place)[lang]:(h[lang]||h.en)),cat:(hbCats(h)[0]||'bus'),href:'hubs.html'}));
 exMap('exd-map',[{lat:d.lat,lon:d.lon,label:c.n}].concat(hubPts.filter(p=>kmBetween(d,p)<40)),10)}

// Local Wisdom: Learn -> Understand -> Connect. Agadir + Souss-Massa first.
const LW_UI={
en:{kicker:'Learn · Understand · Connect',h1:"Travel like you've been here before.",intro:'Practical, respectful know-how from the people who move here every day, built right into every journey.',place:'Agadir',allLoc:'All places',searchL:'Search',placeL:'Place',filterL:'Filter',modeL:'Your ride',tipsCount:'tips',phCount:'expressions',culCount:'customs',praCount:'tips',locCount:'places',searchPh:'Search a tip or a word: taxi, hello, souk…',tipsK:'01 / Local tips',tipsH:'Know before you go',phK:'02 / Words',phH:'Say it in Darija',phNote:'Darija first, Tamazight under it. Copy it or listen.',culK:'03 / Culture',culH:'Be a good guest',praK:'04 / Every day',praH:'Small things that help',locK:'05 / By place',locH:'Agadir and around',jouK:'06 / On your journey',jouH:'The right tip for your ride',planBtn:'Plan my trip →',guideBtn:'Transport guide →',hubsBtn:'Hubs →',exBtn:'Explore destinations →',reportBtn:'Report a wrong word or tip',checked:'Customs can change from town to town — ask, smile, and people will help.',all:'All',cats:{tips:'Local tips',phrases:'Words',culture:'Culture',practical:'Every day',places:'By place',journey:'On your journey'},tip:'Tip',copy:'Copy',copied:'Copied',listen:'Listen',save:'Save',saved:'Saved',empty:'Nothing matches. Try another word.',say:'Say this',modes:{grand:'Grand taxi',petit:'Petit taxi',bus:'City bus',station:'At the station',souk:'At the souk'},pcats:{greet:'Greetings',every:'Every day',trans:'Transport',shop:'Shopping'}},
fr:{kicker:'Apprendre · Comprendre · Se lier',h1:'Voyagez comme si vous étiez déjà venu.',intro:'Des conseils simples et respectueux, par les gens qui bougent ici chaque jour, dans chaque trajet.',place:'Agadir',allLoc:'Tous les lieux',searchL:'Chercher',placeL:'Lieu',filterL:'Filtre',modeL:'Votre trajet',tipsCount:'conseils',phCount:'expressions',culCount:'habitudes',praCount:'conseils',locCount:'lieux',searchPh:'Chercher un conseil ou un mot : taxi, bonjour, souk…',tipsK:'01 / Conseils locaux',tipsH:'À savoir avant de partir',phK:'02 / Les mots',phH:'Dites-le en darija',phNote:'La darija d’abord, le tamazight en dessous. Copiez ou écoutez.',culK:'03 / Culture',culH:'Être un bon invité',praK:'04 / Chaque jour',praH:'Les petites choses qui aident',locK:'05 / Par lieu',locH:'Agadir et autour',jouK:'06 / Pendant le trajet',jouH:'Le bon conseil pour votre trajet',planBtn:'Planifier mon trajet →',guideBtn:'Guide des transports →',hubsBtn:'Stations →',exBtn:'Lieux à visiter →',reportBtn:'Signaler un mot ou un conseil faux',checked:'Les habitudes changent d’une ville à l’autre — demandez, souriez, et les gens vont aider.',all:'Tout',cats:{tips:'Conseils locaux',phrases:'Les mots',culture:'Culture',practical:'Chaque jour',places:'Par lieu',journey:'Pendant le trajet'},tip:'Conseil',copy:'Copier',copied:'Copié',listen:'Écouter',save:'Garder',saved:'Gardé',empty:'Rien ne va. Essayez un autre mot.',say:'Dites ceci',modes:{grand:'Grand taxi',petit:'Petit taxi',bus:'Bus de ville',station:'À la gare',souk:'Au souk'},pcats:{greet:'Bonjour et merci',every:'Chaque jour',trans:'Transport',shop:'Achats'}}};
const LW_TIPS=[
{en:['Shared grand taxis leave when every seat is full.','There is no fixed time. You wait at the station until the car is full, then it goes. If you are in a hurry, you can pay for the empty seats.'],fr:['Les grands taxis partagés partent quand toutes les places sont pleines.','Il n’y a pas d’heure fixe. Vous attendez à la station jusqu’à ce que la voiture soit pleine, puis elle part. Si vous êtes pressé, vous pouvez payer les places vides.']},
{en:['Agree on the fare before the ride begins.','For grand taxis and any ride with no meter, ask the price per seat first. Say it back, smile, then get in.'],fr:['Fixez le prix avant de partir.','Pour les grands taxis et les trajets sans compteur, demandez le prix par place d’abord. Répétez-le, souriez, puis montez.']},
{en:['Petit taxis stay inside the city limits.','The small orange taxis work inside Agadir only. For Taghazout or Inezgane, you need a grand taxi or a bus.'],fr:['Les petits taxis restent dans la ville.','Les petits taxis orange travaillent dans Agadir seulement. Pour Taghazout ou Inezgane, il faut un grand taxi ou un bus.']},
{en:['The meter is your friend.','In a petit taxi, ask for the meter: “Afak, cha3el l’compteur.” Day: 2 DH start + 2 DH/km. Night is more.'],fr:['Le compteur est votre ami.','Dans un petit taxi, demandez le compteur : « Afak, cha3el l’compteur. » Le jour : 2 DH + 2 DH/km. La nuit, c’est plus.']},
{en:['City bus and Trambus: 5 DH inside Agadir.','Keep small coins ready. Pay when you get on, keep your ticket until you get off.'],fr:['Bus de ville et Trambus : 5 DH dans Agadir.','Gardez des petites pièces. Payez quand vous montez, gardez votre ticket jusqu’à la descente.']},
{en:['Ask people — it works.','“Fin kayna a9rab ma7atta?” (Where is the nearest station?) People here help visitors a lot. A smile and “shukran” go far.'],fr:['Demandez aux gens — ça marche.','« Fin kayna a9rab ma7atta ? » (Où est la station la plus proche ?) Les gens aident beaucoup les visiteurs. Un sourire et « shukran » aident beaucoup.']}];
// [cat, en, fr, darija, arabic, tamazight, tifinagh]
const LW_PHRASES=[
['greet','Hello','Bonjour','Salam','سلام','Azul','ⴰⵣⵓⵍ'],
['greet','Thank you','Merci','Shukran','شكرا','Tanmmirt','ⵜⴰⵏⵎⵎⵉⵔⵜ'],
['greet','Please','S’il vous plaît','Afak','عافاك','I rbbi','ⵉ ⵔⴱⴱⵉ'],
['greet','Excuse me','Pardon','Smeh liya','سمح ليا','Samḥ iyi','ⵙⴰⵎⵃ ⵉⵢⵉ'],
['greet','Goodbye','Au revoir','Bslama','بالسلامة','Ar timlilit','ⴰⵔ ⵜⵉⵎⵍⵉⵍⵉⵜ'],
['every','Yes / No','Oui / Non','Iyeh / La','إييه / لا','Yah / Uhu','ⵢⴰⵀ / ⵓⵀⵓ'],
['every',"OK, that's fine",'D’accord, ça va','Safi','صافي','Wakha','ⵡⴰⵅⵅⴰ'],
['every','How much?','C’est combien ?','Bshhal?','بشحال؟','Mnck?','ⵎⵏⵛⴽ؟'],
['every','Where is…?','Où est… ?','Fin kayn…?','فين كاين…؟','Mani…?','ⵎⴰⵏⵉ…؟'],
['trans','Stop here','Arrêtez ici','Hbes hna, afak','حبس هنا عافاك','Bid ghid','ⴱⵉⴷ ⵖⵉⴷ'],
['trans','Where is the bus station?','Où est la gare des bus ?','Fin kayna ma7attat l’bus?','فين كاينة محطة الباص؟','',''],
['trans','Where can I find a taxi?','Où trouver un taxi ?','Fin n9der nl9a taxi?','فين نقدر نلقى طاكسي؟','',''],
['trans','Does this bus go to Souk El Had?','Ce bus va à Souk El Had ?','Wach had l’bus kaymchi l Souk El Had?','واش هاد الباص كيمشي لسوق الأحد؟','',''],
['trans','One ticket, please','Un ticket, s’il vous plaît','Wa7ed ticket, afak','واحد تيكي عافاك','',''],
['trans','Please turn on the meter','Mettez le compteur, s’il vous plaît','Afak, cha3el l’compteur','عافاك شعل الكونتور','',''],
['shop','Too expensive','Trop cher','Ghali bzzaf','غالي بزاف','Ighla bzzaf','ⵉⵖⵍⴰ ⴱⵣⵣⴰⴼ'],
['shop','Can you lower the price?','Vous pouvez baisser le prix ?','Wach t9der tn9es chwiya?','واش تقدر تنقص شوية؟','',''],
['shop',"That's fine, I take it",'D’accord, je le prends','Safi, ghadi nakhdo','صافي غادي ناخدو','Wakha','ⵡⴰⵅⵅⴰ']];
const LW_CULTURE=[
{en:['Greet first, then ask.','Start with “Salam” and a smile before your question. It opens doors here.'],fr:['Dites bonjour d’abord, puis demandez.','Commencez par « Salam » et un sourire avant votre question. Ça ouvre les portes ici.']},
{en:['Photos: ask first.','Ask before you take a photo of a person. Many say yes with a smile; respect a no.'],fr:['Photos : demandez d’abord.','Demandez avant de prendre une personne en photo. Beaucoup disent oui avec un sourire ; respectez un non.']},
{en:['At the souk, take your time.','Look, ask the price, drink the tea if it is offered. Bargaining is normal and friendly — keep it light.'],fr:['Au souk, prenez votre temps.','Regardez, demandez le prix, buvez le thé si on vous l’offre. Marchander est normal et amical — restez léger.']},
{en:['Religious places: be quiet and covered.','Dress with respect near mosques, speak low, and do not walk in during prayer unless you are invited.'],fr:['Lieux religieux : calme et tenue respectueuse.','Habillez-vous avec respect près des mosquées, parlez doucement, et n’entrez pas pendant la prière si on ne vous invite pas.']},
{en:['Tea is a welcome.','If someone offers tea, it is a sign of welcome. Accept with thanks, or say no with a smile and a hand on your heart.'],fr:['Le thé, c’est un accueil.','Si on vous offre un thé, c’est un signe d’accueil. Acceptez avec merci, ou dites non avec un sourire et la main sur le cœur.']},
{en:['Dress for the place.','At the beach, beach clothes are fine. In town and villages, longer clothes feel more respectful.'],fr:['Habillez-vous selon le lieu.','À la plage, les habits de plage vont bien. En ville et dans les villages, des habits plus longs sont plus respectueux.']}];
const LW_PRACTICAL=[
{en:['Keep small coins.','Buses, taxis and small shops love 1, 2, 5 and 10 DH coins. Big notes are hard to change.'],fr:['Gardez des petites pièces.','Les bus, taxis et petites boutiques aiment les pièces de 1, 2, 5 et 10 DH. Les gros billets sont durs à changer.']},
{en:['Cash first.','Many taxis and small places take cash only. Keep some dirhams with you.'],fr:['L’argent liquide d’abord.','Beaucoup de taxis et de petits lieux prennent seulement l’argent liquide. Gardez des dirhams avec vous.']},
{en:['At night, agree and stay lit.','At night taxi prices go up. Agree first, wait in a lit place, and share your trip with a friend if you can.'],fr:['La nuit, fixez le prix et restez dans la lumière.','La nuit, les prix des taxis montent. Fixez le prix d’abord, attendez dans un lieu éclairé, et partagez votre trajet avec un ami si vous pouvez.']},
{en:['If you are lost, ask a shop.','Shop owners know their street well. Ask with “Salam, fin kayn…?” and show the name on your phone.'],fr:['Si vous êtes perdu, demandez à une boutique.','Les boutiques connaissent bien leur rue. Demandez avec « Salam, fin kayn… ? » et montrez le nom sur votre téléphone.']},
{en:['Friday is slower.','On Friday around midday many places close for prayer. Plan trips and shopping around it.'],fr:['Le vendredi est plus calme.','Le vendredi vers midi, beaucoup de lieux ferment pour la prière. Pensez vos trajets et vos achats avec ça.']},
{en:['Water and sun.','The Agadir sun is strong even with sea wind. Take water, a hat, and rest in the shade at midday.'],fr:['Eau et soleil.','Le soleil d’Agadir est fort, même avec le vent de la mer. Prenez de l’eau, un chapeau, et reposez-vous à l’ombre à midi.']}];
const LW_PLACES=[
{loc:'Agadir',en:['Agadir','Start at Talborjt, the centre. Petit taxis for the city, bus and Trambus 5 DH, grand taxis for towns around.'],fr:['Agadir','Partez de Talborjt, le centre. Petits taxis pour la ville, bus et Trambus 5 DH, grands taxis pour les villes autour.']},
{loc:'Inezgane',en:['Inezgane','The big transport town south of Agadir. Many grand taxis and buses change here — ask which car, agree the seat price.'],fr:['Inezgane','La grande ville de transport au sud d’Agadir. Beaucoup de grands taxis et de bus changent ici — demandez quelle voiture, fixez le prix par place.']},
{loc:'Aït Melloul',en:['Aït Melloul','A working town near Agadir. Buses and shared taxis link it with Agadir and Inezgane all day.'],fr:['Aït Melloul','Une ville de travail près d’Agadir. Les bus et taxis partagés la lient à Agadir et Inezgane toute la journée.']},
{loc:'Taghazout',en:['Taghazout','Surf village north of Agadir. Bus L32/L33 from Anezi or shared grand taxi — the 5 DH city fare does not apply, ask the price first.'],fr:['Taghazout','Village de surf au nord d’Agadir. Bus L32/L33 depuis Anezi ou grand taxi partagé — le prix de la ville (5 DH) ne vaut pas, demandez le prix d’abord.']},
{loc:'Tiznit',en:['Tiznit','Silver town south of Agadir. Intercity bus from the Gare Routière or grand taxi via Inezgane. Ask silver prices by weight and work.'],fr:['Tiznit','Ville de l’argent au sud d’Agadir. Bus entre villes depuis la gare routière ou grand taxi par Inezgane. Demandez le prix de l’argent au poids et au travail.']}];
const LW_JOURNEY={
grand:{tip:0,phrase:7,href:'transport.html#mode-grand'},
petit:{tip:3,phrase:14,href:'transport.html#mode-petit'},
bus:{tip:4,phrase:13,href:'transport.html#mode-bus'},
station:{tip:0,phrase:10,href:'hubs.html'},
souk:{tip:1,phrase:15,href:'explore.html'}};
let lwCat='all';
function lwSaved(){try{return JSON.parse(localStorage.getItem('movocco.savedWisdom')||'[]')}catch(e){return[]}}
function lwCard(item,i,sec,label){const u=LW_UI[lang],c=item[lang],id=sec+i,saved=lwSaved().includes(id);
 return `<article class="tg-card lw-card${saved?' is-saved':''}" data-lw-text="${esc((item.en.join(' ')+' '+item.fr.join(' ')).toLowerCase())}"><small>${esc(label||(u.tip+' 0'+(i+1)))}</small><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><button type="button" class="lw-save" data-lw-save="${id}">${saved?'♥ '+esc(u.saved):'♡ '+esc(u.save)}</button></article>`}
function lwPhrase(p,i){const u=LW_UI[lang],mean=lang==='fr'?p[2]:p[1],id='ph'+i,saved=lwSaved().includes(id);
 return `<article class="lw-phrase${saved?' is-saved':''}" style="--fill:0%" data-lw-text="${esc((p[1]+' '+p[2]+' '+p[3]+' '+p[5]).toLowerCase())}"><button type="button" class="lw-flip" aria-pressed="false"><span class="lw-say">${esc(p[3])} <span lang="ar" dir="rtl">${esc(p[4])}</span></span>${p[5]?`<span class="lw-tam">${esc(p[5])} <span lang="zgh">${esc(p[6])}</span></span>`:''}<span class="lw-mean">${esc(mean)}</span></button><div class="lw-rail"><button type="button" class="lw-listen" data-lw-audio="${i+1}" aria-label="${esc(u.listen)}: ${esc(p[3])}">▶ ${esc(u.listen)}</button><div class="lw-actions"><button type="button" data-lw-copy="${esc(p[3])}">⧉ ${esc(u.copy)}</button><button type="button" data-lw-save="${id}">${saved?'♥ '+esc(u.saved):'♡ '+esc(u.save)}</button></div></div></article>`}
function renderWisdom(){const root=$('lw-tips');if(!root)return;const u=LW_UI[lang];
 document.querySelectorAll('[data-lw]').forEach(n=>{const k=n.dataset.lw;if(u[k])n.textContent=u[k]});
 const search=$('lw-search');if(search)search.placeholder=u.searchPh;
 const chips=$('lw-chips');
 if(chips){chips.innerHTML=['all','tips','phrases','culture','practical','places','journey'].map(k=>`<button type="button" class="tg-chip${lwCat===k?' on':''}" aria-pressed="${lwCat===k}" data-lw-cat="${k}">${esc(k==='all'?u.all:u.cats[k])}</button>`).join('');
  chips.querySelectorAll('[data-lw-cat]').forEach(b=>b.onclick=()=>{lwCat=b.dataset.lwCat;renderWisdom()})}
 document.querySelectorAll('[data-lw-sec]').forEach(s=>{s.hidden=lwCat!=='all'&&lwCat!==s.dataset.lwSec});
 const q=(search?.value||'').toLowerCase(),loc=$('lw-loc')?.value||'';
 const match=t=>!q||t.includes(q);
 const fill=(id,items,sec,countId,countKey)=>{const el=$(id);if(!el)return;const list=items.map((it,i)=>[it,i]).filter(([it])=>match((it.en.join(' ')+' '+it.fr.join(' ')).toLowerCase()));const ce=$(countId);if(ce)ce.textContent=list.length+' '+u[countKey];
  el.innerHTML=list.length?list.map(([it,i])=>lwCard(it,i,sec)).join(''):`<p class="tg-empty">${esc(u.empty)}</p>`};
 fill('lw-tips',LW_TIPS,'tip','lw-tips-count','tipsCount');fill('lw-culture',LW_CULTURE,'cul','lw-cul-count','culCount');fill('lw-practical',LW_PRACTICAL,'pra','lw-pra-count','praCount');
 const places=LW_PLACES.filter(p=>(!loc||p.loc===loc)&&match((p.loc+' '+p.en.join(' ')+' '+p.fr.join(' ')).toLowerCase()));
 const lce=$('lw-loc-count');if(lce)lce.textContent=places.length+' '+u.locCount;
 $('lw-places').innerHTML=places.length?places.map(p=>lwCard(p,LW_PLACES.indexOf(p),'loc',p.loc)).join(''):`<p class="tg-empty">${esc(u.empty)}</p>`;
 const ph=$('lw-phrases');
 const phCats=['greet','every','trans','shop'].map(cat=>[cat,LW_PHRASES.map((p,i)=>[p,i]).filter(([p])=>p[0]===cat&&match((p[1]+' '+p[2]+' '+p[3]+' '+p[5]).toLowerCase()))]);
 const pce=$('lw-ph-count');if(pce)pce.textContent=phCats.reduce((n,[,l])=>n+l.length,0)+' '+u.phCount;
 const pnav=$('lw-phnav');if(pnav)pnav.innerHTML=phCats.filter(([,l])=>l.length).map(([cat,l])=>`<a href="#lw-ph-${cat}">${esc(u.pcats[cat])} <span>${l.length}</span></a>`).join('');
 ph.innerHTML=phCats.map(([cat,list])=>list.length?`<div class="lw-phcat" id="lw-ph-${cat}"><h3 class="tg-sub">${esc(u.pcats[cat])}</h3><span>${list.length}</span></div><div class="lw-phgrid">${list.map(([p,i])=>lwPhrase(p,i)).join('')}</div>`:'').join('')||`<p class="tg-empty">${esc(u.empty)}</p>`;
 const mode=$('lw-mode');
 if(mode){const cur=mode.value||'grand';mode.innerHTML=Object.keys(LW_JOURNEY).map(k=>`<option value="${k}">${esc(u.modes[k])}</option>`).join('');mode.value=LW_JOURNEY[cur]?cur:'grand';
  const j=LW_JOURNEY[mode.value],t=LW_TIPS[j.tip][lang],p=LW_PHRASES[j.phrase];
  $('lw-journey').innerHTML=`<div class="tg-cards lw-journey-grid"><article class="tg-card lw-card"><small>${esc(u.modes[mode.value])}</small><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><a class="ex-go" href="${j.href}">${esc(u.guideBtn)}</a></article><article class="tg-card lw-card lw-journey-phrase" style="--fill:0%"><small>${esc(u.say)}</small><h3>${esc(p[3])} <span lang="ar" dir="rtl">${esc(p[4])}</span></h3><p>${esc(lang==='fr'?p[2]:p[1])}${p[5]?' · '+esc(p[5]):''}</p><div class="lw-rail"><button type="button" class="lw-listen" data-lw-audio="${j.phrase+1}" aria-label="${esc(u.listen)}: ${esc(p[3])}">▶ ${esc(u.listen)}</button><button type="button" class="lw-save" data-lw-copy="${esc(p[3])}">${esc(u.copy)}</button></div></article></div>`;
  if(!mode.dataset.wired){mode.dataset.wired=1;mode.onchange=renderWisdom}}
 if(search&&!search.dataset.wired){search.dataset.wired=1;search.oninput=renderWisdom;$('lw-loc').onchange=renderWisdom}
 document.querySelectorAll('.lw-flip').forEach(b=>b.onclick=()=>{const f=b.classList.toggle('open');b.setAttribute('aria-pressed',String(f))});
 document.querySelectorAll('[data-lw-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.lwCopy);b.textContent=u.copied}catch(e){const t=$('toast');if(t){t.textContent=b.dataset.lwCopy;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}}});
 document.querySelectorAll('[data-lw-audio]').forEach(btn=>{btn.onclick=()=>{const card=btn.closest('.lw-phrase,.lw-journey-phrase');
  if(phraseBtn===btn&&phraseAudio&&!phraseAudio.paused){phraseAudio.pause();return}
  if(phraseAudio){phraseAudio.pause();phraseAudio.currentTime=0}
  if(phraseBtn&&phraseBtn!==btn){const c=phraseBtn.closest('.lw-phrase,.lw-journey-phrase,.phrase-card');if(c)c.style.setProperty('--fill','0%');phraseBtn.textContent='▶ '+u.listen}
  phraseAudio=new Audio('assets/audio/wisdom'+btn.dataset.lwAudio+'.mp3');phraseBtn=btn;
  phraseAudio.ontimeupdate=()=>{if(phraseAudio.duration&&card)card.style.setProperty('--fill',(phraseAudio.currentTime/phraseAudio.duration*100)+'%')};
  phraseAudio.onplay=()=>{btn.textContent='❚❚ Pause'};
  phraseAudio.onpause=()=>{btn.textContent='▶ '+u.listen};
  phraseAudio.onended=()=>{if(card)card.style.setProperty('--fill','0%');btn.textContent='▶ '+u.listen};
  phraseAudio.play().catch(()=>{})}});
 document.querySelectorAll('[data-lw-save]').forEach(b=>b.onclick=()=>{let l=lwSaved();const id=b.dataset.lwSave;l=l.includes(id)?l.filter(x=>x!==id):l.concat(id);try{localStorage.setItem('movocco.savedWisdom',JSON.stringify(l))}catch(e){}renderWisdom()});}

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

  /* Animated sorting: when sort order changes, each result row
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

/* =====================================================================
   Step 10: account + contributions/reports.
   Session cookie is httpOnly and set by the server; no token ever
   touches JS or web storage. All user text rendered through esc().
   ===================================================================== */
(function account() {
  const A = {
    en: { kind_correction:'Correction',kind_farechange:'Fare change',kind_stop:'Stop',kind_station:'Station',kind_service:'Service',kind_route:'Route',kind_tip:'Tip',kind_disruption:'Disruption',table_stops:'Stop',table_servicepatterns:'Line',table_operators:'Operator',table_places:'Place',table_farerules:'Fare',status_pending:'pending',status_approved:'approved',status_rejected:'rejected',status_resolved:'resolved',status_published:'published',account:'Account', account2:'Account & community',
      contribtitle:'Suggest a correction or new info', contribkind:'Type',
      contribmsg:'What should change? Include what you saw and where.',
      contribsend:'Send for review',
      contribnote:'Status starts as pending. A moderator decides; sending does not publish anything.',
      reporttitle:'Report wrong data', reportplace:'Place', reportmode:'Transport', reportany:'Any / not sure',
      reportreason:'What is wrong?', reportsend:'Send report',
      mycontribs:'My suggestions', myreports:'My reports', settings:'Settings', signouttitle:'Session',
      signinTitle:'Welcome back', signupTitle:'Create an account', keepme:'Keep me signed in', showpw:'Show password', orlabel:'or', switchSignup:'Create an account', switchSignin:'I already have an account',
      legal:'We store your email and the suggestions you send. Nothing else, and nothing is published automatically.',
      visSigninH2:'Help other travellers', visSigninBtn:'Create an account',
      visSignupH2:'Already have an account?', visSignupBtn:'Sign in',
      email:'Email', password:'Password (8+ characters)', displayname:'Display name (optional)',
      signin:'Sign in', signup:'Create account', signout:'Sign out', save:'Save name',
      signedinas:'Signed in as', guest:'You are browsing as a guest.',
      needconfirm:'Account created. Confirm your email, then sign in.',
      sent:'Sent — status:', none:'Nothing yet.', loading:'Working…',
      errors:{ invalid_email:'Enter a valid email address.', weak_password:'Password needs at least 8 characters.',
        invalid_credentials:'Email or password is wrong.', email_taken:'That email already has an account. Sign in instead.',
        email_not_confirmed:'Confirm your email first, then sign in.', rate_limited:'Too many tries. Wait a few minutes.',
        invalid_message:'Write a little more (3–2000 characters).',
        invalid_reason:'Write what is wrong (3–1000 characters).', invalid_record:'That record ID does not look right.',
        invalid_display_name:'Display name is too long.', auth_not_configured:'Accounts are not configured on this server yet.',
        default:'Something went wrong. Try again.' } },
    fr: { kind_correction:'Correction',kind_farechange:'Changement de tarif',kind_stop:'Arrêt',kind_station:'Station',kind_service:'Service',kind_route:'Ligne',kind_tip:'Astuce',kind_disruption:'Perturbation',table_stops:'Arrêt',table_servicepatterns:'Ligne',table_operators:'Opérateur',table_places:'Lieu',table_farerules:'Tarif',status_pending:'en attente',status_approved:'approuvé',status_rejected:'rejeté',status_resolved:'résolu',status_published:'publié',account:'Compte', account2:'Compte et communauté',
      contribtitle:'Proposer une correction ou une info', contribkind:'Type',
      contribmsg:'Que faut-il changer ? Dites ce que vous avez vu et où.',
      contribsend:'Envoyer pour relecture',
      contribnote:'Le statut commence à « en attente ». Un modérateur décide ; envoyer ne publie rien.',
      reporttitle:'Signaler une donnée fausse', reportplace:'Lieu', reportmode:'Transport', reportany:'Tous / je ne sais pas',
      reportreason:'Qu’est-ce qui est faux ?', reportsend:'Envoyer le signalement',
      mycontribs:'Mes suggestions', myreports:'Mes signalements', settings:'Paramètres', signouttitle:'Session',
      signinTitle:'Content de vous revoir', signupTitle:'Créer un compte', keepme:'Rester connecté', showpw:'Afficher le mot de passe', orlabel:'ou', switchSignup:'Créer un compte', switchSignin:'J’ai déjà un compte',
      legal:'Nous conservons votre email et les suggestions que vous envoyez. Rien d’autre, et rien n’est publié automatiquement.',
      visSigninH2:'Aidez les autres voyageurs', visSigninBtn:'Créer un compte',
      visSignupH2:'Vous avez déjà un compte ?', visSignupBtn:'Se connecter',
      email:'Email', password:'Mot de passe (8 caractères min.)', displayname:'Nom affiché (optionnel)',
      signin:'Se connecter', signup:'Créer un compte', signout:'Se déconnecter', save:'Enregistrer le nom',
      signedinas:'Connecté en tant que', guest:'Vous naviguez en invité.',
      needconfirm:'Compte créé. Confirmez votre email, puis connectez-vous.',
      sent:'Envoyé — statut :',fail:'Envoi impossible. Réessayez.', none:'Rien pour le moment.', loading:'En cours…',
      errors:{ invalid_email:'Entrez un email valide.', weak_password:'Le mot de passe doit faire au moins 8 caractères.',
        invalid_credentials:'Email ou mot de passe incorrect.', email_taken:'Cet email a déjà un compte. Connectez-vous.',
        email_not_confirmed:'Confirmez d’abord votre email, puis connectez-vous.', rate_limited:'Trop d’essais. Attendez quelques minutes.',
        invalid_message:'Écrivez un peu plus (3 à 2000 caractères).',
        invalid_reason:'Dites ce qui est faux (3 à 1000 caractères).', invalid_record:'Cet ID ne semble pas correct.',
        invalid_display_name:'Nom affiché trop long.', auth_not_configured:'Les comptes ne sont pas encore configurés sur ce serveur.',
        default:'Quelque chose a échoué. Réessayez.' } },
  };
  const t = () => A[lang];
  const errText = code => t().errors[code] || t().errors.default;
  let user = null;

  async function api(path, body) {
    const r = await fetch(path, body === undefined ? {} : {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Movocco-Auth': '1' },
      body: JSON.stringify(body),
    });
    let data = {};
    try { data = await r.json(); } catch (e) { /* keep empty */ }
    if (!r.ok) throw new Error(data.error || 'default');
    return data;
  }
  function fillReportSelects() {
    const rp = $('rplace'), rm = $('rmode'); if (!rp || !rm) return;
    const pv = rp.value, mv = rm.value;
    rp.innerHTML = D.places.map(p => `<option value="${esc(p.id)}">${esc(p[lang])}</option>`).join('');
    rm.innerHTML = `<option value="">${esc(t().reportany)}</option>` + D.modes.map(m => `<option value="${esc(m.id)}">${esc(m[lang])}</option>`).join('');
    if (pv) rp.value = pv; if (mv) rm.value = mv;
  }
  function labels() {
    document.querySelectorAll('#account [data-i], header [data-i="account"]').forEach(el => {
      const v = t()[el.dataset.i];
      if (v) el.textContent = v;
    });
    fillReportSelects();
  }
  function initials(u) {
    const src = (u.displayName || u.email || '?').trim();
    const parts = src.split(/[\s@._-]+/).filter(Boolean);
    const two = (parts[0] || '?')[0] + (parts[1] ? parts[1][0] : (parts[0] || '?')[1] || '');
    return two.toUpperCase();
  }
  // Signed-out view: one card, form panel left and a tinted panel right, after the
  // koulchi-dyalk login page. Two panels slide; on mobile they become a
  // tab switch.
  function loginCard(box) {
    box.className = 'acc-login';
    box.innerHTML = `<div class="acc-tabs" role="tablist">
        <button type="button" class="acc-tab" id="tab-signin" aria-pressed="true">${esc(t().signin)}</button>
        <button type="button" class="acc-tab" id="tab-signup" aria-pressed="false">${esc(t().signup)}</button>
      </div>
      <div class="acc-panel acc-panel-signin">
        <form class="acc-form" id="authform" novalidate>
          <h1>${esc(t().signinTitle)}</h1>
          <label class="acc-label" for="aemail">${esc(t().email)}</label>
          <input class="acc-field" id="aemail" type="email" placeholder="vous@exemple.com" autocomplete="email" required>
          <label class="acc-label" for="apass">${esc(t().password)}</label>
          <div class="acc-pw"><input class="acc-field" id="apass" type="password" autocomplete="current-password" required minlength="8">
          <button type="button" class="acc-eye" data-eye="apass" aria-pressed="false" aria-label="${esc(t().showpw)}"></button></div>
          <div class="acc-row"><label class="acc-case"><input type="checkbox" id="akeep"> ${esc(t().keepme)}</label>
          <a class="acc-link" href="forgot-password.html">${lang==='fr'?'Mot de passe oublié ?':'Forgot password?'}</a></div><div class="acc-row"><span></span><button type="button" class="acc-link" id="go-signup">${esc(t().switchSignup)}</button></div>
          <p class="acc-msg acc-msg-err" id="aerr" role="alert" hidden></p>
          <p class="acc-msg acc-msg-ok" id="aok" role="status" hidden></p>
          <button type="submit" class="authbtn">${esc(t().signin)}</button>
          <div class="acc-sep"><span>${esc(t().orlabel)}</span></div>
          <div class="acc-secondary"><button type="button" id="pick-signin" aria-pressed="true">${esc(t().signin)}</button>
          <button type="button" id="pick-signup" aria-pressed="false">${esc(t().signup)}</button></div>
        </form>
      </div>
      <div class="acc-panel acc-panel-signup">
        <form class="acc-form" id="signupform" novalidate>
          <h1>${esc(t().signupTitle)}</h1>
          <label class="acc-label" for="sname">${esc(t().displayname)}</label>
          <input class="acc-field" id="sname" maxlength="60" autocomplete="nickname">
          <label class="acc-label" for="semail">${esc(t().email)}</label>
          <input class="acc-field" id="semail" type="email" placeholder="vous@exemple.com" autocomplete="email" required>
          <label class="acc-label" for="spass">${esc(t().password)}</label>
          <div class="acc-pw"><input class="acc-field" id="spass" type="password" autocomplete="new-password" required minlength="8">
          <button type="button" class="acc-eye" data-eye="spass" aria-pressed="false" aria-label="${esc(t().showpw)}"></button></div>
          <div class="acc-row"><label class="acc-case"><input type="checkbox" id="skeep"> ${esc(t().keepme)}</label>
          <button type="button" class="acc-link" id="go-signin">${esc(t().switchSignin)}</button></div>
          <p class="acc-msg acc-msg-err" id="serr" role="alert" hidden></p>
          <p class="acc-msg acc-msg-ok" id="sok" role="status" hidden></p>
          <button type="submit" class="authbtn">${esc(t().signup)}</button>
          <p class="acc-legal">${esc(t().legal)}</p>
        </form>
      </div>
      <div class="acc-visual">
        <div class="acc-visual-track">
          <div class="acc-visual-panel"><h2>${esc(t().visSigninH2)}</h2>
          <button type="button" class="acc-ghostbtn" data-go="signup">${esc(t().visSigninBtn)}</button></div>
          <div class="acc-visual-panel"><h2>${esc(t().visSignupH2)}</h2>
          <button type="button" class="acc-ghostbtn" data-go="signin">${esc(t().visSignupBtn)}</button></div>
        </div>
      </div>`;
    $('community').hidden = true;
    const stale = $('profilesettings'); if (stale) stale.remove();
    const card = box;
    const setMode = m => {
      card.classList.toggle('signup-active', m === 'signup');
      const sp = card.querySelector('.acc-panel-signin'), up = card.querySelector('.acc-panel-signup');
      const vp = card.querySelectorAll('.acc-visual-panel');
      if (sp) { sp.inert = m !== 'signin'; sp.setAttribute('aria-hidden', String(m !== 'signin')); }
      if (up) { up.inert = m !== 'signup'; up.setAttribute('aria-hidden', String(m !== 'signup')); }
      vp.forEach((el, i) => { const show = (i === 0) === (m === 'signin'); el.inert = !show; el.setAttribute('aria-hidden', String(!show)); });
      $('tab-signin').setAttribute('aria-pressed', String(m === 'signin'));
      $('tab-signup').setAttribute('aria-pressed', String(m === 'signup'));
      $('pick-signin').setAttribute('aria-pressed', String(m === 'signin'));
      $('pick-signup').setAttribute('aria-pressed', String(m === 'signup'));
    };
    setMode('signin');
    ['tab-signin', 'pick-signin', 'go-signin'].forEach(id => $(id).onclick = () => setMode('signin'));
    ['tab-signup', 'pick-signup', 'go-signup'].forEach(id => $(id).onclick = () => setMode('signup'));
    card.querySelectorAll('[data-go]').forEach(b => b.onclick = () => setMode(b.dataset.go));
    card.querySelectorAll('.acc-eye').forEach(b => b.onclick = () => {
      const f = $(b.dataset.eye);
      const shown = f.type === 'text';
      f.type = shown ? 'password' : 'text';
      b.setAttribute('aria-pressed', String(!shown));
    });
    $('authform').onsubmit = ev => submit(ev, 'aerr', async () => {
      const d = await api('/api/auth/signin',
        { email: $('aemail').value, password: $('apass').value, remember: $('akeep').checked });
      user = d.user; authBox();
    });
    $('signupform').onsubmit = ev => submit(ev, 'serr', async () => {
      const d = await api('/api/auth/signup',
        { email: $('semail').value, password: $('spass').value, displayName: $('sname').value, remember: $('skeep').checked });
      if (d.needsConfirmation) { const ok = $('sok'); ok.textContent = t().needconfirm; ok.hidden = false; return; }
      user = d.user; authBox();
    });
  }
  function authBox() {
    labels();
    const box = $('authbox');
    if (!box) return;
    if (!user) { loginCard(box); return; }
    box.className = 'acc-card acc-profile';
    box.innerHTML = `<div class="acc-avatar" aria-hidden="true">${esc(initials(user))}</div>
      <div class="acc-profile-info"><h2>${esc(user.displayName || user.email)}</h2>
      <p>${esc(user.email || '')}</p><p class="acc-statut">${esc(t().signedinas)}</p></div>
      <div class="acc-actions"><a class="authbtn ghost" href="#reglages">${esc(t().settings)}</a></div>`;
    $('community').hidden = false;
    settingsCard();
    loadMine();
  }
  // The settings card is a sibling of the profile card, so it is built here rather
  // than inside the card the profile fills.
  function settingsCard() {
    let card = $('profilesettings');
    if (!user) { if (card) card.remove(); return; }
    if (!card) {
      card = document.createElement('form');
      card.id = 'profilesettings';
      card.className = 'acc-card';
      card.setAttribute('novalidate', '');
      $('authbox').insertAdjacentElement('afterend', card);
    }
    card.innerHTML = `<h2 id="reglages">${esc(t().settings)}</h2>
      <label class="acc-label" for="dname">${esc(t().displayname)}</label>
      <input class="acc-field" id="dname" maxlength="60" value="${esc(user.displayName || '')}" autocomplete="nickname">
      <p class="acc-msg acc-msg-err" id="perr" role="alert" hidden></p>
      <button type="submit" class="authbtn">${esc(t().save)}</button>
      <div class="acc-session"><p>${esc(t().signouttitle)}</p>
      <button type="button" class="authbtn ghost" id="signout">${esc(t().signout)}</button></div>`;
    card.onsubmit = ev => submit(ev, 'perr', async () => {
      const d = await api('/api/auth/profile', { displayName: $('dname').value });
      user = d.user; authBox();
    });
    $('signout').onclick = async () => { await api('/api/auth/signout', {}).catch(() => {}); user = null; authBox(); };
  }
  // Shared submit: disable while sending, human inline error, interruptible
  // (a new submit replaces the old state; nothing locks the page).
  async function submit(ev, errId, fn) {
    ev.preventDefault();
    const form = ev.target, btn = form.querySelector('button[type="submit"]');
    const err = $(errId);
    if (err) { err.hidden = true; err.className = 'acc-msg acc-msg-err'; }
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = t().loading; }
    try { await fn(); }
    catch (e) { if (err) { err.textContent = errText(e.message); err.hidden = false; } }
    finally { if (btn && document.contains(btn)) { btn.disabled = false; btn.textContent = btn.dataset.label; } }
  }
  async function loadMine() {
    try {
      const [c, r] = await Promise.all([api('/api/contributions'), api('/api/reports')]);
      $('mycontribs').innerHTML = c.items.length ? '<div class="mylist">' + c.items.map(i =>
        `<div class="myitem"><p><b>${esc(t()['kind_'+String(i.kind).replace('-','')]||i.kind)}</b> · <span class="badge">${esc(t()['status_'+i.status]||i.status)}</span></p>
         <p>${esc(i.payload && i.payload.message)}</p>
         <p class="src">${esc(String(i.created_at).slice(0, 10))}</p></div>`).join('') + '</div>'
        : `<p class="acc-empty">${esc(t().none)}</p>`;
      $('myreports').innerHTML = r.items.length ? '<div class="mylist">' + r.items.map(i =>
        `<div class="myitem"><p><b>${esc(t()['table_'+String(i.record_table).replace('_','')]||i.record_table)}</b> · <span class="badge">${esc(t()['status_'+i.status]||i.status)}</span></p>
         <p>${esc(i.reason)}</p><p class="src">${esc(String(i.created_at).slice(0, 10))}</p></div>`).join('') + '</div>'
        : `<p class="acc-empty">${esc(t().none)}</p>`;
    } catch (e) { /* lists stay as-is; forms still work */ }
  }
  const cf = $('contribform'), rf = $('reportform');
  document.addEventListener('movocco-signedin', e => { user = e.detail; authBox(); });
  if (cf) cf.onsubmit = async ev => { ev.preventDefault(); if (!(await requireSignIn(cf))) return; submit(ev, 'cerr', async () => {
    const d = await api('/api/contributions', { kind: $('ckind').value, message: $('cmsg').value });
    $('cmsg').value = '';
    const err = $('cerr'); err.className = 'acc-msg acc-msg-ok'; err.textContent = `${t().sent} ${t()['status_'+d.status]||d.status}`; err.hidden = false;
    loadMine();
  }); };
  if (rf) rf.onsubmit = async ev => { ev.preventDefault(); if (!(await requireSignIn(rf))) return; submit(ev, 'rerr', async () => {
    const p = place($('rplace').value), m = mode($('rmode').value);
    const where = `Report wrong data — place: ${p ? p.en + ' (' + p.id + ')' : 'unknown'}; transport: ${m ? m.en + ' (' + m.id + ')' : 'any'}. `;
    const d = await api('/api/contributions', { kind: 'correction', message: where + $('rreason').value.trim() });
    $('rreason').value = '';
    const err = $('rerr'); err.className = 'acc-msg acc-msg-ok'; err.textContent = `${t().sent} ${t()['status_'+d.status]||d.status}`; err.hidden = false;
    loadMine();
  }); };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#lang')) setTimeout(authBox, 0); });
  api('/api/auth/me').then(d => { user = d.user; authBox(); }).catch(() => authBox());
})();

/* ── Plan band ────────────────────────────────────────────────────────────────
   The band holds the search: five modes, and tapping one draws that mode's
   street path on the map. Path geometry comes from routes.js (OSRM street
   routing on OpenStreetMap data, through a corridor we chose), so every line is
   labelled indicative in the interface. Fares keep their own sources. */
const BAND={
  modes:[
    {key:'walk', id:'walk',  col:'#FFFFFF', core:'#FFF7E8', w:3.2, dash:null,  glow:1.0},
    {key:'bus',  id:'alsa',  col:'#F36D3C', core:'#FFD9C4', w:4.8, dash:null,  glow:1.2},
    {key:'petit',id:'petit', col:'#FFB27A', core:'#FFE6D2', w:4.2, dash:[2,1.4], glow:1.0},
    {key:'grand',id:'grand', col:'#E9D9BD', core:'#F6EEDF', w:4.2, dash:[1,1.8], glow:0.85},
    {key:'app',  id:'app',   col:'#9FC0DA', core:'#DCEBF7', w:4.2, dash:null,  glow:1.0}
  ],
  sel:null, map:null, pair:null, raf:0, still:false, built:false
};
const bandReduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function bandGeo(a,b,key){
  const R=window.MOVOCCO_ROUTES; if(!R||!R.pairs) return null;
  let k=a.id+'|'+b.id, rev=false;
  if(!R.pairs[k]){k=b.id+'|'+a.id;rev=true}
  const p=R.pairs[k]; if(!p||!p[key]||!p[key].c) return null;
  const c=p[key].c.map(q=>[q[0],q[1]]);
  return rev?c.reverse():c;
}
function bandFare(key){
  if(key==='walk') return T[lang].free;
  if(key==='petit') return T[lang].metered;
  if(key==='grand') return T[lang].unknown;
  if(key==='app') return T[lang].bandApp;
  const m=mode('alsa');
  if(m&&typeof m.fare==='number') return fmtFare(m.fare);
  const f=m&&m.fareLabel; return f?(typeof f==='string'?f:(f[lang]||f.en)):'';
}
function bandTime(a,b,key){
  if(key!=='walk') return T[lang].timenotpub;
  const R=window.MOVOCCO_ROUTES||{pairs:{}};
  const p=R.pairs[a.id+'|'+b.id]||R.pairs[b.id+'|'+a.id];
  const route=D.routes[[a.id,b.id].sort().join('|')];
  const km=(route&&route.walkKm)||(p&&p.walk&&p.walk.m/1000);
  if(!km) return T[lang].timenotpub;
  return T[lang].bandWalkTime.replace('{m}',Math.round(km/4.5*60));
}
function bandBuildBar(){
  const bar=$('bandbar'); if(!bar) return;
  // The chip fare is language-dependent, so the row is refilled on every update; the
  // handlers are wired once, on the first build.
  bar.innerHTML=BAND.modes.map(m=>{
    const mm=mode(m.id)||{};
    return `<button type="button" class="modebtn" data-mode="${m.key}" aria-pressed="false">
<span class="mbdot" aria-hidden="true" style="--c:${m.col}"></span>
<span class="mbtxt"><b>${esc(mm[lang]||m.id)}</b><span class="mbfare">${esc(bandFare(m.key))}</span></span></button>`}).join('');
  if(BAND.sel) bar.querySelectorAll('.modebtn').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===BAND.sel)));
  if(BAND.built) return;
  BAND.built=true;
  bar.addEventListener('click',e=>{const b=e.target.closest('.modebtn');if(b)bandSelect(b.dataset.mode)});
  bar.addEventListener('keydown',e=>{
    const b=e.target.closest('.modebtn'); if(!b) return;
    const list=[...bar.querySelectorAll('.modebtn')], i=list.indexOf(b);
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();list[(i+(e.key==='ArrowRight'?1:list.length-1))%list.length].focus()}
    if(e.key==='Escape'){e.preventDefault();bandSelect(null)}
  });
  $('bandreset')?.addEventListener('click',()=>bandSelect(null));
}
let _bandLines=null,_bandHead=null;
function bandMapInit(a,b){
  if(BAND.map||BAND.still) return;
  if(!leafletOK()){BAND.still=true;return}
  try{
    const el=$('bandmap'); if(el)el.classList.add('band-leaflet');
    BAND.map=leafletMap('bandmap',{center:[(a.lat+b.lat)/2,(a.lon+b.lon)/2],zoom:13,
      minZoom:13,maxZoom:15,maxBounds:[[30.37,-9.66],[30.46,-9.53]],zoomControl:false});
    osmTiles(BAND.map,()=>{try{BAND.map.remove()}catch(e){}BAND.map=null;BAND.still=true;bandFrame()},
      'tiles/{z}/{x}/{y}.webp',{minZoom:13,maxZoom:15,opacity:.55});
    _bandLines=[
      L.polyline([],{color:'#FFFFFF',weight:26,opacity:.28,lineCap:'round',lineJoin:'round'}).addTo(BAND.map),
      L.polyline([],{color:'#FFFFFF',weight:11,opacity:.6,lineCap:'round',lineJoin:'round'}).addTo(BAND.map),
      L.polyline([],{color:'#FFFFFF',weight:4,opacity:1,lineCap:'round',lineJoin:'round'}).addTo(BAND.map)];
    _bandHead=L.circleMarker([a.lat,a.lon],{radius:6,color:'#FFFFFF',weight:2,fillColor:'#FFFFFF',fillOpacity:1}).addTo(BAND.map);
    bandPins();
    bandFrame();
  }catch(e){BAND.map=null;BAND.still=true}
}
let _bandPins=[];
function bandPins(){
  const [a,b]=BAND.pair||[]; if(!BAND.map||!a||!b) return;
  _bandPins.forEach(m=>m.remove()); _bandPins=[];
  for(const [pt,cls] of [[a,'a'],[b,'b']]){
    const d=document.createElement('div'); d.className='bandpin '+cls; d.textContent=pt[lang];
    _bandPins.push(pinMarker(BAND.map,d,pt.lat,pt.lon));
  }
}
function bandPad(map){
  const w=(map.getContainer()||{}).clientWidth||1000;
  return w<600?[74,74]:[86,86];
}
function bandFrame(){
  const a=BAND.pair&&BAND.pair[0], b=BAND.pair&&BAND.pair[1]; if(!a||!b) return;
  if(BAND.map){BAND.map.invalidateSize();
    BAND.map.fitBounds(llBounds([a,b]),{padding:bandPad(BAND.map),maxZoom:14.2,animate:false})}
  else bandStill(a,b,null);
}
function bandStill(a,b,geo){
  const el=$('bandmap'); if(!el) return;
  const w=el.clientWidth||900,h=el.clientHeight||420;
  const win=stillWindow([a,b],w/h,300);
  const P=(geo||[]).map(c=>stillPx({lon:c[0],lat:c[1]})).map(p=>[((p.x-win.x)/win.w*100).toFixed(2),((p.y-win.y)/win.h*100).toFixed(2)]);
  const pa=stillPx(a),pb=stillPx(b);
  const at=p=>`left:${((p.x-win.x)/win.w*100).toFixed(2)}%;top:${((p.y-win.y)/win.h*100).toFixed(2)}%`;
  el.innerHTML=`<div class="bandstill"><img src="${STILL_MAP.src}" alt="" width="${STILL_MAP.w}" height="${STILL_MAP.h}" style="width:${(STILL_MAP.w/win.w*100).toFixed(2)}%;height:${(STILL_MAP.h/win.h*100).toFixed(2)}%;left:${(-win.x/win.w*100).toFixed(2)}%;top:${(-win.y/win.h*100).toFixed(2)}%">
${P.length>1?`<svg class="bandstill-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${BAND.cur?BAND.cur.col:'#fff'}" stroke-width="0.7" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>`:''}
<span class="bandpin a" style="${at(pa)}">${esc(a[lang])}</span><span class="bandpin b" style="${at(pb)}">${esc(b[lang])}</span>
<span class="bandstill-attr">© OpenStreetMap contributors</span></div>`;
}
function bandSelect(key){
  const bar=$('bandbar'); if(!bar) return;
  bar.querySelectorAll('.modebtn').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===key)));
  const [a,b]=BAND.pair||[]; if(!a||!b) return;
  const note=$('bandnote'), fl=$('bandfloat'), live=$('bandlive'), reset=$('bandreset');
  if(!key){BAND.sel=null;BAND.cur=null;if(fl)fl.hidden=false;
    if(BAND.map&&_bandLines){_bandLines.forEach(l=>l.setLatLngs([]));bandFrame()}
    else bandStill(a,b,null);
    if(note)note.textContent=T[lang].bandOsrm; if(reset)reset.hidden=true; if(live)live.textContent=''; return}
  const m=BAND.modes.find(x=>x.key===key); if(!m) return;
  BAND.sel=key; BAND.cur=m;
  const geo=bandGeo(a,b,key);
  const fare=bandFare(key), time=bandTime(a,b,key);
  if(fl)fl.hidden=true; if(reset)reset.hidden=false;
  if(note)note.textContent=T[lang].bandOsrm+(BAND.still?' '+T[lang].bandStillMap:'')+((key==='petit'||key==='grand'||key==='app')?' '+T[lang].bandSameCar:'');
  const nm=(mode(m.id)||{})[lang]||key;
  if(live)live.textContent=`${T[lang].bandDrawn.replace('{mode}',nm).replace('{fare}',fare).replace('{time}',time)} ${T[lang].bandOsrm}`;
  if(!geo){ if(note)note.textContent=T[lang].bandNoGeo; bandStill(a,b,null); return }
  if(BAND.map) bandDraw(m,geo,a,b); else {bandStill(a,b,geo);}
}
function bandDraw(m,geo,a,b){
  if(!_bandLines) return;
  const dash=m.dash?m.dash.map(x=>x*4).join(' '):null;
  _bandLines[0].setStyle({color:m.col,opacity:.3*m.glow});
  _bandLines[1].setStyle({color:m.col,opacity:.6*m.glow});
  _bandLines[2].setStyle({color:m.core,weight:m.w,dashArray:dash});
  if(_bandHead)_bandHead.setStyle({color:m.core,fillColor:m.core});
  const ll=geo.map(c=>[c[1],c[0]]);
  const n=ll.length, reduced=bandReduced();
  cancelAnimationFrame(BAND.raf);
  const paint=(k)=>{
    const slice=ll.slice(0,Math.max(2,k));
    _bandLines.forEach(l=>l.setLatLngs(slice));
    const head=slice[slice.length-1];
    if(_bandHead)_bandHead.setLatLng(head);
    return head;
  };
  if(reduced){ paint(n);
    BAND.map.invalidateSize();
    BAND.map.fitBounds(L.latLngBounds(ll),{padding:bandPad(BAND.map),maxZoom:14.6,animate:false}); return }
  const zoom=Math.min(Math.max(BAND.map.getZoom(),14.8),14.9);
  BAND.map.setView(ll[0],zoom,{animate:false});
  const t0=performance.now(), dur=1500;
  const step=(t)=>{
    const p=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-p,2.2);
    const k=Math.max(2,Math.round(e*(n-1))+1);
    const head=paint(k);
    BAND.map.panTo(head,{animate:false});
    if(p<1){BAND.raf=requestAnimationFrame(step)}
    else{
      setTimeout(()=>{BAND.map.invalidateSize();
        BAND.map.fitBounds(L.latLngBounds(ll),{padding:bandPad(BAND.map),maxZoom:14.6})},260);
    }
  };
  BAND.raf=requestAnimationFrame(step);
}
function bandUpdateImpl(a,b){
  if(!$('planband')) return;
  BAND.pair=[a,b];
  bandBuildBar();
  // The prompt names the journey, not just the state: the two places and the one action.
  const _fl=$('bandfloat');
  if(_fl) _fl.textContent=T[lang].bandPromptTpl.replace('{a}',a[lang]).replace('{b}',b[lang]);
  const _reg=$('bandmap');
  if(_reg) _reg.setAttribute('aria-label',T[lang].bandAriaTpl.replace('{a}',a[lang]).replace('{b}',b[lang]));
  const _grp=$('bandbar'); if(_grp) _grp.setAttribute('aria-label',T[lang].bandKicker);
  const _rst=$('bandreset'); if(_rst) _rst.textContent=T[lang].bandReset;
  bandMapInit(a,b);
  if(BAND.map)_bandPins.forEach(m=>m.remove()); _bandPins=[];
  bandPins();
  if(BAND.map){ BAND.map.invalidateSize(); bandFrame(); }
  else bandStill(a,b,null);
  bandSelect(null);
}

// The page boots before this block is evaluated, so a first call queues the pair.
function bandUpdate(a,b){
  if(!window.__bandReady){(window.__bandQueue=window.__bandQueue||[]).push([a,b]);return}
  window.__bandUpdate(a,b);
}
window.__bandUpdate=bandUpdateImpl;window.__bandReady=true;
(window.__bandQueue||[]).forEach(p=>bandUpdate(p[0],p[1]));window.__bandQueue=[];

// Hero phone cycle is CSS-driven (pages.css phCycle) - no JS timer.

// Arrival cards straighten when scrolled into view (reference design).
(function(){var c=document.querySelectorAll('.arr-card');if(!c.length)return;if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){c.forEach(function(e){e.classList.add('in')});return}var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.6});c.forEach(function(e){o.observe(e)})})();

/* How it works: step in view drives sticky phone + progress */
(function(){var steps=document.querySelectorAll('.how-step');if(!steps.length)return;
var screens=document.querySelectorAll('.how-phone .ph-screen');
var fill=document.querySelector('.how-progress i');
function set(i){steps.forEach(function(s,j){s.classList.toggle('active',j===i)});
 screens.forEach(function(s,j){s.classList.toggle('on',j===i)});
 if(fill)fill.style.height=((i+1)/steps.length*100)+'%';}
set(0);
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(+e.target.dataset.step)})},{rootMargin:'-45% 0px -45% 0px'});
steps.forEach(function(s){io.observe(s)});})();

/* Local wisdom: phrase flip + arch parallax */
(function(){document.querySelectorAll('.wisdom .flip').forEach(function(b){b.addEventListener('click',function(){var f=b.classList.toggle('flipped');b.setAttribute('aria-pressed',f)})});
var sec=document.querySelector('.wisdom');if(!sec||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var i1=sec.querySelector('.wis-img1'),i2=sec.querySelector('.wis-img2'),tick=false;
function upd(){tick=false;var r=sec.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));
if(i1)i1.style.transform='translateY('+((.5-p)*120)+'px)';if(i2)i2.style.transform='translateY('+((.5-p)*200)+'px)';}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd();})();

/* Plan page: function steps, active step + sticky progress (no phone) */
(function(){var steps=document.querySelectorAll('.plan-step');if(!steps.length)return;
var nav=document.querySelectorAll('[data-plan-nav]');var fill=document.querySelector('.plan-flow-progress i');
function set(i){steps.forEach(function(s,j){s.classList.toggle('active',j===i)});nav.forEach(function(s,j){s.classList.toggle('active',j===i)});if(fill)fill.style.height=((i+1)/steps.length*100)+'%';}
set(0);if(!('IntersectionObserver' in window)){steps.forEach(function(s){s.classList.add('active')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(+e.target.dataset.planStep)})},{rootMargin:'-45% 0px -45% 0px'});
steps.forEach(function(s){io.observe(s)});})();
