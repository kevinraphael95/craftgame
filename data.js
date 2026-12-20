// ============================================================
// DATA v2 - CRAFT GAME  (réaliste, par paliers)
// ============================================================
// Palier 0  Énergie : photon, gluon + conditions (Chaleur, Froid, Temps)
// Palier 1  Création de paires : e⁻e⁺, μ⁻μ⁺, plasma quarks-gluons, quarks,
//           W, Z, Higgs, top (haute énergie)
// Palier 2  Confinement : quarks → mésons et baryons
// Palier 3  Désintégrations (condition Temps)
// Palier 4  Nucléosynthèse primordiale : D, T, He-3, He-4, Li-7
// Palier 5  Recombinaison : H, He, Li neutres (condition Froid)
// Palier 6+ À FAIRE (étoiles, Gravité, éléments lourds, molécules, vie)
//           → l'ancien contenu est dans ton ancien data.js (garde-le en data-v1.js)
//
// UN ÉLÉMENT   E(emoji, cat, label, desc, Q3, B3, L, extra)
//   Q3 = charge en tiers de e   (u = 2, d = -1, proton = 3, électron = -3)
//   B3 = nombre baryonique ×3   (quark = 1, proton = 3)
//   L  = nombre leptonique      (électron = 1, positron = -1)
//   Q3 = null → pas de nombres quantiques (conditions, Boson W, plasma…)
//
// UNE RECETTE  R([ingrédients], résultat(s), eq, info, ne)
//   2 ou 3 ingrédients. Résultat = nom OU tableau de noms (plusieurs sorties).
//   Les cartes "condition" ne sont JAMAIS consommées.
//   ne = électrons captés implicitement (atomes), pour le test de conservation.
//
// TEST AUTO : au chargement, la console (F12) liste les recettes qui violent
// la conservation de la charge / du nombre baryonique / leptonique, les
// éléments inconnus et les éléments impossibles à débloquer.
// ============================================================

const DATA_VERSION = 2;   // change ce nombre pour remettre à zéro les sauvegardes

const E = (emoji, cat, label, desc, Q3, B3, L, extra) =>
  Object.assign({ emoji, cat, label, desc }, Q3 === null ? {} : { Q3, B3, L }, extra);

