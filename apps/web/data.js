// Verified data only (content pack v1, Instinct Task #14, 2026-12-13).
// price_published = alsa.ma printed fare, predates Jan 2026 revision (stale).
// price_current 5 DH inside Agadir = Abderrahim ground check 2026-12-13, not a published tariff.
// Unpublished fare = null with reason, never a guessed number. No invented schedules/prices/coordinates.
// Place pins are approximate (known offsets vs dataset stops); distances are straight-line estimates.
window.MOVOCCO={
checked:"2026-12-13",
places:[
{id:"talborjt",en:"Talborjt (centre)",fr:"Talborjt (centre)",lat:30.419,lon:-9.598,kind:"District"},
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
// Bus rows ONLY where the verified dataset shows a line serving both ends (Instinct review #327.1).
busRoutes:[
{a:"talborjt",b:"souk",line:"Alsa — five lines serve Souk El Had (incl. L26)",fare:5,time:null,
 note:{en:"1.9–2.2 km. L26 published 06:30–21:00, every 30 min. Other lines: timetable not published.",fr:"1,9–2,2 km. L26 publié 06h30–21h00, toutes les 30 min. Autres lignes: horaires non publiés."}},
{a:"talborjt",b:"gare",line:"Alsa L2",fare:5,time:null,
 note:{en:"2.9 km straight-line (dataset). Timetable not published.",fr:"2,9 km à vol d'oiseau (données). Horaires non publiés."}},
{a:"talborjt",b:"corniche",line:"Alsa L8 / L98",fare:5,time:null,
 note:{en:"About 1.0 km by bus, or a 1.2 km walk. Timetable not published.",fr:"Environ 1,0 km en bus, ou 1,2 km à pied. Horaires non publiés."}},
{a:"gare",b:"marina",line:"Alsa L12",fare:5,time:null,
 note:{en:"L12 runs Marina–Aït Melloul around the bay (4.9 km from Gare Routière). No direct Talborjt–Marina bus exists.",fr:"La L12 relie Marina à Aït Melloul par la baie (4,9 km depuis la Gare Routière). Aucun bus direct Talborjt–Marina."}},
{a:"corniche",b:"oufella",line:"Alsa L24 (partial — no direct bus)",fare:5,partial:true,time:null,
 note:{en:"No direct bus. Walk or taxi to Pied Oufela, then L24 one stop (0.76 km) to the Kasbah. L24 printed fare 4.00 DH predates the January revision; current city fare 5 DH is a ground check, not a tariff. Access to Pied Oufela is extra / on foot.",fr:"Aucun bus direct. À pied ou en taxi jusqu'à Pied Oufela, puis L24 un arrêt (0,76 km) jusqu'à la Kasbah. Tarif imprimé L24: 4,00 DH, antérieur à la révision de janvier; 5 DH actuel = vérification terrain, pas un tarif publié. Accès à Pied Oufela en plus / à pied."}},
{a:"talborjt",b:"oufella",line:"Alsa L24 (partial — no direct bus)",fare:5,partial:true,time:null,
 note:{en:"No direct bus. Reach Pied Oufela on foot (about 2.1 km) or by taxi, then L24 one stop to the Kasbah. Printed 4.00 DH is pre-January; 5 DH current is ground-checked.",fr:"Aucun bus direct. Pied Oufela à pied (environ 2,1 km) ou en taxi, puis L24 un arrêt jusqu'à la Kasbah. 4,00 DH imprimé = avant janvier; 5 DH actuel vérifié sur le terrain."}}
],
modes:[
{id:"walk",icon:"🚶",en:"Walking",fr:"À pied",fare:0,fareLabel:{en:"Free",fr:"Gratuit"},source:"Straight-line distance from approximate pins; time estimated at 4.5 km/h and labelled estimate.",checked:"2026-12-13"},
{id:"alsa",icon:"🚌",en:"Alsa city bus",fr:"Bus urbain Alsa",fare:5,fareLabel:{en:"5 DH inside Agadir (ground-checked)",fr:"5 DH dans Agadir (vérifié sur le terrain)"},source:"Ground check 2026-12-13, not a published tariff. alsa.ma printed fares predate the January 2026 revision — stale, not current. Timetables published for only 5 lines (L26, L27, L34, L72, L73).",checked:"2026-12-13"},
{id:"amalway",icon:"🚊",en:"Amalway Trambus",fr:"Trambus Amalway",fare:5,fareLabel:{en:"5 DH · every 10 min from 06:00 · 34 stations",fr:"5 DH · toutes les 10 min dès 06h00 · 34 stations"},source:"Operator beta.amalway.ma, read 2026-12-13. Station names third-party (Wikipedia table), coordinates not published. Segment times not published — the ~45 min figure is the operator's whole-line launch figure, not a per-segment time.",checked:"2026-12-13"},
{id:"petit",icon:"🚕",en:"Petit taxi",fr:"Petit taxi",fare:null,fareLabel:{en:"Meter / agree before — no verified fixed fare",fr:"Compteur / convenir avant — pas de tarif fixe vérifié"},source:"No published fare in the verified dataset. Unverified — do not rely on a guessed price.",checked:"2026-12-13"},
{id:"grand",icon:"🚐",en:"Grand taxi (shared / private)",fr:"Grand taxi (partagé / privé)",fare:null,fareLabel:{en:"No verified fare — agree before boarding",fr:"Pas de tarif vérifié — convenir avant de monter"},source:"No published fare in the verified dataset (content pack v1).",checked:"2026-12-13"},
{id:"app",icon:"📱",en:"inDrive / Uber",fr:"inDrive / Uber",fare:null,fareLabel:{en:"Price shown in app — no published rate",fr:"Prix affiché dans l'app — pas de tarif publié"},source:"Neither publishes a start/per-km rate for Agadir (checked 2026-12-13). inDrive is a bidding marketplace; Uber publishes no Agadir pricing model.",checked:"2026-12-13"},
{id:"airport",icon:"✈️",en:"Airport shuttle (Alsa L-AE)",fr:"Navette aéroport (Alsa L-AE)",fare:50,fareLabel:{en:"50 DH single · 80 DH return · 50 min published",fr:"50 DH aller · 80 DH aller-retour · 50 min publié"},source:"alsa.ma/navette-aeroport, read 2026-12-13. City terminus is P.E. Vallée des oiseaux — still about 1.5 km to Talborjt.",checked:"2026-12-13"},
{id:"rental",icon:"🚗",en:"Car rental",fr:"Location de voiture",fare:null,fareLabel:{en:"No verified price — compare locally",fr:"Pas de prix vérifié — comparer sur place"},source:"No verified price in the dataset. Movocco names no rental company (neutral).",checked:"2026-12-13"},
{id:"scooter",icon:"🛵",en:"Scooter / transfers",fr:"Scooter / transferts",fare:null,fareLabel:{en:"No verified price",fr:"Pas de prix vérifié"},source:"No verified price in the dataset. Movocco names no transfer company (neutral).",checked:"2026-12-13"}
],
trips:[
{en:"Airport → City centre",fr:"Aéroport → Centre-ville",note:{en:"L-AE shuttle: Al Massira → P.E. Vallée des oiseaux, 12 stops, 20.9 km, 50 DH single / 80 DH return, 50 min published. Terminus is not the centre — about 1.5 km more to Talborjt. Only priced airport option.",fr:"Navette L-AE: Al Massira → P.E. Vallée des oiseaux, 12 arrêts, 20,9 km, 50 DH aller / 80 DH aller-retour, 50 min publié. Le terminus n'est pas le centre — environ 1,5 km de plus jusqu'à Talborjt."}},
{en:"Centre → Marina",fr:"Centre → Marina",note:{en:"No direct bus from Talborjt. Walk about 1.96 km straight-line, Amalway Port station, or L12 from Gare Routière (4.9 km around the bay). Taxi/app fare not published.",fr:"Aucun bus direct depuis Talborjt. Environ 1,96 km à pied, station Amalway Port, ou L12 depuis la Gare Routière (4,9 km par la baie). Tarif taxi/appli non publié."}},
{en:"Centre → Souk El Had",fr:"Centre → Souk El Had",note:{en:"Five Alsa lines, 1.9–2.2 km, 5 DH inside the city (ground-checked). L26 published 06:30–21:00 every 30 min; Amalway Souk El Had station also serves it.",fr:"Cinq lignes Alsa, 1,9–2,2 km, 5 DH dans la ville (vérifié terrain). L26 publié 06h30–21h00 toutes les 30 min; station Amalway Souk El Had aussi."}},
{en:"Centre → Kasbah Oufella",fr:"Centre → Kasbah Oufella",note:{en:"L24 is a one-stop shuttle from Pied Oufela (0.76 km). Printed fare 4.00 DH predates January; current city fare 5 DH ground-checked. Reach Pied Oufela on foot (about 2.1 km) or by taxi — no direct bus.",fr:"La L24 est une navette d'un arrêt depuis Pied Oufela (0,76 km). Tarif imprimé 4,00 DH avant janvier; 5 DH actuel vérifié terrain. Pied Oufela à pied (environ 2,1 km) ou en taxi — aucun bus direct."}},
{en:"Centre → Taghazout",fr:"Centre → Taghazout",note:{en:"Alsa L32/L33 from Anezi V, 16.3 km, 20 stops. Published zone fare 5.50–7.50 DH (alsa.ma, pre-January print — may have changed). Outside the city boundary, so the 5 DH city fare does not apply.",fr:"Alsa L32/L33 depuis Anezi V, 16,3 km, 20 arrêts. Tarif de zone publié 5,50–7,50 DH (alsa.ma, impression avant janvier — peut avoir changé). Hors limite de la ville: le tarif urbain de 5 DH ne s'applique pas."}},
{en:"Centre → Crocoparc",fr:"Centre → Crocoparc",note:{en:"Alsa L34 from Rn1 Souk Tikiouine V, 2.3 km, every 10 min published — but no fare is published at all. Price unknown until checked on the ground; we do not guess it.",fr:"Alsa L34 depuis Rn1 Souk Tikiouine V, 2,3 km, toutes les 10 min publié — mais aucun tarif publié. Prix inconnu jusqu'à vérification terrain; nous ne le devinons pas."}},
{en:"Centre → Bus station",fr:"Centre → Gare routière",note:{en:"Alsa L2, 2.9 km, 5 DH inside the city (ground-checked). Timetable not published.",fr:"Alsa L2, 2,9 km, 5 DH dans la ville (vérifié terrain). Horaires non publiés."}},
{en:"Centre → Corniche / Beach",fr:"Centre → Corniche / Plage",note:{en:"Alsa L8/L98, about 1.0 km, 5 DH inside the city — or a 1.2 km walk (free, time is an estimate).",fr:"Alsa L8/L98, environ 1,0 km, 5 DH dans la ville — ou 1,2 km à pied (gratuit, durée estimée)."}}
],
priceRows:[
{en:"Alsa city bus, inside Agadir — 5.00 DH current",fr:"Bus urbain Alsa, dans Agadir — 5,00 DH actuel",src:{en:"Ground check 2026-12-13, not a published tariff. alsa.ma printed fares (2.50–4.00 DH) predate the January 2026 revision and are stale.",fr:"Vérification terrain 2026-12-13, pas un tarif publié. Les tarifs imprimés alsa.ma (2,50–4,00 DH) datent d'avant la révision de janvier 2026."}},
{en:"Amalway Trambus — 5 DH, every 10 min from 06:00, 34 stations",fr:"Trambus Amalway — 5 DH, toutes les 10 min dès 06h00, 34 stations",src:{en:"Operator beta.amalway.ma, read 2026-12-13. Segment times not published; ~45 min is the whole-line launch figure.",fr:"Opérateur beta.amalway.ma, lu le 2026-12-13. Durées par segment non publiées; ~45 min = chiffre de lancement ligne entière."}},
{en:"Airport shuttle L-AE — 50 DH single / 80 DH return, 50 min",fr:"Navette aéroport L-AE — 50 DH aller / 80 DH aller-retour, 50 min",src:{en:"alsa.ma/navette-aeroport, read 2026-12-13. Terminus P.E. Vallée des oiseaux, about 1.5 km from Talborjt.",fr:"alsa.ma/navette-aeroport, lu le 2026-12-13. Terminus P.E. Vallée des oiseaux, environ 1,5 km de Talborjt."}},
{en:"Taghazout zone fare (L32/L33) — 5.50–7.50 DH published",fr:"Tarif de zone Taghazout (L32/L33) — 5,50–7,50 DH publié",src:{en:"alsa.ma zone matrix, read 2026-12-13; printed fare predates January revision, may have changed. Tamri zone published 9.00 DH on the same basis.",fr:"Matrice de zones alsa.ma, lue le 2026-12-13; tarif imprimé avant la révision de janvier, peut avoir changé. Zone Tamri publiée 9,00 DH, même base."}},
{en:"Kasbah shuttle L24 — 4.00 DH printed / 5 DH current city fare",fr:"Navette Kasbah L24 — 4,00 DH imprimé / 5 DH tarif urbain actuel",src:{en:"Printed fare pre-January (alsa.ma); current figure is the 2026-12-13 ground check, not a tariff.",fr:"Tarif imprimé avant janvier (alsa.ma); chiffre actuel = vérification terrain 2026-12-13, pas un tarif publié."}},
{en:"Crocoparc L34 — no fare published",fr:"Crocoparc L34 — aucun tarif publié",src:{en:"Every 10 min published (alsa.ma, read 2026-12-13); fare block is empty. Unknown stays unknown.",fr:"Toutes les 10 min publié (alsa.ma, lu le 2026-12-13); aucun tarif. Inconnu = inconnu."}},
{en:"Petit taxi, grand taxi, inDrive/Uber, car rental, scooter/transfers — no verified fare",fr:"Petit taxi, grand taxi, inDrive/Uber, location, scooter/transferts — pas de tarif vérifié",src:{en:"Checked 2026-12-13: no published rate in the verified dataset. Agree / check in app before boarding.",fr:"Vérifié le 2026-12-13: aucun tarif publié dans les données vérifiées. Convenir / vérifier dans l'app avant de monter."}}
],
phrases:[
{fr:"Combien ça coûte pour aller à Souk El Had ?",en:"How much does it cost to go to Souk El Had?"},
{fr:"Pouvez-vous mettre le compteur, s'il vous plaît ?",en:"Can you turn on the meter, please?"},
{fr:"Je vais à la Marina, s'il vous plaît.",en:"I'm going to the Marina, please."},
{fr:"Arrêtez-vous ici, s'il vous plaît.",en:"Stop here, please."},
{fr:"C'est trop cher pour moi.",en:"That's too expensive for me."},
{fr:"À quelle heure part le prochain bus ?",en:"What time does the next bus leave?"}
]};
