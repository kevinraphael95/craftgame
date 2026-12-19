// ============================================================
// DATA - CRAFT GAME
// ============================================================
// Toutes les données du jeu. La logique est dans craftgame.js.
//
// ELEMENTS          la liste des éléments
// ANTIMATTER_PAIRS  les paires matière ↔ antimatière (anti-quarks)
// RECIPES_2         les recettes à 2 ingrédients
// RECIPES_3         les recettes à 3 ingrédients
//
// UN ÉLÉMENT
//  "Quark Up": { emoji:"🔴", cat:"quark", label:"Quark u", desc:"...", starter:true }
//  clé = nom interne · emoji = icône · cat = catégorie
//  label = nom affiché · desc = description · starter = dispo au début
//
// UNE RECETTE
//  { r:"Eau", a:"Hydrogène", b:"Oxygène", eq:"...", info:"..." }
//  r = résultat (en premier) · a,b = ingrédients (c pour 3)
//  eq = équation · info = explication
//
// ANTIMATIÈRE
//  Anti-quarks explicites dans ELEMENTS et ANTIMATTER_PAIRS.
//  Le reste est généré automatiquement plus bas.
// ============================================================

const ELEMENTS = {

  // QUARKS (starters)
  "Quark Up":       { emoji:"🔴", cat:"quark",   label:"Quark u",       desc:"Charge +2/3. Fondamental du proton.", starter:true },
  "Quark Down":     { emoji:"🔵", cat:"quark",   label:"Quark d",       desc:"Charge −1/3. Fondamental du neutron.", starter:true },
  "Quark Strange":  { emoji:"🟣", cat:"quark",   label:"Quark s",       desc:"Saveur étrangeté. Plus lourd que u/d.", starter:true },
  "Quark Charm":    { emoji:"💜", cat:"quark",   label:"Quark c",       desc:"Découvert en 1974. Révolution de novembre.", starter:true },
  "Quark Bottom":   { emoji:"⚫", cat:"quark",   label:"Quark b",       desc:"Saveur beauté. Charge −1/3.", starter:true },
  "Quark Top":      { emoji:"🟠", cat:"quark",   label:"Quark t",       desc:"Le plus lourd. 173 GeV/c².", starter:true },

  // ANTIQUARKS
  "Anti-Quark Up":      { emoji:"🔴", cat:"quark", label:"Anti quark u", desc:"Antiquark up. Anti-couleur.", anti:true, starter:true },
  "Anti-Quark Down":    { emoji:"🔵", cat:"quark", label:"Anti quark d", desc:"Antiquark down. Anti-couleur.", anti:true, starter:true },
  "Anti-Quark Strange": { emoji:"🟣", cat:"quark", label:"Anti quark s", desc:"Antiquark strange. Anti-couleur.", anti:true, starter:true },
  "Anti-Quark Charm":   { emoji:"💜", cat:"quark", label:"Anti quark c", desc:"Antiquark charm. Anti-couleur.", anti:true, starter:true },
  "Anti-Quark Bottom":  { emoji:"⚫", cat:"quark", label:"Anti quark b", desc:"Antiquark bottom. Anti-couleur.", anti:true, starter:true },
  "Anti-Quark Top":     { emoji:"🟠", cat:"quark", label:"Anti quark t", desc:"Antiquark top. Anti-couleur.", anti:true, starter:true },

  // LEPTONS (starters)
  "Électron":       { emoji:"⚡", cat:"lepton",  label:"Électron",      desc:"Charge −1. Stable.", starter:true },
  "Neutrino":       { emoji:"〰️", cat:"lepton",  label:"Neutrino ν",    desc:"Presque sans masse. Traverse tout.", starter:true },
  "Muon":           { emoji:"μ",  cat:"lepton",  label:"Muon μ",        desc:"Électron lourd. Rayons cosmiques.", starter:true },

  // BOSONS (starters)
  "Photon":         { emoji:"💡", cat:"boson",   label:"Photon γ",      desc:"Quantum de lumière.", starter:true },
  "Gluon":          { emoji:"🌀", cat:"boson",   label:"Gluon g",       desc:"Médiateur force forte.", starter:true },
  "Boson W":        { emoji:"W",  cat:"boson",   label:"Boson W±",      desc:"Force faible.", starter:true },
  "Boson Z":        { emoji:"Z",  cat:"boson",   label:"Boson Z⁰",      desc:"Force faible neutre.", starter:true },
  "Boson Higgs":    { emoji:"H",  cat:"boson",   label:"Boson de Higgs",desc:"Masse des particules.", starter:true },

  // HADRONS
  "Proton":         { emoji:"🔵", cat:"hadron",  label:"Proton",        desc:"uud. Charge +1." },
  "Neutron":        { emoji:"⚪", cat:"hadron",  label:"Neutron",       desc:"udd. Neutre." },
  "Pion+":          { emoji:"🔷", cat:"hadron",  label:"Pion π+",       desc:"ud̄." },
  "Pion0":          { emoji:"🔹", cat:"hadron",  label:"Pion π0",       desc:"uū/dd̄." },
  "Kaon":           { emoji:"🟡", cat:"hadron",  label:"Kaon K+",       desc:"us̄." },
  "Eta":            { emoji:"η",  cat:"hadron",  label:"Méson η",       desc:"uū+dd̄+ss̄." },
  "Oméga":          { emoji:"Ω",  cat:"hadron",  label:"Oméga Ω−",      desc:"sss." },
  "Lambda":         { emoji:"Λ",  cat:"hadron",  label:"Lambda Λ",      desc:"uds." },
  "Sigma":          { emoji:"Σ",  cat:"hadron",  label:"Sigma Σ",       desc:"Baryon étrange." },
  "Delta":          { emoji:"Δ",  cat:"hadron",  label:"Delta Δ++",     desc:"uuu." },
  "Méson D":        { emoji:"D",  cat:"hadron",  label:"Méson D",       desc:"c d̄." },
  "Méson B":        { emoji:"🟤", cat:"hadron",  label:"Méson B",       desc:"b ū." },
  "Charmonium":     { emoji:"ψ",  cat:"hadron",  label:"J/ψ",           desc:"cc̄." },
  "Upsilon":        { emoji:"Υ",  cat:"hadron",  label:"Upsilon Υ",     desc:"bb̄." },
  "Glueball":       { emoji:"🔮", cat:"hadron",  label:"Glueball",      desc:"État lié de gluons." },

  // ATOMES; Tableau périodique complet, Z=1 à 118 
  // (chaîne simple : Élément + Proton → Élément suivant)
  "Hydrogène":      { emoji:"H",  cat:"atom", label:"H - Hydrogène",   desc:"Z=1." },
  "Hélium":         { emoji:"He", cat:"atom", label:"He - Hélium",     desc:"Z=2." },
  "Lithium":        { emoji:"Li", cat:"atom", label:"Li - Lithium",    desc:"Z=3." },
  "Béryllium":      { emoji:"Be", cat:"atom", label:"Be - Béryllium",  desc:"Z=4." },
  "Bore":           { emoji:"B",  cat:"atom", label:"B - Bore",        desc:"Z=5." },
  "Carbone":        { emoji:"C",  cat:"atom", label:"C - Carbone",     desc:"Z=6." },
  "Azote":          { emoji:"N",  cat:"atom", label:"N - Azote",       desc:"Z=7." },
  "Oxygène":        { emoji:"O",  cat:"atom", label:"O - Oxygène",     desc:"Z=8." },
  "Fluor":          { emoji:"F",  cat:"atom", label:"F - Fluor",       desc:"Z=9." },
  "Néon":           { emoji:"Ne", cat:"atom", label:"Ne - Néon",       desc:"Z=10." },
  "Sodium":         { emoji:"Na", cat:"atom", label:"Na - Sodium",     desc:"Z=11." },
  "Magnésium":      { emoji:"Mg", cat:"atom", label:"Mg - Magnésium",  desc:"Z=12." },
  "Aluminium":      { emoji:"Al", cat:"atom", label:"Al - Aluminium",  desc:"Z=13." },
  "Silicium":       { emoji:"Si", cat:"atom", label:"Si - Silicium",   desc:"Z=14." },
  "Phosphore":      { emoji:"P",  cat:"atom", label:"P - Phosphore",   desc:"Z=15." },
  "Soufre":         { emoji:"S",  cat:"atom", label:"S - Soufre",      desc:"Z=16." },
  "Chlore":         { emoji:"Cl", cat:"atom", label:"Cl - Chlore",     desc:"Z=17." },
  "Argon":          { emoji:"Ar", cat:"atom", label:"Ar - Argon",      desc:"Z=18." },
  "Potassium":      { emoji:"K",  cat:"atom", label:"K - Potassium",   desc:"Z=19." },
  "Calcium":        { emoji:"Ca", cat:"atom", label:"Ca - Calcium",    desc:"Z=20." },
  "Scandium":       { emoji:"Sc", cat:"atom", label:"Sc - Scandium",   desc:"Z=21." },
  "Titane":         { emoji:"Ti", cat:"atom", label:"Ti - Titane",     desc:"Z=22." },
  "Vanadium":       { emoji:"V",  cat:"atom", label:"V - Vanadium",    desc:"Z=23." },
  "Chrome":         { emoji:"Cr", cat:"atom", label:"Cr - Chrome",     desc:"Z=24." },
  "Manganèse":      { emoji:"Mn", cat:"atom", label:"Mn - Manganèse",  desc:"Z=25." },
  "Fer":            { emoji:"Fe", cat:"atom", label:"Fe - Fer",        desc:"Z=26." },
  "Cobalt":         { emoji:"Co", cat:"atom", label:"Co - Cobalt",     desc:"Z=27." },
  "Nickel":         { emoji:"Ni", cat:"atom", label:"Ni - Nickel",     desc:"Z=28." },
  "Cuivre":         { emoji:"Cu", cat:"atom", label:"Cu - Cuivre",     desc:"Z=29." },
  "Zinc":           { emoji:"Zn", cat:"atom", label:"Zn - Zinc",       desc:"Z=30." },
  "Gallium":        { emoji:"Ga", cat:"atom", label:"Ga - Gallium",    desc:"Z=31." },
  "Germanium":      { emoji:"Ge", cat:"atom", label:"Ge - Germanium",  desc:"Z=32." },
  "Arsenic":        { emoji:"As", cat:"atom", label:"As - Arsenic",    desc:"Z=33." },
  "Sélénium":       { emoji:"Se", cat:"atom", label:"Se - Sélénium",   desc:"Z=34." },
  "Brome":          { emoji:"Br", cat:"atom", label:"Br - Brome",      desc:"Z=35." },
  "Krypton":        { emoji:"Kr", cat:"atom", label:"Kr - Krypton",    desc:"Z=36." },
  "Rubidium":       { emoji:"Rb", cat:"atom", label:"Rb - Rubidium",   desc:"Z=37." },
  "Strontium":      { emoji:"Sr", cat:"atom", label:"Sr - Strontium",  desc:"Z=38." },
  "Yttrium":        { emoji:"Y",  cat:"atom", label:"Y - Yttrium",     desc:"Z=39." },
  "Zirconium":      { emoji:"Zr", cat:"atom", label:"Zr - Zirconium",  desc:"Z=40." },
  "Niobium":        { emoji:"Nb", cat:"atom", label:"Nb - Niobium",    desc:"Z=41." },
  "Molybdène":      { emoji:"Mo", cat:"atom", label:"Mo - Molybdène",  desc:"Z=42." },
  "Technétium":     { emoji:"Tc", cat:"atom", label:"Tc - Technétium", desc:"Z=43." },
  "Ruthénium":      { emoji:"Ru", cat:"atom", label:"Ru - Ruthénium",  desc:"Z=44." },
  "Rhodium":        { emoji:"Rh", cat:"atom", label:"Rh - Rhodium",    desc:"Z=45." },
  "Palladium":      { emoji:"Pd", cat:"atom", label:"Pd - Palladium",  desc:"Z=46." },
  "Argent":         { emoji:"Ag", cat:"atom", label:"Ag - Argent",     desc:"Z=47." },
  "Cadmium":        { emoji:"Cd", cat:"atom", label:"Cd - Cadmium",    desc:"Z=48." },
  "Indium":         { emoji:"In", cat:"atom", label:"In - Indium",     desc:"Z=49." },
  "Étain":          { emoji:"Sn", cat:"atom", label:"Sn - Étain",      desc:"Z=50." },
  "Antimoine":      { emoji:"Sb", cat:"atom", label:"Sb - Antimoine",  desc:"Z=51." },
  "Tellure":        { emoji:"Te", cat:"atom", label:"Te - Tellure",    desc:"Z=52." },
  "Iode":           { emoji:"I",  cat:"atom", label:"I - Iode",        desc:"Z=53." },
  "Xénon":          { emoji:"Xe", cat:"atom", label:"Xe - Xénon",      desc:"Z=54." },
  "Césium":         { emoji:"Cs", cat:"atom", label:"Cs - Césium",     desc:"Z=55." },
  "Baryum":         { emoji:"Ba", cat:"atom", label:"Ba - Baryum",     desc:"Z=56." },
  "Lanthane":       { emoji:"La", cat:"atom", label:"La - Lanthane",   desc:"Z=57." },
  "Cérium":         { emoji:"Ce", cat:"atom", label:"Ce - Cérium",     desc:"Z=58." },
  "Praséodyme":     { emoji:"Pr", cat:"atom", label:"Pr - Praséodyme", desc:"Z=59." },
  "Néodyme":        { emoji:"Nd", cat:"atom", label:"Nd - Néodyme",    desc:"Z=60." },
  "Prométhium":     { emoji:"Pm", cat:"atom", label:"Pm - Prométhium", desc:"Z=61." },
  "Samarium":       { emoji:"Sm", cat:"atom", label:"Sm - Samarium",   desc:"Z=62." },
  "Europium":       { emoji:"Eu", cat:"atom", label:"Eu - Europium",   desc:"Z=63." },
  "Gadolinium":     { emoji:"Gd", cat:"atom", label:"Gd - Gadolinium", desc:"Z=64." },
  "Terbium":        { emoji:"Tb", cat:"atom", label:"Tb - Terbium",    desc:"Z=65." },
  "Dysprosium":     { emoji:"Dy", cat:"atom", label:"Dy - Dysprosium", desc:"Z=66." },
  "Holmium":        { emoji:"Ho", cat:"atom", label:"Ho - Holmium",    desc:"Z=67." },
  "Erbium":         { emoji:"Er", cat:"atom", label:"Er - Erbium",     desc:"Z=68." },
  "Thulium":        { emoji:"Tm", cat:"atom", label:"Tm - Thulium",    desc:"Z=69." },
  "Ytterbium":      { emoji:"Yb", cat:"atom", label:"Yb - Ytterbium",  desc:"Z=70." },
  "Lutécium":       { emoji:"Lu", cat:"atom", label:"Lu - Lutécium",   desc:"Z=71." },
  "Hafnium":        { emoji:"Hf", cat:"atom", label:"Hf - Hafnium",    desc:"Z=72." },
  "Tantale":        { emoji:"Ta", cat:"atom", label:"Ta - Tantale",    desc:"Z=73." },
  "Tungstène":      { emoji:"W",  cat:"atom", label:"W - Tungstène",   desc:"Z=74." },
  "Rhénium":        { emoji:"Re", cat:"atom", label:"Re - Rhénium",    desc:"Z=75." },
  "Osmium":         { emoji:"Os", cat:"atom", label:"Os - Osmium",     desc:"Z=76." },
  "Iridium":        { emoji:"Ir", cat:"atom", label:"Ir - Iridium",    desc:"Z=77." },
  "Platine":        { emoji:"Pt", cat:"atom", label:"Pt - Platine",    desc:"Z=78." },
  "Or":             { emoji:"Au", cat:"atom", label:"Au - Or",         desc:"Z=79." },
  "Mercure":        { emoji:"Hg", cat:"atom", label:"Hg - Mercure",    desc:"Z=80." },
  "Thallium":       { emoji:"Tl", cat:"atom", label:"Tl - Thallium",   desc:"Z=81." },
  "Plomb":          { emoji:"Pb", cat:"atom", label:"Pb - Plomb",      desc:"Z=82." },
  "Bismuth":        { emoji:"Bi", cat:"atom", label:"Bi - Bismuth",    desc:"Z=83." },
  "Polonium":       { emoji:"Po", cat:"atom", label:"Po - Polonium",   desc:"Z=84." },
  "Astate":         { emoji:"At", cat:"atom", label:"At - Astate",     desc:"Z=85." },
  "Radon":          { emoji:"Rn", cat:"atom", label:"Rn - Radon",      desc:"Z=86." },
  "Francium":       { emoji:"Fr", cat:"atom", label:"Fr - Francium",   desc:"Z=87." },
  "Radium":         { emoji:"Ra", cat:"atom", label:"Ra - Radium",     desc:"Z=88." },
  "Actinium":       { emoji:"Ac", cat:"atom", label:"Ac - Actinium",   desc:"Z=89." },
  "Thorium":        { emoji:"Th", cat:"atom", label:"Th - Thorium",    desc:"Z=90." },
  "Protactinium":   { emoji:"Pa", cat:"atom", label:"Pa - Protactinium", desc:"Z=91." },
  "Uranium":        { emoji:"U",  cat:"atom", label:"U - Uranium",     desc:"Z=92." },
  "Neptunium":      { emoji:"Np", cat:"atom", label:"Np - Neptunium",  desc:"Z=93." },
  "Plutonium":      { emoji:"Pu", cat:"atom", label:"Pu - Plutonium",  desc:"Z=94." },
  "Américium":      { emoji:"Am", cat:"atom", label:"Am - Américium",  desc:"Z=95." },
  "Curium":         { emoji:"Cm", cat:"atom", label:"Cm - Curium",     desc:"Z=96." },
  "Berkélium":      { emoji:"Bk", cat:"atom", label:"Bk - Berkélium",  desc:"Z=97." },
  "Californium":    { emoji:"Cf", cat:"atom", label:"Cf - Californium",desc:"Z=98." },
  "Einsteinium":    { emoji:"Es", cat:"atom", label:"Es - Einsteinium",desc:"Z=99." },
  "Fermium":        { emoji:"Fm", cat:"atom", label:"Fm - Fermium",    desc:"Z=100." },
  "Mendélévium":    { emoji:"Md", cat:"atom", label:"Md - Mendélévium",desc:"Z=101." },
  "Nobélium":       { emoji:"No", cat:"atom", label:"No - Nobélium",   desc:"Z=102." },
  "Lawrencium":     { emoji:"Lr", cat:"atom", label:"Lr - Lawrencium", desc:"Z=103." },
  "Rutherfordium":  { emoji:"Rf", cat:"atom", label:"Rf - Rutherfordium", desc:"Z=104." },
  "Dubnium":        { emoji:"Db", cat:"atom", label:"Db - Dubnium",    desc:"Z=105." },
  "Seaborgium":     { emoji:"Sg", cat:"atom", label:"Sg - Seaborgium", desc:"Z=106." },
  "Bohrium":        { emoji:"Bh", cat:"atom", label:"Bh - Bohrium",    desc:"Z=107." },
  "Hassium":        { emoji:"Hs", cat:"atom", label:"Hs - Hassium",    desc:"Z=108." },
  "Meitnérium":     { emoji:"Mt", cat:"atom", label:"Mt - Meitnérium", desc:"Z=109." },
  "Darmstadtium":   { emoji:"Ds", cat:"atom", label:"Ds - Darmstadtium", desc:"Z=110." },
  "Roentgenium":    { emoji:"Rg", cat:"atom", label:"Rg - Roentgenium", desc:"Z=111." },
  "Copernicium":    { emoji:"Cn", cat:"atom", label:"Cn - Copernicium", desc:"Z=112." },
  "Nihonium":       { emoji:"Nh", cat:"atom", label:"Nh - Nihonium",   desc:"Z=113." },
  "Flérovium":      { emoji:"Fl", cat:"atom", label:"Fl - Flérovium",  desc:"Z=114." },
  "Moscovium":      { emoji:"Mc", cat:"atom", label:"Mc - Moscovium",  desc:"Z=115." },
  "Livermorium":    { emoji:"Lv", cat:"atom", label:"Lv - Livermorium",desc:"Z=116." },
  "Tennesse":       { emoji:"Ts", cat:"atom", label:"Ts - Tennesse",   desc:"Z=117." },
  "Oganesson":      { emoji:"Og", cat:"atom", label:"Og - Oganesson",  desc:"Z=118. Dernier élément créé." },

  // MOLÉCULES
  "H₂":             { emoji:"💨", cat:"molecule",label:"H₂",             desc:"Dihydrogène." },
  "O₂":             { emoji:"🌬️", cat:"molecule",label:"O₂",             desc:"Dioxygène." },
  "N₂":             { emoji:"🫧", cat:"molecule",label:"N₂",             desc:"Diazote." },
  "Cl₂":            { emoji:"🟢", cat:"molecule",label:"Cl₂",            desc:"Dichlore." },
  "Eau":            { emoji:"💧", cat:"molecule",label:"H₂O",            desc:"Solvant universel." },
  "H₂S":            { emoji:"🦨", cat:"molecule",label:"H₂S",            desc:"Sulfure d'hydrogène." },
  "CO₂":            { emoji:"🌫️", cat:"molecule",label:"CO₂",            desc:"Gaz carbonique." },
  "CO":             { emoji:"☁️", cat:"molecule",label:"CO",             desc:"Monoxyde de carbone." },
  "Méthane":        { emoji:"🔥", cat:"molecule",label:"CH₄",            desc:"Gaz naturel." },
  "Éthane":         { emoji:"⛽", cat:"molecule",label:"C₂H₆",           desc:"Deuxième alcane." },
  "Ammoniac":       { emoji:"💭", cat:"molecule",label:"NH₃",            desc:"Haber-Bosch." },
  "Acide Chlorhydrique":{ emoji:"🧪",cat:"molecule",label:"HCl",         desc:"Acide fort." },
  "Acide Sulfurique":{ emoji:"⚗️",cat:"molecule",label:"H₂SO₄",         desc:"Acide industriel." },
  "NaCl":           { emoji:"🧂", cat:"molecule",label:"NaCl",           desc:"Sel de cuisine." },
  "SiO₂":           { emoji:"🪨", cat:"molecule",label:"SiO₂",           desc:"Quartz." },
  "Graphène":       { emoji:"🕸️", cat:"molecule",label:"Graphène",       desc:"Feuille 2D de carbone." },
  "Graphite":       { emoji:"✏️", cat:"molecule",label:"Graphite",       desc:"Crayon." },
  "Diamant":        { emoji:"💎", cat:"molecule",label:"Diamant",        desc:"Dureté Mohs 10." },
  "Fullerène":      { emoji:"⚽", cat:"molecule",label:"C₆₀",            desc:"Buckminsterfullerène." },
  "Eau Lourde":     { emoji:"🫙", cat:"molecule",label:"D₂O",            desc:"Modérateur de neutrons." },
  "Ozone":          { emoji:"🛡️", cat:"molecule",label:"O₃",             desc:"Couche d'ozone." },
  "Peroxyde H":     { emoji:"🫧", cat:"molecule",label:"H₂O₂",           desc:"Eau oxygénée." },
  "Glucose":        { emoji:"🍬", cat:"molecule",label:"C₆H₁₂O₆",       desc:"Photosynthèse." },
  "Éthanol":        { emoji:"🍶", cat:"molecule",label:"C₂H₅OH",         desc:"Alcool." },
  "Acide Aminé":    { emoji:"🧩", cat:"molecule",label:"Acide Aminé",    desc:"Brique des protéines." },
  "Protéine":       { emoji:"🦠", cat:"molecule",label:"Protéine",       desc:"Polymère d'acides aminés." },
  "Lipide":         { emoji:"💛", cat:"molecule",label:"Lipide",         desc:"Membranes cellulaires." },
  "ARN":            { emoji:"🔗", cat:"molecule",label:"ARN",            desc:"Monde ARN." },
  "ADN":            { emoji:"🧬", cat:"molecule",label:"ADN",            desc:"Double hélice." },

  // PHASES
  "Plasma":         { emoji:"☀️", cat:"phase",   label:"Plasma",         desc:"Matière ionisée." },
  "Gaz":            { emoji:"💨", cat:"phase",   label:"Gaz",            desc:"Atomes libres." },
  "Liquide":        { emoji:"🌊", cat:"phase",   label:"Liquide",        desc:"État intermédiaire." },
  "Solide":         { emoji:"🧱", cat:"phase",   label:"Solide",         desc:"Cristaux ou amorphes." },
  "Glace":          { emoji:"🧊", cat:"phase",   label:"Glace",          desc:"Eau solide." },
  "Glace Spatiale": { emoji:"❄️", cat:"phase",   label:"Glace Cosm.",    desc:"Grains interstellaires." },
  "Condensat BEC":  { emoji:"🌡️", cat:"phase",   label:"Condensat BEC",  desc:"Bose-Einstein." },
  "Matière Dégénérée":{ emoji:"💀",cat:"phase",  label:"Mat. Dégénérée", desc:"Naines blanches." },
  "Plasma QGP":     { emoji:"🌋", cat:"phase",   label:"Plasma QGP",     desc:"Quark-gluon plasma." },

  // STELLAIRE
  "Nébuleuse":      { emoji:"🌌", cat:"stellar", label:"Nébuleuse",      desc:"Nurserie stellaire." },
  "Proto-étoile":   { emoji:"🌟", cat:"stellar", label:"Proto-étoile",   desc:"Contraction gravitationnelle." },
  "Étoile T Tauri": { emoji:"⭐", cat:"stellar", label:"T Tauri",        desc:"Jeune étoile." },
  "Étoile":         { emoji:"⭐", cat:"stellar", label:"Étoile",         desc:"Fusion H→He." },
  "Naine Rouge":    { emoji:"🔴", cat:"stellar", label:"Naine Rouge",    desc:"La plus commune." },
  "Naine Jaune":    { emoji:"🌞", cat:"stellar", label:"Naine Jaune",    desc:"Notre Soleil." },
  "Géante Rouge":   { emoji:"🔶", cat:"stellar", label:"Géante Rouge",   desc:"H épuisé." },
  "Géante Bleue":   { emoji:"🔵", cat:"stellar", label:"Géante Bleue",   desc:"Étoile massive." },
  "Supergéante":    { emoji:"🔆", cat:"stellar", label:"Supergéante",    desc:">8 M☉." },
  "Naine Blanche":  { emoji:"⚪", cat:"stellar", label:"Naine Blanche",  desc:"Résidu C/O." },
  "Naine Noire":    { emoji:"⬛", cat:"stellar", label:"Naine Noire",    desc:"Naine blanche refroidie." },
  "Supernova Ia":   { emoji:"💥", cat:"stellar", label:"SN Type Ia",     desc:"Chandelle cosmique." },
  "Supernova II":   { emoji:"💥", cat:"stellar", label:"SN Type II",     desc:"Effondrement cœur de Fer." },
  "Rémanent SN":    { emoji:"🌀", cat:"stellar", label:"Rémanent SN",    desc:"Nébuleuse du Crabe." },
  "Étoile à Neutrons":{ emoji:"🎯",cat:"stellar",label:"Étoile à n.",    desc:"Densité nucléaire." },
  "Pulsar":         { emoji:"📡", cat:"stellar", label:"Pulsar",         desc:"Phare cosmique." },
  "Magnétar":       { emoji:"🧲", cat:"stellar", label:"Magnétar",       desc:"Champ B extrême." },
  "Kilonova":       { emoji:"💫", cat:"stellar", label:"Kilonova",       desc:"Fusion d'étoiles à neutrons." },
  "Trou Noir Stellaire":{ emoji:"🌑",cat:"stellar",label:"TN Stellaire", desc:"Effondrement gravitationnel." },
  "Trou Noir Sup.": { emoji:"🌑", cat:"stellar", label:"TN Supermassif", desc:"Au cœur des galaxies." },
  "Quasar":         { emoji:"✨", cat:"stellar", label:"Quasar",         desc:"Noyau galactique actif." },
  "Sursaut Gamma":  { emoji:"⚡", cat:"stellar", label:"Sursaut γ",      desc:"GRB." },
  "Onde Gravit.":   { emoji:"〰️", cat:"stellar", label:"Onde Grav.",     desc:"LIGO 2015." },

  // COSMIQUE
  "Poussière":      { emoji:"🌫️", cat:"cosmic",  label:"Poussière",      desc:"Grains sub-microniques." },
  "Astéroïde":      { emoji:"☄️", cat:"cosmic",  label:"Astéroïde",      desc:"Corps rocheux." },
  "Comète":         { emoji:"🌠", cat:"cosmic",  label:"Comète",         desc:"Boule de glace sale." },
  "Météorite":      { emoji:"🪨", cat:"cosmic",  label:"Météorite",      desc:"Fragment extraterrestre." },
  "Disque Proto.":  { emoji:"💿", cat:"cosmic",  label:"Disque Proto.",  desc:"Berceau des planètes." },
  "Planète Rocheuse":{ emoji:"🟤",cat:"cosmic",  label:"P. Rocheuse",    desc:"Silicatée." },
  "Planète Gazeuse":{ emoji:"🪐", cat:"cosmic",  label:"P. Gazeuse",     desc:"Géante H/He." },
  "Planète Glacée": { emoji:"🔵", cat:"cosmic",  label:"P. Glacée",      desc:"Géante de glace." },
  "Planète Tellurique":{ emoji:"🌍",cat:"cosmic",label:"P. Tellurique",  desc:"Zone habitable." },
  "Planète Océan":  { emoji:"🌊", cat:"cosmic",  label:"P. Océan",       desc:"Couverte d'eau." },
  "Lune":           { emoji:"🌙", cat:"cosmic",  label:"Lune",           desc:"Giant Impact." },
  "Anneau":         { emoji:"💍", cat:"cosmic",  label:"Anneau",         desc:"Débris en orbite." },
  "Océan":          { emoji:"🌊", cat:"cosmic",  label:"Océan",          desc:"Eau liquide." },
  "Atmosphère":     { emoji:"🌬️", cat:"cosmic",  label:"Atmosphère",     desc:"Enveloppe gazeuse." },
  "Système Sol.":   { emoji:"☀️", cat:"cosmic",  label:"Syst. Sol.",     desc:"Soleil + 8 planètes." },
  "Galaxie Naine":  { emoji:"✨", cat:"cosmic",  label:"Galaxie Naine",  desc:"Satellite des grandes." },
  "Galaxie":        { emoji:"🌌", cat:"cosmic",  label:"Galaxie",        desc:"Voie Lactée." },
  "Amas Galact.":   { emoji:"🌠", cat:"cosmic",  label:"Amas Galact.",   desc:"Milliers de galaxies." },
  "Toile Cosmique": { emoji:"🕸️", cat:"cosmic",  label:"Toile Cosm.",    desc:"Grande structure." },
  "Fond Diffus":    { emoji:"🌡️", cat:"cosmic",  label:"CMB",            desc:"Écho du Big Bang." },
  "Matière Noire":  { emoji:"👁️", cat:"cosmic",  label:"Mat. Noire",     desc:"27% de l'univers." },
  "Énergie Sombre": { emoji:"🌀", cat:"cosmic",  label:"Én. Sombre",     desc:"68% de l'univers." },
  "Univers":        { emoji:"🌌", cat:"cosmic",  label:"Univers",        desc:"TOUT." },
  "Vie":            { emoji:"🌱", cat:"cosmic",  label:"Vie",            desc:"LUCA." },
  "Intelligence":   { emoji:"🧠", cat:"cosmic",  label:"Intelligence",   desc:"Homo sapiens." },
};

