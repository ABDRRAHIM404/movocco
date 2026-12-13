// Verified data only. Sources + checked dates shown in UI. No invented fares/times.
window.MOVOCCO={
checked:"2026-12-13",
places:[
{id:"talborjt",en:"Talborjt",fr:"Talborjt",lat:30.419,lon:-9.598,kind:"District"},
{id:"corniche",en:"Agadir Corniche / Beach",fr:"Corniche / Plage d'Agadir",lat:30.420,lon:-9.610,kind:"Beach"},
{id:"souk",en:"Souk El Had",fr:"Souk El Had",lat:30.413,lon:-9.580,kind:"Market",amalway:"Souk El Had"},
{id:"marina",en:"Marina / Le Port",fr:"Marina / Le Port",lat:30.425,lon:-9.615,kind:"Marina",amalway:"Port"},
{id:"oufella",en:"Agadir Oufella Kasbah",fr:"Kasbah Agadir Oufella",lat:30.429,lon:-9.622,kind:"Landmark"},
{id:"salam",en:"Hay Essalam / Salam",fr:"Hay Essalam / Salam",lat:30.405,lon:-9.560,kind:"District",amalway:"Salam"},
{id:"founty",en:"Cité Founty",fr:"Cité Founty",lat:30.400,lon:-9.590,kind:"District"},
{id:"gare",en:"Agadir Bus Station",fr:"Gare routière d'Agadir",lat:30.407,lon:-9.575,kind:"Station"},
{id:"airport",en:"Agadir Al Massira Airport",fr:"Aéroport Agadir Al Massira",lat:30.325,lon:-9.413,kind:"Airport",outside:true},
{id:"elhajeb",en:"El Hajeb (Tikiouine) — Amalway terminus",fr:"El Hajeb (Tikiouine) — terminus Amalway",lat:30.353,lon:-9.515,kind:"Station",amalway:"El Hajeb",outside:true}
],
amalwayStations:["Port","La Marina","Mohammed V","Wilaya","Place Al Amal","Rue de la Foire","Al Inbiaat","La Résistance","Abattoirs","Al Kamra","Hay El Hassani","Souk El Had","Amsernate","Al Massira","Al Fidiya","Hassan I","Dakhla","Place Al Ouid","Salam","Facultés","Al Houda","L'Avenue","Ajdir","Place Argan","Ahl Souss","Tassila","Targa","Sidi Fares","Azghar","Assaka","Souiri","Souk Lakhmis","Azzaitoune","El Hajeb"],
modes:[
{id:"walk",icon:"🚶",en:"Walking",fr:"À pied",fare:0,fareLabel:{en:"Free",fr:"Gratuit"},source:"Distance estimate from approximate place coordinates",checked:"2026-12-13"},
{id:"alsa",icon:"🚌",en:"Alsa city bus",fr:"Bus urbain Alsa",fare:5,fareLabel:{en:"5 DH inside Agadir",fr:"5 DH dans Agadir"},source:"Locally checked ground report, Dec 2026. alsa.ma tariff table is stale (pre-January prices) — not printed as current.",checked:"2026-12-13"},
{id:"amalway",icon:"🚊",en:"Amalway Trambus",fr:"Trambus Amalway",fare:5,fareLabel:{en:"5 DH · every 10 min from 06:00 · 34 stations",fr:"5 DH · toutes les 10 min dès 06h00 · 34 stations"},source:"Operator beta.amalway.ma, read 2026-12-13. Station names third-party (Wikipedia table), coordinates not published.",checked:"2026-12-13"},
{id:"petit",icon:"🚕",en:"Petit taxi",fr:"Petit taxi",fare:null,fareLabel:{en:"Meter / agree before — no verified fixed fare",fr:"Compteur / convenir avant — pas de tarif fixe vérifié"},source:"No verified published fare in our data yet. Unverified — do not rely on a guessed price.",checked:"2026-12-13"},
{id:"app",icon:"📱",en:"inDrive / Uber",fr:"inDrive / Uber",fare:null,fareLabel:{en:"Price shown in app — no published rate",fr:"Prix affiché dans l'app — pas de tarif publié"},source:"Neither publishes start/per-km rate for Agadir (checked 2026-12-13). inDrive = bidding; Uber = time+distance.",checked:"2026-12-13"},
{id:"airport",icon:"✈️",en:"Airport shuttle (Alsa L-AE)",fr:"Navette aéroport (Alsa L-AE)",fare:50,fareLabel:{en:"50 DH single · 80 DH return",fr:"50 DH aller · 80 DH aller-retour"},source:"alsa.ma/navette-aeroport, read 2026-12-13",checked:"2026-12-13"}
],
trips:[
{en:"Airport → City centre",fr:"Aéroport → Centre-ville",note:{en:"Shuttle 50 DH is the verified cheap option. App/taxi price in app / agree first.",fr:"Navette 50 DH: option économique vérifiée."}},
{en:"Marina → Souk El Had",fr:"Marina → Souk El Had",note:{en:"Amalway Port → Souk El Had, 5 DH, every 10 min.",fr:"Amalway Port → Souk El Had, 5 DH, toutes les 10 min."}},
{en:"Corniche → Kasbah Oufella",fr:"Corniche → Kasbah Oufella",note:{en:"Short but uphill. Walking free; taxi fare unverified.",fr:"Court mais en montée. À pied gratuit; taxi non vérifié."}},
{en:"Souk El Had → El Hajeb",fr:"Souk El Had → El Hajeb",note:{en:"Amalway whole line direction El Hajeb, 5 DH, ~45 min end-to-end (launch figure).",fr:"Amalway direction El Hajeb, 5 DH, ~45 min bout à bout."}}
]};