const ELEMENTS = {

  // CONDITIONS (jamais consommées)
  "Chaleur":         E("🔥","condition","Chaleur","≈ 10⁹ K. Barrière coulombienne vaincue, paires e⁻e⁺.", null,0,0, {starter:true}),
  "Chaleur Extrême": E("☀️","condition","Chaleur extrême","> 10¹² K. Univers de moins d'1 µs.", null,0,0),
  "Haute Énergie":   E("💥","condition","Haute énergie","≳ 1 TeV. Collisionneur (LHC), rayons cosmiques.", null,0,0),
  "Froid":           E("❄️","condition","Froid","L'expansion refroidit tout : les liaisons deviennent possibles.", null,0,0, {starter:true}),
  "Temps":           E("⏳","condition","Temps","Laisse agir les désintégrations.", null,0,0, {starter:true}),

  // BOSONS
  "Photon":      E("💡","boson","Photon γ","Quantum de lumière.", 0,0,0, {starter:true}),
  "Gluon":       E("🌀","boson","Gluon g","Médiateur de la force forte.", 0,0,0, {starter:true}),
  "Boson W":     E("W","boson","Boson W±","Force faible chargée.", null,0,0),
  "Boson Z":     E("Z","boson","Boson Z⁰","Force faible neutre.", 0,0,0),
  "Boson Higgs": E("H","boson","Boson de Higgs","Donne leur masse aux particules.", 0,0,0),

  // QUARKS (jamais libres au repos : confinement)
  "Quark Up":      E("🔴","quark","Quark u","Charge +2/3.",  2,1,0),
  "Quark Down":    E("🔵","quark","Quark d","Charge −1/3.", -1,1,0),
  "Quark Strange": E("🟣","quark","Quark s","Étrangeté.",   -1,1,0),
  "Quark Charm":   E("💜","quark","Quark c","Découvert en 1974.", 2,1,0),
  "Quark Bottom":  E("⚫","quark","Quark b","Beauté.",       -1,1,0),
  "Quark Top":     E("🟠","quark","Quark t","173 GeV/c². Vit 5×10⁻²⁵ s.", 2,1,0),

  "Anti-Quark Up":      E("🔴","quark","Anti quark u","Antiquark up.",     -2,-1,0, {anti:true}),
  "Anti-Quark Down":    E("🔵","quark","Anti quark d","Antiquark down.",    1,-1,0, {anti:true}),
  "Anti-Quark Strange": E("🟣","quark","Anti quark s","Antiquark strange.", 1,-1,0, {anti:true}),
  "Anti-Quark Charm":   E("💜","quark","Anti quark c","Antiquark charm.",  -2,-1,0, {anti:true}),
  "Anti-Quark Bottom":  E("⚫","quark","Anti quark b","Antiquark bottom.",  1,-1,0, {anti:true}),
  "Anti-Quark Top":     E("🟠","quark","Anti quark t","Antiquark top.",    -2,-1,0, {anti:true}),

  // LEPTONS
  "Électron": E("⚡","lepton","Électron","Charge −1. Stable.", -3,0,1),
  "Neutrino": E("〰️","lepton","Neutrino ν","Presque sans masse.", 0,0,1),
  "Muon":     E("μ","lepton","Muon μ","Électron lourd. Vit 2,2 µs.", -3,0,1),

  // HADRONS
  "Proton":     E("🔵","hadron","Proton","uud. Stable.", 3,3,0),
  "Neutron":    E("⚪","hadron","Neutron","udd. Libre : 15 min.", 0,3,0),
  "Pion+":      E("🔷","hadron","Pion π⁺","u d̄.", 3,0,0),
  "Pion0":      E("🔹","hadron","Pion π⁰","uū/dd̄.", 0,0,0),
  "Kaon":       E("🟡","hadron","Kaon K⁺","u s̄.", 3,0,0),
  "Eta":        E("η","hadron","Méson η","uū+dd̄+ss̄.", 0,0,0),
  "Oméga":      E("Ω","hadron","Oméga Ω⁻","sss.", -3,3,0),
  "Lambda":     E("Λ","hadron","Lambda Λ","uds.", 0,3,0),
  "Sigma":      E("Σ","hadron","Sigma Σ⁺","uus.", 3,3,0),
  "Delta":      E("Δ","hadron","Delta Δ⁺⁺","uuu.", 6,3,0),
  "Méson D":    E("D","hadron","Méson D⁺","c d̄.", 3,0,0),
  "Méson B":    E("🟤","hadron","Méson B⁻","b ū.", -3,0,0),
  "Charmonium": E("ψ","hadron","J/ψ","c c̄.", 0,0,0),
  "Upsilon":    E("Υ","hadron","Upsilon Υ","b b̄.", 0,0,0),
  "Glueball":   E("🔮","hadron","Glueball","État lié de gluons (hypothétique).", 0,0,0),

  // PHASES
  "Plasma QGP": E("🌋","phase","Plasma QGP","Quarks et gluons déconfinés.", null,0,0),

  // NOYAUX
  "Deutérium": E("²H","nucleus","Deutérium ²H","p + n.",       3,6,0),
  "Tritium":   E("³H","nucleus","Tritium ³H","p + 2n. Vit 12 ans.", 3,9,0),
  "Hélium-3":  E("³He","nucleus","Hélium-3 ³He","2p + n.",     6,9,0),
  "Hélium-4":  E("⁴He","nucleus","Hélium-4 ⁴He","Particule α.", 6,12,0),
  "Lithium-7": E("⁷Li","nucleus","Lithium-7 ⁷Li","3p + 4n.",   9,21,0),

  // ATOMES (neutres)
  "Hydrogène": E("H","atom","H - Hydrogène","Z=1.", 0,3,1),
  "Hélium":    E("He","atom","He - Hélium","Z=2.",  0,12,2),
  "Lithium":   E("Li","atom","Li - Lithium","Z=3.", 0,21,3),
};