// ============================================================
// PAIRES ANTIMATIÈRE - registre explicite matière ↔ antimatière
// ============================================================
const ANTIMATTER_PAIRS = {
  "Anti-Quark Up":      "Quark Up",
  "Anti-Quark Down":    "Quark Down",
  "Anti-Quark Strange": "Quark Strange",
  "Anti-Quark Charm":   "Quark Charm",
  "Anti-Quark Bottom":  "Quark Bottom",
  "Anti-Quark Top":     "Quark Top",
};

// ============================================================
// RECETTES 2 INGRÉDIENTS
// ============================================================
const RECIPES_2 = [

  // Quarks → mésons 
  { r:"Pion+",   a:"Quark Up",     b:"Anti-Quark Down",    eq:"u + d̄ → π⁺",  info:"Méson chargé." },
  { r:"Kaon",    a:"Quark Up",     b:"Anti-Quark Strange", eq:"u + s̄ → K⁺",  info:"Méson étrange." },
  { r:"Méson D", a:"Quark Charm",  b:"Anti-Quark Down",    eq:"c + d̄ → D⁺",  info:"Méson charme." },
  { r:"Méson B", a:"Quark Bottom", b:"Anti-Quark Up",      eq:"b + ū → B⁻",  info:"Méson beauté." },
  { r:"Pion0",   a:"Pion+",        b:"Neutron",            eq:"π⁺ + n → π⁰ + p", info:"Échange de charge." },
  { r:"Eta",     a:"Pion0",        b:"Gluon",              eq:"π⁰ + g → η",  info:"Méson neutre." },
  { r:"Charmonium", a:"Gluon",     b:"Quark Charm",        eq:"g + c → J/ψ", info:"cc̄." },
  { r:"Upsilon", a:"Gluon",        b:"Quark Bottom",       eq:"g + b → Υ",   info:"bb̄." },
  { r:"Glueball",a:"Gluon",        b:"Gluon",              eq:"g + g → glueball", info:"Hypothétique." },

  // Baryons étranges 
  { r:"Lambda",  a:"Kaon-",        b:"Proton",             eq:"K⁻ + p → Λ",  info:"Baryon étrange." },
  { r:"Sigma",   a:"Kaon-",        b:"Neutron",            eq:"K⁻ + n → Σ⁻", info:"Baryon étrange." },

  // Bosons et leptons 
  { r:"Muon",     a:"Pion-",       b:"Boson W",            eq:"π⁻ → μ⁻",     info:"Désintégration du pion." },
  { r:"Électron", a:"Boson W",     b:"Neutrino",           eq:"νₑ + W⁻ → e⁻", info:"Courant chargé." },
  { r:"Boson Higgs", a:"Boson Z",  b:"Boson Z",            eq:"ZZ → H",      info:"Production du Higgs." },

  // Chaîne des atomes : Élément + Proton → Élément suivant 
  { r:"Hydrogène",   a:"Proton",        b:"Électron", eq:"p + e⁻ → H",       info:"Recombinaison. Atome le plus simple." },
  { r:"Hélium",      a:"Hydrogène",     b:"Proton", eq:"H + p → He",       info:"Z=2. Chaîne proton." },
  { r:"Lithium",     a:"Hélium",        b:"Proton", eq:"He + p → Li",      info:"Z=3." },
  { r:"Béryllium",   a:"Lithium",       b:"Proton", eq:"Li + p → Be",      info:"Z=4." },
  { r:"Bore",        a:"Béryllium",     b:"Proton", eq:"Be + p → B",       info:"Z=5." },
  { r:"Carbone",     a:"Bore",          b:"Proton", eq:"B + p → C",        info:"Z=6." },
  { r:"Azote",       a:"Carbone",       b:"Proton", eq:"C + p → N",        info:"Z=7." },
  { r:"Oxygène",     a:"Azote",         b:"Proton", eq:"N + p → O",        info:"Z=8." },
  { r:"Fluor",       a:"Oxygène",       b:"Proton", eq:"O + p → F",        info:"Z=9." },
  { r:"Néon",        a:"Fluor",         b:"Proton", eq:"F + p → Ne",       info:"Z=10." },
  { r:"Sodium",      a:"Néon",          b:"Proton", eq:"Ne + p → Na",      info:"Z=11." },
  { r:"Magnésium",   a:"Sodium",        b:"Proton", eq:"Na + p → Mg",      info:"Z=12." },
  { r:"Aluminium",   a:"Magnésium",     b:"Proton", eq:"Mg + p → Al",      info:"Z=13." },
  { r:"Silicium",    a:"Aluminium",     b:"Proton", eq:"Al + p → Si",      info:"Z=14." },
  { r:"Phosphore",   a:"Silicium",      b:"Proton", eq:"Si + p → P",       info:"Z=15." },
  { r:"Soufre",      a:"Phosphore",     b:"Proton", eq:"P + p → S",        info:"Z=16." },
  { r:"Chlore",      a:"Soufre",        b:"Proton", eq:"S + p → Cl",       info:"Z=17." },
  { r:"Argon",       a:"Chlore",        b:"Proton", eq:"Cl + p → Ar",      info:"Z=18." },
  { r:"Potassium",   a:"Argon",         b:"Proton", eq:"Ar + p → K",       info:"Z=19." },
  { r:"Calcium",     a:"Potassium",     b:"Proton", eq:"K + p → Ca",       info:"Z=20." },
  { r:"Scandium",    a:"Calcium",       b:"Proton", eq:"Ca + p → Sc",      info:"Z=21." },
  { r:"Titane",      a:"Scandium",      b:"Proton", eq:"Sc + p → Ti",      info:"Z=22." },
  { r:"Vanadium",    a:"Titane",        b:"Proton", eq:"Ti + p → V",       info:"Z=23." },
  { r:"Chrome",      a:"Vanadium",      b:"Proton", eq:"V + p → Cr",       info:"Z=24." },
  { r:"Manganèse",   a:"Chrome",        b:"Proton", eq:"Cr + p → Mn",      info:"Z=25." },
  { r:"Fer",         a:"Manganèse",     b:"Proton", eq:"Mn + p → Fe",      info:"Z=26." },
  { r:"Cobalt",      a:"Fer",           b:"Proton", eq:"Fe + p → Co",      info:"Z=27." },
  { r:"Nickel",      a:"Cobalt",        b:"Proton", eq:"Co + p → Ni",      info:"Z=28." },
  { r:"Cuivre",      a:"Nickel",        b:"Proton", eq:"Ni + p → Cu",      info:"Z=29." },
  { r:"Zinc",        a:"Cuivre",        b:"Proton", eq:"Cu + p → Zn",      info:"Z=30." },
  { r:"Gallium",     a:"Zinc",          b:"Proton", eq:"Zn + p → Ga",      info:"Z=31." },
  { r:"Germanium",   a:"Gallium",       b:"Proton", eq:"Ga + p → Ge",      info:"Z=32." },
  { r:"Arsenic",     a:"Germanium",     b:"Proton", eq:"Ge + p → As",      info:"Z=33." },
  { r:"Sélénium",    a:"Arsenic",       b:"Proton", eq:"As + p → Se",      info:"Z=34." },
  { r:"Brome",       a:"Sélénium",      b:"Proton", eq:"Se + p → Br",      info:"Z=35." },
  { r:"Krypton",     a:"Brome",         b:"Proton", eq:"Br + p → Kr",      info:"Z=36." },
  { r:"Rubidium",    a:"Krypton",       b:"Proton", eq:"Kr + p → Rb",      info:"Z=37." },
  { r:"Strontium",   a:"Rubidium",      b:"Proton", eq:"Rb + p → Sr",      info:"Z=38." },
  { r:"Yttrium",     a:"Strontium",     b:"Proton", eq:"Sr + p → Y",       info:"Z=39." },
  { r:"Zirconium",   a:"Yttrium",       b:"Proton", eq:"Y + p → Zr",       info:"Z=40." },
  { r:"Niobium",     a:"Zirconium",     b:"Proton", eq:"Zr + p → Nb",      info:"Z=41." },
  { r:"Molybdène",   a:"Niobium",       b:"Proton", eq:"Nb + p → Mo",      info:"Z=42." },
  { r:"Technétium",  a:"Molybdène",     b:"Proton", eq:"Mo + p → Tc",      info:"Z=43." },
  { r:"Ruthénium",   a:"Technétium",    b:"Proton", eq:"Tc + p → Ru",      info:"Z=44." },
  { r:"Rhodium",     a:"Ruthénium",     b:"Proton", eq:"Ru + p → Rh",      info:"Z=45." },
  { r:"Palladium",   a:"Rhodium",       b:"Proton", eq:"Rh + p → Pd",      info:"Z=46." },
  { r:"Argent",      a:"Palladium",     b:"Proton", eq:"Pd + p → Ag",      info:"Z=47." },
  { r:"Cadmium",     a:"Argent",        b:"Proton", eq:"Ag + p → Cd",      info:"Z=48." },
  { r:"Indium",      a:"Cadmium",       b:"Proton", eq:"Cd + p → In",      info:"Z=49." },
  { r:"Étain",       a:"Indium",        b:"Proton", eq:"In + p → Sn",      info:"Z=50." },
  { r:"Antimoine",   a:"Étain",         b:"Proton", eq:"Sn + p → Sb",      info:"Z=51." },
  { r:"Tellure",     a:"Antimoine",     b:"Proton", eq:"Sb + p → Te",      info:"Z=52." },
  { r:"Iode",        a:"Tellure",       b:"Proton", eq:"Te + p → I",       info:"Z=53." },
  { r:"Xénon",       a:"Iode",          b:"Proton", eq:"I + p → Xe",       info:"Z=54." },
  { r:"Césium",      a:"Xénon",         b:"Proton", eq:"Xe + p → Cs",      info:"Z=55." },
  { r:"Baryum",      a:"Césium",        b:"Proton", eq:"Cs + p → Ba",      info:"Z=56." },
  { r:"Lanthane",    a:"Baryum",        b:"Proton", eq:"Ba + p → La",      info:"Z=57." },
  { r:"Cérium",      a:"Lanthane",      b:"Proton", eq:"La + p → Ce",      info:"Z=58." },
  { r:"Praséodyme",  a:"Cérium",        b:"Proton", eq:"Ce + p → Pr",      info:"Z=59." },
  { r:"Néodyme",     a:"Praséodyme",    b:"Proton", eq:"Pr + p → Nd",      info:"Z=60." },
  { r:"Prométhium",  a:"Néodyme",       b:"Proton", eq:"Nd + p → Pm",      info:"Z=61." },
  { r:"Samarium",    a:"Prométhium",    b:"Proton", eq:"Pm + p → Sm",      info:"Z=62." },
  { r:"Europium",    a:"Samarium",      b:"Proton", eq:"Sm + p → Eu",      info:"Z=63." },
  { r:"Gadolinium",  a:"Europium",      b:"Proton", eq:"Eu + p → Gd",      info:"Z=64." },
  { r:"Terbium",     a:"Gadolinium",    b:"Proton", eq:"Gd + p → Tb",      info:"Z=65." },
  { r:"Dysprosium",  a:"Terbium",       b:"Proton", eq:"Tb + p → Dy",      info:"Z=66." },
  { r:"Holmium",     a:"Dysprosium",    b:"Proton", eq:"Dy + p → Ho",      info:"Z=67." },
  { r:"Erbium",      a:"Holmium",       b:"Proton", eq:"Ho + p → Er",      info:"Z=68." },
  { r:"Thulium",     a:"Erbium",        b:"Proton", eq:"Er + p → Tm",      info:"Z=69." },
  { r:"Ytterbium",   a:"Thulium",       b:"Proton", eq:"Tm + p → Yb",      info:"Z=70." },
  { r:"Lutécium",    a:"Ytterbium",     b:"Proton", eq:"Yb + p → Lu",      info:"Z=71." },
  { r:"Hafnium",     a:"Lutécium",      b:"Proton", eq:"Lu + p → Hf",      info:"Z=72." },
  { r:"Tantale",     a:"Hafnium",       b:"Proton", eq:"Hf + p → Ta",      info:"Z=73." },
  { r:"Tungstène",   a:"Tantale",       b:"Proton", eq:"Ta + p → W",       info:"Z=74." },
  { r:"Rhénium",     a:"Tungstène",     b:"Proton", eq:"W + p → Re",       info:"Z=75." },
  { r:"Osmium",      a:"Rhénium",       b:"Proton", eq:"Re + p → Os",      info:"Z=76." },
  { r:"Iridium",     a:"Osmium",        b:"Proton", eq:"Os + p → Ir",      info:"Z=77." },
  { r:"Platine",     a:"Iridium",       b:"Proton", eq:"Ir + p → Pt",      info:"Z=78." },
  { r:"Or",          a:"Platine",       b:"Proton", eq:"Pt + p → Au",      info:"Z=79." },
  { r:"Mercure",     a:"Or",            b:"Proton", eq:"Au + p → Hg",      info:"Z=80." },
  { r:"Thallium",    a:"Mercure",       b:"Proton", eq:"Hg + p → Tl",      info:"Z=81." },
  { r:"Plomb",       a:"Thallium",      b:"Proton", eq:"Tl + p → Pb",      info:"Z=82." },
  { r:"Bismuth",     a:"Plomb",         b:"Proton", eq:"Pb + p → Bi",      info:"Z=83." },
  { r:"Polonium",    a:"Bismuth",       b:"Proton", eq:"Bi + p → Po",      info:"Z=84." },
  { r:"Astate",      a:"Polonium",      b:"Proton", eq:"Po + p → At",      info:"Z=85." },
  { r:"Radon",       a:"Astate",        b:"Proton", eq:"At + p → Rn",      info:"Z=86." },
  { r:"Francium",    a:"Radon",         b:"Proton", eq:"Rn + p → Fr",      info:"Z=87." },
  { r:"Radium",      a:"Francium",      b:"Proton", eq:"Fr + p → Ra",      info:"Z=88." },
  { r:"Actinium",    a:"Radium",        b:"Proton", eq:"Ra + p → Ac",      info:"Z=89." },
  { r:"Thorium",     a:"Actinium",      b:"Proton", eq:"Ac + p → Th",      info:"Z=90." },
  { r:"Protactinium",a:"Thorium",       b:"Proton", eq:"Th + p → Pa",      info:"Z=91." },
  { r:"Uranium",     a:"Protactinium",  b:"Proton", eq:"Pa + p → U",       info:"Z=92." },
  { r:"Neptunium",   a:"Uranium",       b:"Proton", eq:"U + p → Np",       info:"Z=93." },
  { r:"Plutonium",   a:"Neptunium",     b:"Proton", eq:"Np + p → Pu",      info:"Z=94." },
  { r:"Américium",   a:"Plutonium",     b:"Proton", eq:"Pu + p → Am",      info:"Z=95." },
  { r:"Curium",      a:"Américium",     b:"Proton", eq:"Am + p → Cm",      info:"Z=96." },
  { r:"Berkélium",   a:"Curium",        b:"Proton", eq:"Cm + p → Bk",      info:"Z=97." },
  { r:"Californium", a:"Berkélium",     b:"Proton", eq:"Bk + p → Cf",      info:"Z=98." },
  { r:"Einsteinium", a:"Californium",   b:"Proton", eq:"Cf + p → Es",      info:"Z=99." },
  { r:"Fermium",     a:"Einsteinium",   b:"Proton", eq:"Es + p → Fm",      info:"Z=100." },
  { r:"Mendélévium", a:"Fermium",       b:"Proton", eq:"Fm + p → Md",      info:"Z=101." },
  { r:"Nobélium",    a:"Mendélévium",   b:"Proton", eq:"Md + p → No",      info:"Z=102." },
  { r:"Lawrencium",  a:"Nobélium",      b:"Proton", eq:"No + p → Lr",      info:"Z=103." },
  { r:"Rutherfordium",a:"Lawrencium",   b:"Proton", eq:"Lr + p → Rf",      info:"Z=104." },
  { r:"Dubnium",     a:"Rutherfordium", b:"Proton", eq:"Rf + p → Db",      info:"Z=105." },
  { r:"Seaborgium",  a:"Dubnium",       b:"Proton", eq:"Db + p → Sg",      info:"Z=106." },
  { r:"Bohrium",     a:"Seaborgium",    b:"Proton", eq:"Sg + p → Bh",      info:"Z=107." },
  { r:"Hassium",     a:"Bohrium",       b:"Proton", eq:"Bh + p → Hs",      info:"Z=108." },
  { r:"Meitnérium",  a:"Hassium",       b:"Proton", eq:"Hs + p → Mt",      info:"Z=109." },
  { r:"Darmstadtium",a:"Meitnérium",    b:"Proton", eq:"Mt + p → Ds",      info:"Z=110." },
  { r:"Roentgenium", a:"Darmstadtium",  b:"Proton", eq:"Ds + p → Rg",      info:"Z=111." },
  { r:"Copernicium", a:"Roentgenium",   b:"Proton", eq:"Rg + p → Cn",      info:"Z=112." },
  { r:"Nihonium",    a:"Copernicium",   b:"Proton", eq:"Cn + p → Nh",      info:"Z=113." },
  { r:"Flérovium",   a:"Nihonium",      b:"Proton", eq:"Nh + p → Fl",      info:"Z=114." },
  { r:"Moscovium",   a:"Flérovium",     b:"Proton", eq:"Fl + p → Mc",      info:"Z=115." },
  { r:"Livermorium", a:"Moscovium",     b:"Proton", eq:"Mc + p → Lv",      info:"Z=116." },
  { r:"Tennesse",    a:"Livermorium",   b:"Proton", eq:"Lv + p → Ts",      info:"Z=117." },
  { r:"Oganesson",   a:"Tennesse",      b:"Proton", eq:"Ts + p → Og",      info:"Z=118. Dernier élément créé." },

  // Molécules simples 
  { r:"H₂",   a:"Hydrogène", b:"Hydrogène", eq:"H + H → H₂",           info:"Molécule la plus abondante." },
  { r:"O₂",   a:"Oxygène",   b:"Oxygène",   eq:"O + O → O₂",           info:"Photosynthèse." },
  { r:"N₂",   a:"Azote",     b:"Azote",     eq:"N + N → N₂",           info:"Triple liaison." },
  { r:"Cl₂",  a:"Chlore",    b:"Chlore",    eq:"Cl + Cl → Cl₂",        info:"Gaz toxique." },
  { r:"Ozone",a:"O₂",        b:"Oxygène",   eq:"O₂ + O → O₃",          info:"Couche d'ozone." },
  { r:"Eau",  a:"Hydrogène", b:"Oxygène",   eq:"2H₂ + O₂ → 2H₂O",      info:"Solvant universel." },
  { r:"H₂S",  a:"Hydrogène", b:"Soufre",    eq:"H₂ + S → H₂S",         info:"Odeur d'œuf pourri." },
  { r:"CO",   a:"Carbone",   b:"Oxygène",   eq:"2C + O₂ → 2CO",        info:"Toxique." },
  { r:"CO₂",  a:"Carbone",   b:"O₂",        eq:"C + O₂ → CO₂",         info:"Effet de serre." },
  { r:"Méthane", a:"Carbone", b:"Hydrogène",eq:"C + 2H₂ → CH₄",        info:"Gaz naturel." },
  { r:"Éthane",  a:"Méthane", b:"Méthane",  eq:"2CH₄ → C₂H₆ + H₂",    info:"Deuxième alcane." },
  { r:"Ammoniac",a:"Azote",   b:"Hydrogène",eq:"N₂ + 3H₂ → 2NH₃",      info:"Haber-Bosch." },
  { r:"Acide Chlorhydrique", a:"Hydrogène", b:"Chlore", eq:"H₂ + Cl₂ → 2HCl", info:"Acide fort." },
  { r:"NaCl", a:"Sodium",   b:"Chlore",  eq:"2Na + Cl₂ → 2NaCl",    info:"Sel de table." },
  { r:"SiO₂", a:"Silicium", b:"Oxygène", eq:"Si + O₂ → SiO₂",       info:"Quartz." },
  { r:"Graphène", a:"Carbone", b:"Carbone", eq:"C → feuille 2D",    info:"Nobel 2010." },
  { r:"Graphite", a:"Graphène",b:"Carbone", eq:"graphène × n → graphite", info:"Crayon." },
  { r:"Diamant",  a:"Graphite",b:"Planète Rocheuse", eq:"C (haute P) → diamant", info:"Dureté Mohs 10." },
  { r:"Fullerène",a:"Graphite",b:"Plasma", eq:"graphite + arc → C₆₀", info:"Nobel 1996." },
  { r:"Peroxyde H",a:"Eau",    b:"Oxygène", eq:"H₂O + ½O₂ → H₂O₂",    info:"Eau oxygénée." },

  // Molécules du vivant 
  { r:"Glucose",    a:"CO₂",         b:"Eau",         eq:"6CO₂ + 6H₂O + hν → C₆H₁₂O₆", info:"Photosynthèse." },
  { r:"Éthanol",    a:"Glucose",     b:"Vie",         eq:"C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂", info:"Fermentation." },
  { r:"Acide Aminé",a:"Ammoniac",    b:"Glucose",     eq:"NH₃ + sucre → acide aminé", info:"20 acides aminés." },
  { r:"Protéine",   a:"Acide Aminé", b:"Acide Aminé", eq:"aa + aa → peptide",  info:"Liaison peptidique." },
  { r:"Lipide",     a:"Éthane",      b:"Éthane",      eq:"chaînes → acide gras", info:"Membranes cellulaires." },
  { r:"ADN",        a:"ARN",         b:"Protéine",    eq:"ARN + transcriptase → ADN", info:"Double hélice." },

  // Phases 
  { r:"Condensat BEC", a:"Hélium", b:"Hélium", eq:"He → superfluide", info:"Nobel 2001." },
  { r:"Gaz",     a:"Hydrogène", b:"Hélium", eq:"H + He → gaz",       info:"Atomes libres." },
  { r:"Liquide", a:"Eau",       b:"Eau",    eq:"H₂O → liquide",      info:"Condition de vie." },
  { r:"Solide",  a:"SiO₂",      b:"SiO₂",   eq:"SiO₂ → cristal",     info:"Structure ordonnée." },
  { r:"Glace",   a:"Eau",       b:"Solide", eq:"H₂O (l) → H₂O (s)",  info:"Moins dense que l'eau." },
  { r:"Plasma",  a:"Gaz",       b:"Photon", eq:"gaz + hν → H⁺ + e⁻", info:"Intérieur des étoiles." },
  { r:"Matière Dégénérée", a:"Plasma", b:"Plasma", eq:"compression → pression de Fermi", info:"Naines blanches." },
  { r:"Étoile à Neutrons", a:"Matière Dégénérée", b:"Neutron", eq:"dégénérescence neutronique", info:"Densité nucléaire." },

  // Poussière, nébuleuses, étoiles 
  { r:"Poussière", a:"Carbone", b:"Silicium", eq:"C + Si → grains",    info:"Grains interstellaires." },
  { r:"Nébuleuse", a:"Gaz",     b:"Poussière", eq:"gaz + poussière → nuage", info:"Nurserie d'étoiles." },
  { r:"Proto-étoile", a:"Nébuleuse", b:"Plasma", eq:"contraction de Jeans", info:"Effondrement gravitationnel." },
  { r:"Étoile T Tauri", a:"Proto-étoile", b:"Plasma", eq:"proto-étoile → T Tauri", info:"Jeune étoile." },
  { r:"Étoile", a:"Étoile T Tauri", b:"H₂", eq:"→ séquence principale", info:"Fusion H." },
  { r:"Naine Rouge", a:"Étoile", b:"Hydrogène", eq:"M < 0,4 M☉",         info:"80 % des étoiles." },
  { r:"Naine Jaune", a:"Étoile", b:"Hélium",    eq:"0,8–1,2 M☉ → type G",info:"Notre Soleil." },
  { r:"Géante Bleue", a:"Étoile", b:"Nébuleuse",eq:"accrétion massive → type O/B", info:"Étoile massive." },
  { r:"Géante Rouge", a:"Naine Jaune", b:"Hélium", eq:"H épuisé → gonflement", info:"Le Soleil engloutira Vénus." },
  { r:"Supergéante", a:"Géante Bleue", b:"Hélium", eq:"combustion de He → supergéante", info:"Bételgeuse." },
  { r:"Naine Blanche", a:"Géante Rouge", b:"Nébuleuse", eq:"nébuleuse planétaire + naine blanche", info:"Résidu C/O." },
  { r:"Naine Noire", a:"Naine Blanche", b:"Fond Diffus", eq:"refroidissement total", info:"Aucune n'existe encore." },
  { r:"Supernova Ia", a:"Naine Blanche", b:"Étoile", eq:"accrétion → limite de Chandrasekhar", info:"Chandelle standard." },
  { r:"Supernova II", a:"Supergéante", b:"Fer", eq:"cœur de Fe → effondrement", info:"Forge les éléments lourds." },
  { r:"Rémanent SN", a:"Supernova II", b:"Nébuleuse", eq:"éjecta → nébuleuse", info:"Nébuleuse du Crabe." },
  { r:"Étoile à Neutrons", a:"Supernova II", b:"Neutron", eq:"cœur → étoile à neutrons", info:"10 km de rayon." },
  { r:"Pulsar", a:"Étoile à Neutrons", b:"Plasma", eq:"rotation → faisceau radio", info:"Phare cosmique." },
  { r:"Magnétar", a:"Pulsar", b:"Pulsar", eq:"dynamo → B > 10¹⁵ G",info:"Champ le plus fort." },
  { r:"Kilonova", a:"Étoile à Neutrons", b:"Étoile à Neutrons", eq:"fusion d'étoiles à neutrons", info:"GW170817. Or, platine, uranium." },
  { r:"Sursaut Gamma", a:"Kilonova", b:"Onde Gravit.", eq:"BNS → GRB court", info:"Événement le plus énergétique." },
  { r:"Trou Noir Stellaire", a:"Supernova II", b:"Supergéante", eq:"M > 25 M☉ → effondrement direct", info:"Singularité." },
  { r:"Trou Noir Sup.", a:"Trou Noir Stellaire", b:"Gaz", eq:"accrétion → SMBH", info:"Croissance hiérarchique." },
  { r:"Quasar", a:"Trou Noir Sup.", b:"Plasma", eq:"SMBH actif → quasar",info:"Disque d'accrétion." },
  { r:"Onde Gravit.", a:"Trou Noir Stellaire", b:"Trou Noir Stellaire", eq:"BH + BH → ondes gravitationnelles", info:"GW150914." },

  // Cosmique 
  { r:"Glace Spatiale", a:"Poussière", b:"Glace", eq:"grain + glace → manteau", info:"Manteaux de glace." },
  { r:"Astéroïde", a:"Poussière", b:"Poussière", eq:"accrétion → planétésimal", info:"Premiers corps solides." },
  { r:"Comète", a:"Glace Spatiale", b:"Poussière", eq:"glace + roche → noyau",   info:"Noyau ~10 km." },
  { r:"Météorite", a:"Astéroïde", b:"Atmosphère", eq:"entrée atmosphérique",    info:"Fragment extraterrestre." },
  { r:"Disque Proto.", a:"Proto-étoile", b:"Poussière", eq:"proto-étoile + poussière → disque", info:"ALMA." },
  { r:"Planète Rocheuse", a:"Disque Proto.", b:"Astéroïde", eq:"accrétion, 10⁸ ans", info:"Mercure, Vénus, Terre, Mars." },
  { r:"Planète Gazeuse", a:"Planète Rocheuse", b:"H₂", eq:"accrétion de gaz → géante", info:"Jupiter, Saturne." },
  { r:"Planète Glacée", a:"Planète Rocheuse", b:"Glace Spatiale", eq:"noyau + manteau de glaces", info:"Uranus, Neptune." },
  { r:"Planète Tellurique", a:"Planète Rocheuse", b:"Eau", eq:"roche + eau", info:"Zone habitable." },
  { r:"Planète Océan", a:"Planète Tellurique", b:"Océan", eq:"eau recouvre tout", info:"GJ 1214b." },
  { r:"Lune", a:"Planète Rocheuse", b:"Planète Rocheuse", eq:"Giant Impact, 4,5 Ga", info:"Théia." },
  { r:"Anneau", a:"Planète Gazeuse", b:"Poussière", eq:"limite de Roche",         info:"Satellite déchiré." },
  { r:"Océan", a:"Comète", b:"Planète Rocheuse", eq:"livraison d'eau par comètes", info:"Rosetta." },
  { r:"Atmosphère", a:"Planète Rocheuse", b:"Azote", eq:"dégazage volcanique",     info:"N₂ + CO₂ + H₂O." },
  { r:"Ozone", a:"Atmosphère", b:"O₂", eq:"O₂ + UV → O₃",            info:"Bouclier UV." },
  { r:"Système Sol.", a:"Étoile", b:"Planète Rocheuse", eq:"étoile + disque planétaire", info:"100 Ma d'accrétion." },
  { r:"Galaxie", a:"Système Sol.", b:"Système Sol.", eq:"milliards d'étoiles",     info:"Voie Lactée." },
  { r:"Galaxie Naine", a:"Système Sol.", b:"Matière Noire", eq:"halo sombre + étoiles", info:"Galaxies naines." },
  { r:"Galaxie", a:"Galaxie", b:"Galaxie Naine", eq:"fusion cannibale",        info:"Naine du Sagittaire." },
  { r:"Amas Galact.", a:"Galaxie", b:"Matière Noire", eq:"halo + galaxies",         info:"La matière noire lie les galaxies." },
  { r:"Toile Cosmique", a:"Amas Galact.", b:"Amas Galact.", eq:"filaments + superamas", info:"Grande structure." },
  { r:"Fond Diffus", a:"Plasma", b:"Photon", eq:"recombinaison → CMB",     info:"380 000 ans." },
  { r:"Matière Noire", a:"Boson Higgs", b:"Neutrino", eq:"portail du Higgs (hypothétique)", info:"27 % de l'univers." },
  { r:"Énergie Sombre", a:"Boson Higgs", b:"Boson Higgs", eq:"énergie du vide (hypothétique)", info:"68 % de l'univers." },
  { r:"Univers", a:"Toile Cosmique", b:"Énergie Sombre", eq:"structure + Λ → expansion", info:"13,8 Ga." },

  // Vie 
  { r:"Vie", a:"Océan", b:"ARN", eq:"sources hydrothermales → LUCA", info:"Monde ARN." },
  { r:"Vie", a:"ADN", b:"Protéine", eq:"ADN + enzymes → cellule", info:"Information + catalyse." },
  { r:"O₂", a:"Vie", b:"CO₂", eq:"photosynthèse → O₂",      info:"Cyanobactéries." },
  { r:"Intelligence", a:"Vie", b:"Vie", eq:"évolution → cerveau",     info:"Darwin, 1859." },
  { r:"Univers", a:"Intelligence", b:"Univers", eq:"conscience cosmique",     info:"L'univers se comprend." },
];

