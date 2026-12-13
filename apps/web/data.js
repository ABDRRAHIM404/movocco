// Verified data only (content pack v1 summary, DevSquad #building 325/327, 2026-12-13).
// Bus rows exist ONLY where a named line supports the pair. No generic inside-inside Alsa row.
// price_published = alsa.ma printed fare, predates January revision = STALE, never shown as current.
// price_current 5 DH = local ground check 13 Dec 2026, not a published tariff. Unknown stays null.
window.MOVOCCO={
checked:"2026-12-13",
// q = Google Maps place-name query (central map). No invented/approximate coordinates are
// used for pins, distances or walking thresholds — pack straight-line km only, labelled.
places:[
{id:"talborjt",en:"Talborjt (city centre)",fr:"Talborjt (centre-ville)",q:"Talborjt, Agadir, Morocco",kind:"Centre"},
{id:"corniche",en:"Agadir Corniche / Beach",fr:"Corniche / Plage d'Agadir",q:"Agadir Corniche Beach, Morocco",kind:"Beach"},
{id:"souk",en:"Souk El Had",fr:"Souk El Had",q:"Souk El Had, Agadir, Morocco",kind:"Market",amalway:"Souk El Had"},
{id:"marina",en:"Marina / Le Port",fr:"Marina / Le Port",q:"Agadir Marina, Morocco",kind:"Marina",amalway:"Port"},
{id:"oufella",en:"Agadir Oufella Kasbah",fr:"Kasbah Agadir Oufella",q:"Agadir Oufella Kasbah, Morocco",kind:"Landmark"},
{id:"gare",en:"Agadir Bus Station",fr:"Gare routière d'Agadir",q:"Gare Routière Agadir, Morocco",kind:"Station"},
{id:"taghazout",en:"Taghazout",fr:"Taghazout",q:"Taghazout, Morocco",kind:"Village",outside:true},
{id:"crocoparc",en:"Crocoparc",fr:"Crocoparc",q:"Crocoparc Agadir, Morocco",kind:"Attraction",outside:true},
{id:"airport",en:"Agadir Al Massira Airport",fr:"Aéroport Agadir Al Massira",q:"Agadir Al Massira Airport, Morocco",kind:"Airport",outside:true},
{id:"elhajeb",en:"El Hajeb (Tikiouine) — Amalway terminus",fr:"El Hajeb (Tikiouine) — terminus Amalway",q:"El Hajeb Tikiouine Agadir, Morocco",kind:"Station",amalway:"El Hajeb",outside:true}
],
amalwayStations:["Port","La Marina","Mohammed V","Wilaya","Place Al Amal","Rue de la Foire","Al Inbiaat","La Résistance","Abattoirs","Al Kamra","Hay El Hassani","Souk El Had","Amsernate","Al Massira","Al Fidiya","Hassan I","Dakhla","Place Al Ouid","Salam","Facultés","Al Houda","L'Avenue","Ajdir","Place Argan","Ahl Souss","Tassila","Targa","Sidi Fares","Azghar","Assaka","Souiri","Souk Lakhmis","Azzaitoune","El Hajeb"],
modes:[
{id:"walk",icon:"🚶",en:"Walking",fr:"À pied",fare:0,fareLabel:{en:"Free",fr:"Gratuit"},source:"Pack straight-line distance; time is an estimate at 4.5 km/h, not a measured route.",checked:"2026-12-13"},
{id:"alsa",icon:"🚌",en:"Alsa city bus",fr:"Bus urbain Alsa",fare:5,fareLabel:{en:"5 DH inside Agadir (ground-checked)",fr:"5 DH dans Agadir (vérifié sur le terrain)"},source:"Ground check 13 Dec 2026. alsa.ma printed fares predate the January revision — stale, not current.",checked:"2026-12-13"},
{id:"amalway",icon:"🚊",en:"Amalway Trambus",fr:"Trambus Amalway",fare:5,fareLabel:{en:"5 DH · every 10 min from 06:00 · 34 stations",fr:"5 DH · toutes les 10 min dès 06h00 · 34 stations"},source:"Operator beta.amalway.ma, read 2026-12-13. Station names third-party; segment times not published (whole-line ~45 min is a launch figure, not a segment time). Al Houda→Place Argane segment unverified.",checked:"2026-12-13"},
{id:"airport",icon:"✈️",en:"Airport shuttle (Alsa L-AE)",fr:"Navette aéroport (Alsa L-AE)",fare:50,fareLabel:{en:"50 DH single · 80 DH return · ~50 min published",fr:"50 DH aller · 80 DH aller-retour · ~50 min publié"},source:"alsa.ma/navette-aeroport + content pack v1, read 2026-12-13. Terminus P.E. Vallée des oiseaux, not the centre.",checked:"2026-12-13"},
{id:"petit",icon:"🚕",en:"Petit taxi",fr:"Petit taxi",fare:null,fareLabel:{en:"Fare unknown — meter / agree before, no verified fixed fare",fr:"Tarif inconnu — compteur / convenir avant, pas de tarif fixe vérifié"},source:"No verified published fare in our data. Unknown — do not rely on a guessed price.",checked:"2026-12-13"},
{id:"grand",icon:"🚐",en:"Grand taxi (shared / private)",fr:"Grand taxi (partagé / privé)",fare:null,fareLabel:{en:"Fare unknown — no verified price in our data yet",fr:"Tarif inconnu — pas de prix vérifié dans nos données"},source:"Content pack v1: grand taxi fare not published in sources we hold. Unknown, not estimated.",checked:"2026-12-13"},
{id:"app",icon:"📱",en:"inDrive / Uber",fr:"inDrive / Uber",fare:null,fareLabel:{en:"Price shown in app — no published rate for Agadir",fr:"Prix affiché dans l'app — pas de tarif publié pour Agadir"},source:"Neither operator publishes a start, per-km or per-minute rate for Agadir (checked 2026-12-13). inDrive = bidding, cash; Uber quotes in app. No pricing model claimed.",checked:"2026-12-13"},
{id:"rental",icon:"🚗",en:"Car rental",fr:"Location de voiture",fare:null,fareLabel:{en:"Price unknown — no verified price in our data yet",fr:"Prix inconnu — pas de prix vérifié dans nos données"},source:"Content pack v1: no rental price sourced yet. No company named (neutral).",checked:"2026-12-13"},
{id:"scooter",icon:"🛵",en:"Scooter rental / transfers",fr:"Location scooter / transferts",fare:null,fareLabel:{en:"Price unknown — no verified price in our data yet",fr:"Prix inconnu — pas de prix vérifié dans nos données"},source:"Content pack v1: scooter/transfer prices not sourced yet. No company named (neutral).",checked:"2026-12-13"}
],
// Supported routes only (content pack v1). Key = sorted place ids. walkKm = pack straight-line km.
routes:{
"airport|talborjt":{options:[{mode:"airport",fare:50,note:{en:"L-AE Al Massira → P.E. Vallée des oiseaux (12 stops, 20.9 km straight-line). Terminus is NOT the centre: ~1.5 km still to Talborjt on foot/taxi.",fr:"L-AE Al Massira → P.E. Vallée des oiseaux (12 arrêts, 20,9 km à vol d'oiseau). Le terminus n'est PAS le centre : ~1,5 km restants vers Talborjt à pied/taxi."},time:{en:"~50 min published (shuttle leg)",fr:"~50 min publié (navette)"}}]},
"marina|talborjt":{walkKm:1.96,note:{en:"No direct bus Talborjt→Marina (only L12 from Gare Routière, 4.9 km round the bay — walking is shorter), so no bus row is shown.",fr:"Pas de bus direct Talborjt→Marina (seul le L12 depuis la Gare Routière, 4,9 km par la baie), donc aucune ligne bus affichée."},options:[]},
"souk|talborjt":{walkKm:2.0,options:[{mode:"alsa",fare:5,note:{en:"Five Alsa lines serve Souk El Had (1.9–2.2 km straight-line). L26 published 06:30–21:00, every 30 min. Other timetables not published.",fr:"Cinq lignes Alsa desservent Souk El Had (1,9–2,2 km à vol d'oiseau). L26 publié 06h30–21h00, toutes les 30 min. Autres horaires non publiés."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"oufella|talborjt":{options:[{mode:"alsa",fare:5,note:{en:"L24 one-stop shuttle from Pied Oufela (0.76 km, published fare 4.00 DH = stale pre-January; current ground-checked city fare 5 DH). Reach Pied Oufela on foot (~2.1 km) or by taxi.",fr:"L24 navette un arrêt depuis Pied Oufela (0,76 km, tarif publié 4,00 DH = périmé avant janvier ; tarif actuel vérifié 5 DH). Pied Oufela à pied (~2,1 km) ou en taxi."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"corniche|oufella":{options:[{mode:"alsa",fare:5,note:{en:"No direct bus Corniche→Kasbah (Corniche: L8/L31/L32/L33/L98; Kasbah: L24 only). Walk/taxi to Pied Oufela, then L24 one stop up (published 4.00 DH stale; current 5 DH).",fr:"Pas de bus direct Corniche→Kasbah (Corniche : L8/L31/L32/L33/L98 ; Kasbah : L24 seul). À pied/taxi jusqu'à Pied Oufela, puis L24 un arrêt (publié 4,00 DH périmé ; actuel 5 DH)."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"taghazout|talborjt":{options:[{mode:"alsa",fare:null,fareLabel:{en:"Zone fare published 5.50–7.50 DH — STALE (pre-January), current fare unknown",fr:"Tarif de zone publié 5,50–7,50 DH — PÉRIMÉ (avant janvier), tarif actuel inconnu"},note:{en:"L32/L33 from Anezi V, 16.3 km straight-line, 20 stops. Outside Agadir boundary — the 5 DH city fare does not apply.",fr:"L32/L33 depuis Anezi V, 16,3 km à vol d'oiseau, 20 arrêts. Hors limite d'Agadir — le tarif urbain 5 DH ne s'applique pas."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"crocoparc|talborjt":{options:[{mode:"alsa",fare:null,fareLabel:{en:"Fare unknown — no fare published at all for L34",fr:"Tarif inconnu — aucun tarif publié pour le L34"},note:{en:"L34 from Rn1 Souk Tikiouine V (2.3 km segment in pack), every 10 min published. Fare unpublished — ask before boarding, do not assume 5 DH.",fr:"L34 depuis Rn1 Souk Tikiouine V (segment 2,3 km), toutes les 10 min publié. Tarif non publié — demandez avant de monter, ne supposez pas 5 DH."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"gare|talborjt":{walkKm:2.9,options:[{mode:"alsa",fare:5,note:{en:"L2, 2.9 km straight-line.",fr:"L2, 2,9 km à vol d'oiseau."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"corniche|talborjt":{walkKm:1.2,options:[{mode:"alsa",fare:5,note:{en:"L8/L98, 1.0 km straight-line — or walk 1.2 km.",fr:"L8/L98, 1,0 km à vol d'oiseau — ou 1,2 km à pied."},time:{en:"Time not published",fr:"Temps non publié"}}]},
"marina|souk":{options:[{mode:"amalway",fare:5,note:{en:"Amalway Port → Souk El Had. No direct Alsa bus: Marina is L12 only (Marina–Aït Melloul round the bay, never reaches Souk El Had).",fr:"Amalway Port → Souk El Had. Pas de bus Alsa direct : Marina = L12 seul (Marina–Aït Melloul par la baie, n'atteint jamais Souk El Had)."},time:{en:"Segment time not published",fr:"Temps de segment non publié"}}]},
"elhajeb|souk":{options:[{mode:"amalway",fare:5,note:{en:"Amalway Souk El Had → El Hajeb. Segment time NOT published — ~45 min is the operator's whole-line (Port→El Hajeb) launch figure, not this segment.",fr:"Amalway Souk El Had → El Hajeb. Temps de segment NON publié — ~45 min est le chiffre de lancement de la ligne entière (Port→El Hajeb), pas ce segment."},time:{en:"Segment time not published",fr:"Temps de segment non publié"}}]},
"elhajeb|marina":{options:[{mode:"amalway",fare:5,note:{en:"Amalway whole line Port → El Hajeb, 34 stations. ~45 min is the operator launch figure for the whole line.",fr:"Amalway ligne entière Port → El Hajeb, 34 stations. ~45 min = chiffre de lancement opérateur pour la ligne entière."},time:{en:"~45 min whole line (launch figure)",fr:"~45 min ligne entière (lancement)"}}]}
},
trips:[
{from:"airport",to:"talborjt",en:"Airport → City centre",fr:"Aéroport → Centre-ville",note:{en:"L-AE shuttle 50 DH single / 80 return to P.E. Vallée des oiseaux, then ~1.5 km to Talborjt.",fr:"Navette L-AE 50 DH aller / 80 aller-retour jusqu'à P.E. Vallée des oiseaux, puis ~1,5 km vers Talborjt."}},
{from:"talborjt",to:"marina",en:"Centre → Marina",fr:"Centre → Marina",note:{en:"No direct bus. Walk 1.96 km straight-line, or L12 from Gare Routière round the bay.",fr:"Pas de bus direct. 1,96 km à pied à vol d'oiseau, ou L12 depuis la Gare Routière par la baie."}},
{from:"talborjt",to:"souk",en:"Centre → Souk El Had",fr:"Centre → Souk El Had",note:{en:"Five Alsa lines, 5 DH ground-checked. L26 every 30 min published.",fr:"Cinq lignes Alsa, 5 DH vérifié. L26 toutes les 30 min publié."}},
{from:"talborjt",to:"oufella",en:"Centre → Kasbah Oufella",fr:"Centre → Kasbah Oufella",note:{en:"Walk/taxi to Pied Oufela, then L24 one stop. Published 4.00 DH stale; current 5 DH.",fr:"À pied/taxi jusqu'à Pied Oufela, puis L24 un arrêt. Publié 4,00 DH périmé ; actuel 5 DH."}},
{from:"talborjt",to:"taghazout",en:"Centre → Taghazout",fr:"Centre → Taghazout",note:{en:"L32/L33 from Anezi V. Zone fare published 5.50–7.50 DH stale — current unknown, 5 DH city fare does not apply.",fr:"L32/L33 depuis Anezi V. Zone publiée 5,50–7,50 DH périmée — actuel inconnu, le 5 DH urbain ne s'applique pas."}},
{from:"talborjt",to:"crocoparc",en:"Centre → Crocoparc",fr:"Centre → Crocoparc",note:{en:"L34 from Rn1 Souk Tikiouine V, every 10 min published, fare not published at all.",fr:"L34 depuis Rn1 Souk Tikiouine V, toutes les 10 min publié, tarif non publié."}},
{from:"talborjt",to:"gare",en:"Centre → Bus station",fr:"Centre → Gare routière",note:{en:"L2, 2.9 km, 5 DH ground-checked.",fr:"L2, 2,9 km, 5 DH vérifié."}},
{from:"talborjt",to:"corniche",en:"Centre → Corniche",fr:"Centre → Corniche",note:{en:"L8/L98 1.0 km, 5 DH — or walk 1.2 km free.",fr:"L8/L98 1,0 km, 5 DH — ou 1,2 km à pied gratuit."}}
],
prices:[
{en:"Alsa bus inside Agadir — 5 DH",fr:"Bus Alsa dans Agadir — 5 DH",note:{en:"Current: local ground check 13 Dec 2026 (not a published tariff). alsa.ma printed fares predate January revision = stale.",fr:"Actuel : vérifié sur le terrain 13 déc. 2026 (pas un tarif publié). Tarifs imprimés alsa.ma antérieurs à janvier = périmés."}},
{en:"Amalway Trambus — 5 DH",fr:"Trambus Amalway — 5 DH",note:{en:"Operator beta.amalway.ma, checked 2026-12-13. Every 10 min from 06:00, 34 stations.",fr:"Opérateur beta.amalway.ma, vérifié 2026-12-13. Toutes les 10 min dès 06h00, 34 stations."}},
{en:"Airport shuttle L-AE — 50 DH single / 80 DH return",fr:"Navette aéroport L-AE — 50 DH aller / 80 DH aller-retour",note:{en:"alsa.ma/navette-aeroport, checked 2026-12-13. Terminus P.E. Vallée des oiseaux (+~1.5 km to Talborjt).",fr:"alsa.ma/navette-aeroport, vérifié 2026-12-13. Terminus P.E. Vallée des oiseaux (+~1,5 km vers Talborjt)."}},
{en:"Taghazout zone fare — published 5.50–7.50 DH (STALE)",fr:"Zone Taghazout — publié 5,50–7,50 DH (PÉRIMÉ)",note:{en:"alsa.ma printed zone matrix, pre-January. Current fare unknown — do not pay/quote as current.",fr:"Matrice de zone imprimée alsa.ma, avant janvier. Tarif actuel inconnu."}},
{en:"Tamri zone fare — published 9.00 DH (STALE)",fr:"Zone Tamri — publié 9,00 DH (PÉRIMÉ)",note:{en:"alsa.ma printed zone matrix, pre-January. Current fare unknown.",fr:"Matrice de zone imprimée alsa.ma, avant janvier. Tarif actuel inconnu."}},
{en:"Kasbah L24 — published 4.00 DH (STALE), current 5 DH",fr:"Kasbah L24 — publié 4,00 DH (PÉRIMÉ), actuel 5 DH",note:{en:"Printed fare pre-January; 5 DH is the ground-checked city fare.",fr:"Tarif imprimé avant janvier ; 5 DH = tarif urbain vérifié."}},
{en:"Crocoparc L34 — fare not published",fr:"Crocoparc L34 — tarif non publié",note:{en:"No fare published at all in pack sources. Unknown, never guessed.",fr:"Aucun tarif publié dans les sources. Inconnu, jamais deviné."}},
{en:"Petit taxi / grand taxi / car rental / scooter / transfers — unknown",fr:"Petit taxi / grand taxi / location / scooter / transferts — inconnu",note:{en:"No verified price in our data yet. Agree/ask before, check app for ride apps.",fr:"Pas de prix vérifié. Convenez avant, vérifiez l'app pour les applis."}}
],
phrases:[
{fr:"Bonjour, où est l'arrêt de bus le plus proche ?",en:"Hello, where is the nearest bus stop?"},
{fr:"Ce bus va-t-il à Souk El Had ?",en:"Does this bus go to Souk El Had?"},
{fr:"Un ticket, s'il vous plaît. Combien ça coûte ?",en:"One ticket, please. How much is it?"},
{fr:"Pouvez-vous mettre le compteur, s'il vous plaît ?",en:"Can you turn on the meter, please?"},
{fr:"Combien pour aller à la Marina ?",en:"How much to go to the Marina?"},
{fr:"Arrêtez-vous ici, s'il vous plaît.",en:"Please stop here."},
{fr:"Où puis-je prendre la navette pour l'aéroport ?",en:"Where can I catch the airport shuttle?"},
{fr:"Merci beaucoup, au revoir !",en:"Thank you very much, goodbye!"}
]};
// Compatibility for concurrent backend (server.js): derived, no extra data invented.
window.MOVOCCO.priceRows=window.MOVOCCO.prices;
window.MOVOCCO.busRoutes=Object.entries(window.MOVOCCO.routes).flatMap(([k,r])=>{const[a,b]=k.split('|');return r.options.filter(o=>o.mode==='alsa').map(o=>({a,b,fare:o.fare,line:o.note.en.split('.')[0],note:o.note}))});