// Paires matière ↔ antimatière explicites (les autres sont générées plus bas)
const ANTIMATTER_PAIRS = {
  "Anti-Quark Up":"Quark Up", "Anti-Quark Down":"Quark Down", "Anti-Quark Strange":"Quark Strange",
  "Anti-Quark Charm":"Quark Charm", "Anti-Quark Bottom":"Quark Bottom", "Anti-Quark Top":"Quark Top",
};

// ============================================================
// RECETTES
// ============================================================
const RECIPES_2 = [];
const RECIPES_3 = [];
function R(inputs, result, eq, info, ne) {
  const rec = { r: result, a: inputs[0], b: inputs[1], eq, info };
  if (inputs[2]) rec.c = inputs[2];
  if (ne) rec.ne = ne;
  (inputs.length === 3 ? RECIPES_3 : RECIPES_2).push(rec);
}

// --- Conditions ---
R(["Chaleur","Chaleur"], "Chaleur Extrême", "T × 1000", "Remonter dans le temps : l'univers primordial.");
R(["Chaleur Extrême","Chaleur Extrême"], "Haute Énergie", "E → TeV", "Collisionneur ou rayon cosmique.");

// --- PALIER 1 : énergie → matière ---
R(["Photon","Photon","Chaleur"], ["Électron","Positron"], "γ + γ → e⁻ + e⁺", "Création de paires : seuil 1,022 MeV.");
R(["Photon","Photon","Chaleur Extrême"], ["Muon","Anti-Muon"], "γ + γ → μ⁻ + μ⁺", "Seuil 211 MeV.");
R(["Gluon","Gluon","Chaleur Extrême"], "Plasma QGP", "g + g → QGP", "Au-delà de 2×10¹² K, les quarks ne sont plus confinés.");
R(["Plasma QGP","Chaleur Extrême"],
  ["Quark Up","Anti-Quark Up","Quark Down","Anti-Quark Down","Quark Strange","Anti-Quark Strange"],
  "QGP → u ū d d̄ s s̄", "Quarks légers libres, autant de matière que d'antimatière.");
R(["Plasma QGP","Haute Énergie"],
  ["Quark Charm","Anti-Quark Charm","Quark Bottom","Anti-Quark Bottom"],
  "QGP + haute énergie → c c̄ b b̄", "Collisions d'ions lourds au LHC.");
R(["Photon","Photon","Haute Énergie"], ["Quark Top","Anti-Quark Top"], "γ + γ → t + t̄", "Seuil 346 GeV.");
R(["Gluon","Gluon","Haute Énergie"], "Boson Higgs", "g + g → H", "Mode de production principal au LHC. Découvert en 2012.");
R(["Quark Up","Anti-Quark Down","Haute Énergie"], "Boson W", "u + d̄ → W⁺", "Processus de Drell-Yan.");
R(["Quark Up","Anti-Quark Up","Haute Énergie"], "Boson Z", "u + ū → Z⁰", "Collision quark-antiquark.");