// ============================================================
// RECETTES 3 INGRÉDIENTS
// ============================================================
const RECIPES_3 = [
  { r:"Proton",  a:"Quark Up",  b:"Quark Up",  c:"Quark Down",    eq:"uud → proton",  info:"2 Up + 1 Down." },
  { r:"Neutron", a:"Quark Up",  b:"Quark Down",c:"Quark Down",    eq:"udd → neutron", info:"1 Up + 2 Down." },
  { r:"Oméga",   a:"Quark Strange",b:"Quark Strange",c:"Quark Strange", eq:"sss → Ω⁻", info:"Prédit par Gell-Mann." },
  { r:"Lambda",  a:"Quark Up",  b:"Quark Down",c:"Quark Strange", eq:"uds → Λ",       info:"Baryon étrange." },
  { r:"Sigma",   a:"Quark Up",  b:"Quark Up",  c:"Quark Strange", eq:"uus → Σ⁺",      info:"Baryon étrange." },
  { r:"Delta",   a:"Quark Up",  b:"Quark Up",  c:"Quark Up",      eq:"uuu → Δ⁺⁺",     info:"Résonance." },

  { r:"Eau",     a:"Hydrogène", b:"Hydrogène", c:"Oxygène",    eq:"2H + O → H₂O",    info:"La molécule de la vie." },
  { r:"Méthane", a:"Carbone",   b:"Hydrogène", c:"Hydrogène",  eq:"C + 2H₂ → CH₄",   info:"Atmosphère de Titan." },
  { r:"Glucose", a:"CO₂",       b:"Eau",       c:"Photon",     eq:"CO₂ + H₂O + hν → C₆H₁₂O₆", info:"Photosynthèse." },
  { r:"Acide Sulfurique", a:"Soufre", b:"O₂", c:"Eau", eq:"S + 3/2 O₂ + H₂O → H₂SO₄", info:"Acide industriel." },
  { r:"Acide Aminé", a:"Méthane", b:"Ammoniac", c:"Eau", eq:"CH₄ + NH₃ + H₂O → acides aminés", info:"Miller-Urey." },
  { r:"ARN",     a:"Glucose",   b:"Phosphore", c:"Ammoniac",   eq:"sucre + phosphate + base → ARN", info:"Du gène à la protéine." },
  { r:"Protéine",a:"Acide Aminé",b:"Acide Aminé",c:"Acide Aminé", eq:"3 aa → protéine", info:"Chaîne peptidique." },
  { r:"Vie",     a:"ARN",       b:"Lipide",    c:"Eau",        eq:"ARN + membrane + eau → LUCA", info:"Protocellule." },

  { r:"Kilonova", a:"Étoile à Neutrons",b:"Étoile à Neutrons",c:"Trou Noir Stellaire", eq:"BNS + BH → kilonova", info:"Fusion extrême." },
  { r:"Nébuleuse", a:"Gaz",       b:"Gaz",       c:"Poussière",  eq:"2 gaz + poussière", info:"Nuage moléculaire géant." },

  { r:"Planète Rocheuse", a:"Astéroïde", b:"Astéroïde", c:"Astéroïde",  eq:"3 planétésimaux", info:"Accrétion runaway." },
  { r:"Planète Tellurique", a:"Planète Rocheuse", b:"Océan", c:"Atmosphère", eq:"roche + eau + atmosphère", info:"Zone habitable." },
];