// --- PALIER 2 : confinement ---
R(["Quark Up","Anti-Quark Down"], "Pion+", "u + d̄ → π⁺", "Méson le plus léger.");
R(["Quark Up","Anti-Quark Strange"], "Kaon", "u + s̄ → K⁺", "Méson étrange.");
R(["Quark Charm","Anti-Quark Down"], "Méson D", "c + d̄ → D⁺", "Méson charmé.");
R(["Quark Bottom","Anti-Quark Up"], "Méson B", "b + ū → B⁻", "Méson beau.");
R(["Quark Up","Anti-Quark Up"], "Pion0", "u + ū → π⁰", "Quark-antiquark de même saveur : le π⁰ se désintègre en 2 photons.");
R(["Quark Down","Anti-Quark Down"], "Pion0", "d + d̄ → π⁰", "Idem.");
R(["Quark Strange","Anti-Quark Strange"], "Eta", "s + s̄ → η", "Mélange uū, dd̄, ss̄.");
R(["Quark Charm","Anti-Quark Charm"], "Charmonium", "c + c̄ → J/ψ", "Révolution de novembre 1974.");
R(["Quark Bottom","Anti-Quark Bottom"], "Upsilon", "b + b̄ → Υ", "Découvert en 1977.");
R(["Quark Up","Quark Up","Quark Down"], "Proton", "uud → p", "2 up + 1 down.");
R(["Quark Up","Quark Down","Quark Down"], "Neutron", "udd → n", "1 up + 2 down.");
R(["Quark Up","Quark Down","Quark Strange"], "Lambda", "uds → Λ", "Baryon étrange.");
R(["Quark Up","Quark Up","Quark Strange"], "Sigma", "uus → Σ⁺", "Baryon étrange.");
R(["Quark Up","Quark Up","Quark Up"], "Delta", "uuu → Δ⁺⁺", "Résonance.");
R(["Quark Strange","Quark Strange","Quark Strange"], "Oméga", "sss → Ω⁻", "Prédit par Gell-Mann, vu en 1964.");
R(["Plasma QGP","Froid"], ["Pion+","Pion-","Pion0"], "QGP → pions", "En refroidissant, les quarks s'enferment dans des hadrons.");
R(["Gluon","Gluon","Froid"], "Glueball", "g + g → glueball", "Prédit par la QCD, jamais observé (hypothétique).");
R(["Kaon-","Proton"], ["Lambda","Pion0"], "K⁻ + p → Λ + π⁰", "Interaction forte : l'étrangeté est conservée.");

// --- PALIER 3 : désintégrations (Temps) ---
R(["Neutron","Temps"], ["Proton","Électron","Anti-Neutrino"], "n → p + e⁻ + ν̄", "Désintégration β⁻ (880 s).");
R(["Muon","Temps"], ["Électron","Anti-Neutrino","Neutrino"], "μ⁻ → e⁻ + ν̄ + ν", "Durée de vie 2,2 µs.");
R(["Pion+","Temps"], ["Anti-Muon","Neutrino"], "π⁺ → μ⁺ + ν", "Durée de vie 26 ns.");
R(["Kaon","Temps"], ["Anti-Muon","Neutrino"], "K⁺ → μ⁺ + ν", "63 % des désintégrations du K⁺.");
R(["Pion0","Temps"], ["Photon","Photon"], "π⁰ → γ + γ", "8×10⁻¹⁷ s.");
R(["Eta","Temps"], ["Photon","Photon"], "η → γ + γ", "39 % des désintégrations.");
R(["Lambda","Temps"], ["Proton","Pion-"], "Λ → p + π⁻", "Faible : étrangeté non conservée.");
R(["Sigma","Temps"], ["Proton","Pion0"], "Σ⁺ → p + π⁰", "51 % des désintégrations.");
R(["Delta","Temps"], ["Proton","Pion+"], "Δ⁺⁺ → p + π⁺", "Résonance : 10⁻²³ s.");
R(["Oméga","Temps"], ["Lambda","Kaon-"], "Ω⁻ → Λ + K⁻", "68 % des désintégrations.");
R(["Boson Z","Temps"], ["Électron","Positron"], "Z⁰ → e⁻ + e⁺", "3 % des désintégrations (3×10⁻²⁵ s).");
R(["Boson W","Temps"], ["Électron","Anti-Neutrino"], "W⁻ → e⁻ + ν̄", "Courant chargé.");
R(["Boson Higgs","Temps"], ["Quark Bottom","Anti-Quark Bottom"], "H → b + b̄", "Mode dominant (58 %).");
R(["Quark Top","Temps"], ["Boson W","Quark Bottom"], "t → W + b", "5×10⁻²⁵ s : le top n'a pas le temps de s'hadroniser.");
R(["Tritium","Temps"], ["Hélium-3","Électron","Anti-Neutrino"], "³H → ³He + e⁻ + ν̄", "Demi-vie 12,3 ans.");