// ============================================================
// ANTIMATIÈRE - génération auto (leptons, hadrons, atomes)
// ============================================================
const ANTI_CATS = ["quark", "lepton", "hadron", "atom"];

const SELF_CONJUGATE = new Set([
  "Photon","Gluon","Boson W","Boson Z","Boson Higgs",
  "Pion0","Eta","Charmonium","Upsilon","Glueball"
]);

const ANTI_SPECIAL = {
  "Électron": { key:"Positron",    label:"Positron e⁺",   desc:"Antiélectron." },
  "Proton":   { key:"Antiproton",  label:"Antiproton p̄",  desc:"Découvert en 1955." },
  "Neutron":  { key:"Antineutron", label:"Antineutron n̄", desc:"Fait d'antiquarks." },
  "Pion+":    { key:"Pion-",       label:"Pion π⁻",       desc:"Antiparticule du π⁺." },
  "Kaon":     { key:"Kaon-",       label:"Kaon K⁻",       desc:"Antiparticule du K⁺." },
  "Neutrino": { key:"Anti-Neutrino", label:"Antineutrino ν̄", desc:"Émis dans la désintégration β⁻." },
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
  ELEMENTS[key] = { emoji: src.emoji, cat: src.cat, label, desc };
  ANTIMATTER_PAIRS[key] = n;
  ANTI_OF[n] = key;
  ANTI_OF[key] = n;
});