// --- PALIER 4 : nucléosynthèse primordiale (Chaleur ≈ 10⁹ K) ---
R(["Proton","Neutron","Chaleur"], ["Deutérium","Photon"], "p + n → ²H + γ", "Premier noyau composite, 3 minutes après le Big Bang.");
R(["Deutérium","Proton","Chaleur"], ["Hélium-3","Photon"], "²H + p → ³He + γ", "Fusion.");
R(["Deutérium","Neutron","Chaleur"], ["Tritium","Photon"], "²H + n → ³H + γ", "Capture de neutron.");
R(["Deutérium","Deutérium","Chaleur"], ["Hélium-3","Neutron"], "²H + ²H → ³He + n", "Fusion D-D.");
R(["Deutérium","Tritium","Chaleur"], ["Hélium-4","Neutron"], "²H + ³H → ⁴He + n", "Fusion D-T (la plus facile).");
R(["Hélium-3","Deutérium","Chaleur"], ["Hélium-4","Proton"], "³He + ²H → ⁴He + p", "Fusion.");
R(["Hélium-3","Hélium-3","Chaleur"], ["Hélium-4","Proton","Proton"], "³He + ³He → ⁴He + 2p", "Fin de la chaîne proton-proton.");
R(["Hélium-4","Tritium","Chaleur"], ["Lithium-7","Photon"], "⁴He + ³H → ⁷Li + γ", "Seul lithium du Big Bang (trace).");

// --- PALIER 5 : recombinaison (Froid, ≈ 3000 K, 380 000 ans) ---
R(["Proton","Électron","Froid"], ["Hydrogène","Photon"], "p + e⁻ → H + γ", "Recombinaison : l'univers devient transparent (CMB).");
R(["Hélium-4","Électron","Froid"], ["Hélium","Photon"], "⁴He²⁺ + 2e⁻ → He + γ", "Le 2e électron est capté à la suite.", 1);
R(["Lithium-7","Électron","Froid"], ["Lithium","Photon"], "⁷Li³⁺ + 3e⁻ → Li + γ", "Les 2 autres électrons sont captés à la suite.", 2);

// ============================================================
// ANTIMATIÈRE - génération auto (quarks, leptons, hadrons, noyaux, atomes)
// ============================================================
const ANTI_CATS = ["quark", "lepton", "hadron", "nucleus", "atom"];

const SELF_CONJUGATE = new Set([
  "Photon","Gluon","Boson W","Boson Z","Boson Higgs",
  "Pion0","Eta","Charmonium","Upsilon","Glueball"
]);

const ANTI_SPECIAL = {
  "Électron": { key:"Positron",      label:"Positron e⁺",     desc:"Antiélectron." },
  "Muon":     { key:"Anti-Muon",     label:"Anti-muon μ⁺",    desc:"Antimuon." },
  "Proton":   { key:"Antiproton",    label:"Antiproton p̄",    desc:"Découvert en 1955." },
  "Neutron":  { key:"Antineutron",   label:"Antineutron n̄",   desc:"Fait d'antiquarks." },
  "Pion+":    { key:"Pion-",         label:"Pion π⁻",         desc:"Antiparticule du π⁺." },
  "Kaon":     { key:"Kaon-",         label:"Kaon K⁻",         desc:"Antiparticule du K⁺." },
  "Neutrino": { key:"Anti-Neutrino", label:"Antineutrino ν̄",  desc:"Émis dans la désintégration β⁻." },
};

const ANTI_OF = {};
Object.keys(ANTIMATTER_PAIRS).forEach(k => {
  const m = ANTIMATTER_PAIRS[k];
  ANTI_OF[k] = m;
  ANTI_OF[m] = k;
});