const mirrorName = n => ANTI_OF[n] || (SELF_CONJUGATE.has(n) ? n : null);

(function mirrorRecipes() {
  const keyOf = (...xs) => xs.filter(Boolean).sort().join("|||");

  const seen2 = new Set(RECIPES_2.map(r => keyOf(r.a, r.b)));
  RECIPES_2.slice().forEach(rec => {
    const a = mirrorName(rec.a), b = mirrorName(rec.b), r = mirrorName(rec.r);
    if (!a || !b || !r) return;
    if (a === rec.a && b === rec.b) return;
    const k = keyOf(a, b);
    if (seen2.has(k)) return;
    seen2.add(k);
    RECIPES_2.push({ a, b, r, eq: "(antimatière) " + rec.eq, info: "Version antimatière. " + rec.info });
  });

  const seen3 = new Set(RECIPES_3.map(r => keyOf(r.a, r.b, r.c)));
  RECIPES_3.slice().forEach(rec => {
    const a = mirrorName(rec.a), b = mirrorName(rec.b), c = mirrorName(rec.c), r = mirrorName(rec.r);
    if (!a || !b || !c || !r) return;
    if (a === rec.a && b === rec.b && c === rec.c) return;
    const k = keyOf(a, b, c);
    if (seen3.has(k)) return;
    seen3.add(k);
    RECIPES_3.push({ a, b, c, r, eq: "(antimatière) " + rec.eq, info: "Version antimatière. " + rec.info });
  });
})();

Object.keys(ELEMENTS).forEach(n => {
  const e = ELEMENTS[n];
  if (!["quark", "lepton"].includes(e.cat) || !ANTI_OF[n] || !ELEMENTS[n].starter) return;
  RECIPES_2.push({
    a: "Photon", b: n, r: ANTI_OF[n],
    eq: "γ → " + e.label + " + " + ELEMENTS[ANTI_OF[n]].label,
    info: "Création de paires."
  });
});
RECIPES_2.push({
  a: "Photon", b: "Photon", r: "Positron",
  eq: "γ + γ → e⁺ + e⁻",
  info: "Création de paires."
});

// ============================================================
// BUILD LOOKUP MAPS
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

function findRecipe2(a, b) {
  return MAP_2[[a, b].sort().join("|||")] || null;
}

function findRecipe3(a, b, c) {
  return MAP_3[[a, b, c].sort().join("|||")] || null;
}

function isAntiPair(a, b) {
  return (ANTIMATTER_PAIRS[a] === b) || (ANTIMATTER_PAIRS[b] === a);
}