Object.keys(ELEMENTS).forEach(n => {
  if (ANTI_OF[n]) return;
  const src = ELEMENTS[n];
  if (!ANTI_CATS.includes(src.cat) || SELF_CONJUGATE.has(n)) return;
  const sp    = ANTI_SPECIAL[n];
  const key   = sp ? sp.key   : "Anti-" + n;
  const label = sp ? sp.label : "Anti-" + src.label;
  const desc  = sp ? sp.desc  : "Antiparticule de « " + src.label + " ».";
  const anti  = { emoji: src.emoji, cat: src.cat, label, desc, anti: true };
  if (src.Q3 !== undefined) { anti.Q3 = -src.Q3; anti.B3 = -src.B3; anti.L = -src.L; }
  ELEMENTS[key] = anti;
  ANTIMATTER_PAIRS[key] = n;
  ANTI_OF[n] = key;
  ANTI_OF[key] = n;
});

// Miroir : une condition reste la même, une particule devient son antiparticule
const mirrorName = n =>
  ELEMENTS[n]?.cat === "condition" ? n : (ANTI_OF[n] || (SELF_CONJUGATE.has(n) ? n : null));

(function mirrorRecipes() {
  const keyOf = (...xs) => xs.filter(Boolean).sort().join("|||");
  const mirrorRes = r => {
    const arr = [].concat(r).map(mirrorName);
    return arr.some(x => !x) ? null : (Array.isArray(r) ? arr : arr[0]);
  };

  const seen2 = new Set(RECIPES_2.map(r => keyOf(r.a, r.b)));
  RECIPES_2.slice().forEach(rec => {
    const a = mirrorName(rec.a), b = mirrorName(rec.b), r = mirrorRes(rec.r);
    if (!a || !b || !r) return;
    if (a === rec.a && b === rec.b) return;
    const k = keyOf(a, b);
    if (seen2.has(k)) return;
    seen2.add(k);
    RECIPES_2.push({ a, b, r, eq: "(antimatière) " + rec.eq, info: "Version antimatière. " + rec.info, ne: rec.ne ? -rec.ne : undefined });
  });

  const seen3 = new Set(RECIPES_3.map(r => keyOf(r.a, r.b, r.c)));
  RECIPES_3.slice().forEach(rec => {
    const a = mirrorName(rec.a), b = mirrorName(rec.b), c = mirrorName(rec.c), r = mirrorRes(rec.r);
    if (!a || !b || !c || !r) return;
    if (a === rec.a && b === rec.b && c === rec.c) return;
    const k = keyOf(a, b, c);
    if (seen3.has(k)) return;
    seen3.add(k);
    RECIPES_3.push({ a, b, c, r, eq: "(antimatière) " + rec.eq, info: "Version antimatière. " + rec.info, ne: rec.ne ? -rec.ne : undefined });
  });
})();

// ============================================================
// LOOKUP
// ============================================================
const MAP_2 = {};
RECIPES_2.forEach(rec => {
  const key = [rec.a, rec.b].sort().join("|||");
  if (!MAP_2[key]) MAP_2[key] = rec;
});
const MAP_3 = {};
RECIPES_3.forEach(rec => {
  const key = [rec.a, rec.b, rec.c].sort().join("|||");
  if (!MAP_3[key]) MAP_3[key] = rec;
});

function findRecipe2(a, b)    { return MAP_2[[a, b].sort().join("|||")] || null; }
function findRecipe3(a, b, c) { return MAP_3[[a, b, c].sort().join("|||")] || null; }
function isAntiPair(a, b) {
  return (ANTIMATTER_PAIRS[a] === b) || (ANTIMATTER_PAIRS[b] === a);
}

// ============================================================
// POURQUOI ÇA NE MARCHE PAS ? (message d'échec pédagogique)
// ============================================================
function explainFail(names) {
  const el   = n => ELEMENTS[n] || {};
  const cats = names.map(n => el(n).cat);
  const conds = names.filter(n => el(n).cat === "condition");
  const quarks = names.filter(n => el(n).cat === "quark");
  const charged = names.filter(n => ["hadron","nucleus"].includes(el(n).cat) && el(n).Q3 > 0);

  if (names.some(n => /Quark Top$/.test(n)) && quarks.length > 1)
    return "Le top se désintègre en 5×10⁻²⁵ s : il n'a pas le temps de se lier.";
  if (quarks.length)
    return "Confinement : les quarks ne se lient qu'en paires q q̄ ou en triplets qqq.";
  if (names.includes("Électron") && cats.some(c => c === "nucleus" || c === "hadron") && !names.includes("Froid"))
    return "Trop chaud : un électron ne reste pas lié à un noyau (T > 3000 K).";
  if (charged.length > 1 && !conds.length)
    return "Répulsion de Coulomb : il faut de la Chaleur pour rapprocher deux noyaux.";
  if (!conds.length && names.every(n => ["boson","lepton"].includes(el(n).cat)))
    return "Il faut de l'énergie : essaie Chaleur, Chaleur extrême ou Haute énergie.";
  if (conds.length === names.length)
    return "Ces conditions ne se combinent pas ainsi.";
  return "Pas de réaction connue…";
}

// ============================================================
// TEST AUTO (console F12) : conservation, éléments inconnus, inatteignables
// ============================================================
function validateData() {
  const problems = [];
  const all = [...RECIPES_2, ...RECIPES_3];
  let checked = 0, skipped = 0;

  all.forEach(rec => {
    const ins  = [rec.a, rec.b, rec.c].filter(Boolean);
    const outs = [].concat(rec.r);
    [...ins, ...outs].forEach(n => { if (!ELEMENTS[n]) problems.push("élément inconnu « " + n + " » dans : " + rec.eq); });

    const real = ins.filter(n => ELEMENTS[n] && ELEMENTS[n].cat !== "condition");
    const parts = [...real, ...outs].map(n => ELEMENTS[n]);
    if (parts.some(p => !p || p.Q3 === undefined)) { skipped++; return; }

    const ne = rec.ne || 0;
    const sum = (list, k) => list.reduce((s, n) => s + ELEMENTS[n][k], 0);
    const inQ = sum(real, "Q3") - 3 * ne, outQ = sum(outs, "Q3");
    const inB = sum(real, "B3"),          outB = sum(outs, "B3");
    const inL = sum(real, "L") + ne,      outL = sum(outs, "L");
    checked++;
    if (inQ !== outQ) problems.push("charge non conservée : " + rec.eq + " (" + inQ + " → " + outQ + ")");
    if (inB !== outB) problems.push("nombre baryonique non conservé : " + rec.eq + " (" + inB + " → " + outB + ")");
    if (inL !== outL) problems.push("nombre leptonique non conservé : " + rec.eq + " (" + inL + " → " + outL + ")");
  });

  // Éléments qu'on ne peut jamais obtenir depuis les starters
  const have = new Set(Object.keys(ELEMENTS).filter(n => ELEMENTS[n].starter));
  for (let changed = true; changed;) {
    changed = false;
    all.forEach(rec => {
      if ([rec.a, rec.b, rec.c].filter(Boolean).every(n => have.has(n)))
        [].concat(rec.r).forEach(o => { if (!have.has(o)) { have.add(o); changed = true; } });
    });
  }
  const lost = Object.keys(ELEMENTS).filter(n => !have.has(n));
  if (lost.length) problems.push("impossibles à débloquer : " + lost.join(", "));

  console.info("[CRAFT GAME] " + Object.keys(ELEMENTS).length + " éléments, " + all.length + " recettes, "
    + checked + " vérifiées (conservation), " + skipped + " sans nombres quantiques.");
  if (problems.length) { console.warn("[CRAFT GAME] " + problems.length + " problème(s) :\n- " + problems.join("\n- ")); }
  else console.info("[CRAFT GAME] ✔ aucune violation.");
  return problems;
}
validateData();
