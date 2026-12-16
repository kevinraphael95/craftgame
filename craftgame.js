/* ==========================================================================
   CRAFT GAME — craftgame.js  (la logique du jeu)
   ==========================================================================

   ► C'EST QUOI ?
   Un jeu de fusion d'éléments (style Little Alchemy / Infinite Craft).
   On part de particules de base et on les combine pour découvrir de
   nouveaux éléments :
   quarks → hadrons → noyaux → atomes → molécules → phases → étoiles → cosmos → vie

   ► LES 4 FICHIERS DU PROJET
   - index.html    la page (sidebar, zone de jeu, fenêtres, panneau mobile)
   - style.css     les couleurs, animations, thème clair/sombre, version mobile
   - data.js       les DONNÉES : éléments + recettes (voir plus bas)
   - craftgame.js  CE FICHIER : tout ce qui bouge (clics, glisser, fusion, sauvegarde)

   ► COMMENT JOUER
   - Clic sur un élément (sidebar)       → pose une carte au milieu de la zone
   - Glisser un élément (sidebar)        → pose la carte où on lâche
   - Glisser une carte près d'une autre  → au lâcher, on essaie de les fusionner
        halo VERT   = une fusion à 2 existe
        halo BLEU   = une fusion à 3 existe
        halo ORANGE = aucune réaction connue
   - Antimatière + matière               → ANNIHILATION (détruit tout dans 200px)
   - Double-clic sur une carte           → la duplique
   - Clic droit sur une carte            → la supprime
   - Glisser une carte sur la sidebar    → la supprime (panneau du bas sur mobile)
   - Boutons : thème clair/sombre, recettes, reset, vider, sidebar gauche/droite

   --------------------------------------------------------------------------
   ► LES DONNÉES (définies dans data.js, utilisées ici)
   --------------------------------------------------------------------------

   1) ELEMENTS — le catalogue de tous les éléments du jeu :

      "Quark Up": { emoji:"🔴", cat:"quark", label:"Quark u", desc:"...", starter:true }
       └─ la CLÉ ("Quark Up") = nom interne. C'est CE nom qu'on utilise dans
          les recettes et dans le code (discovered, cards[].name, etc.)

        emoji   : icône affichée sur la carte
        cat     : catégorie → décide la couleur ET le filtre de la sidebar
                  (quark, lepton, boson, hadron, nucleus, atom,
                   molecule, phase, stellar, cosmic)
        label   : nom AFFICHÉ au joueur (peut différer de la clé)
        desc    : petite description de l'élément
        starter : true = disponible dès le début (pas besoin de le découvrir)

   2) RECIPES_2 — les recettes à 2 ingrédients. Chaque recette est un objet :

      { a:"Hydrogène", b:"Oxygène", r:"Eau", eq:"2H₂ + O₂ → 2H₂O", info:"Solvant universel." }

        a    : 1er ingrédient   (nom interne, = une clé de ELEMENTS)
        b    : 2e ingrédient    (idem)
        r    : RÉSULTAT         (idem)
        eq   : l'équation, affichée dans la fenêtre "Nouveau !"
        info : le texte explicatif, affiché dans la même fenêtre

      L'ordre n'a pas d'importance : a+b marche aussi bien que b+a.
      On peut mettre deux fois le même ingrédient (a = b).

   3) RECIPES_3 — pareil mais avec 3 ingrédients : { a, b, c, r, eq, info }

   4) ANTIMATTER_PAIRS — les paires qui s'annihilent :
      { "Positron": "Électron", "Antiproton": "Proton" }

   5) Fonctions fournies par data.js :
      findRecipe2(a, b)    → la recette trouvée, ou null
      findRecipe3(a, b, c) → idem à 3
      isAntiPair(a, b)     → true si ce sont une particule et son antiparticule

   --------------------------------------------------------------------------
   ► LES VARIABLES IMPORTANTES (en haut du fichier)
   --------------------------------------------------------------------------
   discovered   Set des noms d'éléments déjà découverts (affichés en sidebar)
   newElements  Set des éléments découverts mais pas encore cliqués (pastille verte)
   foundRecipes Set des recettes réellement RÉUSSIES par le joueur (clé = ingrédients + résultat).
                C'est ce Set qui alimente la fenêtre "Recettes" (2 ET 3 ingrédients).
   cards        tableau des cartes posées sur la zone de jeu. Chaque carte :
                  { id, name, x, y, el }
                  id   = numéro unique de la carte
                  name = nom interne de l'élément (clé de ELEMENTS)
                  x, y = position en pixels dans la zone de jeu
                  el   = l'élément HTML (div) correspondant
   fusionCount  nombre total de fusions faites
   FUSE_DIST    distance (80px) sous laquelle deux cartes sont "proches"

   ► SAUVEGARDE (localStorage du navigateur)
   qc3_disc    éléments découverts      qc3_fc     nombre de fusions
   qc3_rec     recettes réussies        qc3_theme   "dark" ou "light"
   qc3_sound   "on" ou "off" (son)

   --------------------------------------------------------------------------
   ► ORGANISATION DU FICHIER (dans l'ordre)
   --------------------------------------------------------------------------
    1. ÉTAT              variables, init, sauvegarde/chargement, reset, vider
    2. SIDEBAR           liste des éléments (desktop puis mobile), filtres, recherche
    3. CANVAS            créer / supprimer une carte
    4. DRAG DES CARTES   déplacer une carte, halos, détection de fusion
    5. ANNIHILATION      explosion antimatière + effets
    6. FUSION            doFusion : consomme les cartes, crée le résultat
    7. DROP              glisser un élément de la sidebar vers la zone (desktop)
    8. STATS / MODAL / TOAST / PARTICULES   interface et effets
    9. FOND QUANTIQUE    points ondulants + symboles (ψ, Ω, ħ…) en canvas 2D
   10. BOOT              démarrage (DOMContentLoaded) : init, thème, mobile
   11. RESIZER           redimensionner la sidebar à la souris
   12. RECETTES          fenêtre "recettes découvertes"
   13. SIDEBAR G/D       déplacer la sidebar à gauche ou à droite
   14. SON               bruitages générés par code (Web Audio), bouton 🔊/🔇

   ► À SAVOIR
   - Priorité à la fusion : annihilation > fusion à 3 > fusion à 2 > échec (secousse).
   - La fusion ne se lance que si la carte a bougé de plus de 5px.
   - Mobile = écran ≤ 680px de large (panneau du bas à la place de la sidebar).
   - Le menu clic droit du navigateur est désactivé (clic droit = supprimer).
   - Ajouter du contenu = modifier data.js seulement (ELEMENTS + recette).
     Rien à toucher dans ce fichier.
   ========================================================================== */

'use strict'; // mode strict : le navigateur signale plus d'erreurs de code

// ============================================================
// 1. ÉTAT — variables globales + init / sauvegarde / reset
// ============================================================
let discovered   = new Set();  // éléments découverts (noms internes)
let newElements  = new Set();  // éléments "nouveaux" (pastille verte en sidebar)
let foundRecipes = new Set();  // recettes réussies par le joueur (voir recipeKey)
let activeFilt   = "all";      // filtre de catégorie actif (sidebar desktop)
let fusionCount  = 0;          // nombre de fusions faites
let cards        = [];         // cartes présentes sur la zone de jeu
let nextCardId   = 0;          // compteur pour donner un id unique aux cartes

// Clé unique d'une recette = ingrédients triés + résultat.
// (L'ordre des ingrédients n'a pas d'importance, comme dans data.js.)
function recipeKey(rec) {
  return [rec.a, rec.b, rec.c].filter(Boolean).sort().join("|||") + "=>" + rec.r;
}

// Remet le jeu à zéro (en mémoire), puis recharge la sauvegarde
function init() {
  discovered.clear();
  newElements.clear();
  foundRecipes.clear();
  fusionCount = 0;
  cards = [];
  nextCardId = 0;
  // On débloque tous les éléments marqués "starter" dans data.js
  Object.entries(ELEMENTS).forEach(([n,e]) => { if(e.starter) discovered.add(n); });
  document.getElementById("canvas-area").innerHTML = ""; // vide la zone de jeu
  updateHint();
  renderSidebar();
  updateStats();
  loadState(); // ajoute par-dessus ce qui était sauvegardé
}

// Sauvegarde la progression dans le navigateur
function saveState() {
  try {
    localStorage.setItem("qc3_disc", JSON.stringify([...discovered]));
    localStorage.setItem("qc3_fc", fusionCount);
    localStorage.setItem("qc3_rec", JSON.stringify([...foundRecipes]));
  } catch(e) {} // si localStorage est bloqué, on ignore
}

// Recharge la progression sauvegardée
function loadState() {
  try {
    const s = localStorage.getItem("qc3_disc");
    const f = localStorage.getItem("qc3_fc");
    const r = localStorage.getItem("qc3_rec");
    // On ne garde que les éléments qui existent encore dans ELEMENTS
    if (s) JSON.parse(s).forEach(n => { if(ELEMENTS[n]) discovered.add(n); });
    if (f) fusionCount = parseInt(f)||0;
    if (r) JSON.parse(r).forEach(k => foundRecipes.add(k));
    renderSidebar();
    updateStats();
  } catch(e) {}
}

// Bouton Reset : efface la sauvegarde (après confirmation) et relance le jeu
function resetGame() {
  if (!confirm("Réinitialiser toute la progression ?")) return;
  localStorage.removeItem("qc3_disc");
  localStorage.removeItem("qc3_fc");
  localStorage.removeItem("qc3_rec");
  init();
}

// Bouton Vider : enlève toutes les cartes de la zone de jeu (sans toucher à la progression)
function clearCanvas() {
  cards.forEach(c => c.el.remove());
  cards = [];
  updateHint();
}

// ============================================================
// 2. SIDEBAR — liste des éléments découverts
// ============================================================

// Ordre d'affichage des catégories dans la sidebar
const CAT_ORDER = ["quark","lepton","boson","hadron","nucleus","atom","molecule","phase","stellar","cosmic"];

// Dessine la liste de la sidebar (version desktop)
function renderSidebar() {
  const search = document.getElementById("srch").value.toLowerCase().trim();
  const list   = document.getElementById("el-list");

  // 1) On garde les éléments découverts qui passent le filtre ET la recherche
  // 2) On les trie : d'abord par catégorie (CAT_ORDER), puis par ordre alphabétique
  const items  = [...discovered]
    .filter(n => {
      const e = ELEMENTS[n]; if(!e) return false;
      if(activeFilt !== "all" && e.cat !== activeFilt) return false;
      if(search && !n.toLowerCase().includes(search) && !(e.label||"").toLowerCase().includes(search)) return false;
      return true;
    })
    .sort((a,b) => (CAT_ORDER.indexOf(ELEMENTS[a].cat) - CAT_ORDER.indexOf(ELEMENTS[b].cat)) || a.localeCompare(b,"fr"));

  list.innerHTML = "";
  items.forEach(name => {
    const e    = ELEMENTS[name];
    const chip = document.createElement("div");  // une "pastille" d'élément
    chip.className    = "el-chip";
    chip.dataset.cat  = e.cat;   // le CSS colore selon data-cat
    chip.dataset.name = name;
    chip.draggable    = true;    // glisser-déposer HTML5 (souris)
    chip.innerHTML = `
      <span class="chip-emoji">${e.emoji}</span>
      <div class="chip-info"><div class="chip-name">${e.label}</div></div>
      ${newElements.has(name) ? '<span class="chip-new"></span>' : ""}
    `;
    // Clic = on pose la carte et on retire la pastille "nouveau"
    chip.addEventListener("click", () => { newElements.delete(name); renderSidebar(); spawnCard(name); });
    // Début du glisser : on stocke le nom, lu plus tard dans le "drop" (section 7)
    chip.addEventListener("dragstart", ev => {
      ev.dataTransfer.setData("spawn", name);
      ev.dataTransfer.effectAllowed = "copy";
      // Image de glisser personnalisée : sans ça, le navigateur capture parfois
      // TOUTE la sidebar (bug avec les pastilles qui zooment au survol).
      // On fabrique une vraie petite carte, cachée hors écran, qui sert d'aperçu.
      const ghost = document.createElement("div");
      ghost.className = "canvas-card";
      ghost.dataset.cat = e.cat;
      ghost.innerHTML = `<span class="cc-emoji">${e.emoji}</span><span class="cc-name">${e.label}</span>`;
      ghost.style.cssText = "position:fixed;top:-300px;left:-300px;pointer-events:none;animation:none;";
      document.body.appendChild(ghost);
      // 55 / 18 = même décalage que dans le "drop" : la carte tombe pile sous l'aperçu
      ev.dataTransfer.setDragImage(ghost, 55, 18);
      setTimeout(() => ghost.remove(), 0); // on enlève la carte cachée juste après
    });
    list.appendChild(chip);
  });

  renderMobile(); // on garde la version mobile synchronisée
}

let activeFiltMobile = "all"; // filtre actif du panneau mobile

// Clic sur un bouton de filtre (mobile)
function setFiltMobile(btn) {
  activeFiltMobile = btn.dataset.f;
  document.querySelectorAll("#bottom-panel .filt").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  renderMobile();
}

// Dessine la liste du panneau du bas (version mobile) + gère le glisser tactile
function renderMobile() {
  const list = document.getElementById("el-list-mobile");
  if (!list) return;
  const search = (document.getElementById("srch-mobile")?.value || "").toLowerCase().trim();
  // Même filtre + tri que la version desktop
  const items = [...discovered]
    .filter(n => {
      const e = ELEMENTS[n]; if(!e) return false;
      if(activeFiltMobile !== "all" && e.cat !== activeFiltMobile) return false;
      if(search && !n.toLowerCase().includes(search) && !(e.label||"").toLowerCase().includes(search)) return false;
      return true;
    })
    .sort((a,b) => (CAT_ORDER.indexOf(ELEMENTS[a].cat) - CAT_ORDER.indexOf(ELEMENTS[b].cat)) || a.localeCompare(b,"fr"));

  list.innerHTML = "";
  items.forEach(name => {
    const e = ELEMENTS[name];
    const chip = document.createElement("div");
    chip.className = "el-chip";
    chip.dataset.cat = e.cat;
    chip.dataset.name = name;
    chip.innerHTML = `
      <span class="chip-emoji">${e.emoji}</span>
      <div class="chip-info"><div class="chip-name">${e.label}</div></div>
      ${newElements.has(name) ? '<span class="chip-new"></span>' : ""}
    `;

    // Tap = on pose la carte au centre
    chip.addEventListener("click", () => { newElements.delete(name); renderMobile(); spawnCard(name); });

    // --- Glisser au doigt vers la zone de jeu ---
    // (le glisser HTML5 ne marche pas au tactile, on le refait à la main)
    let touchStartX, touchStartY, touchMoved, ghost2; // ghost2 = carte "fantôme" qui suit le doigt

    chip.addEventListener("touchstart", ev => {
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
      touchMoved = false;
      ghost2 = null;
    }, { passive: true });

    chip.addEventListener("touchmove", ev => {
      const t = ev.touches[0];
      const dx = Math.abs(t.clientX - touchStartX);
      const dy = Math.abs(t.clientY - touchStartY);
      // Mouvement surtout horizontal = le joueur fait défiler la liste → on laisse faire
      if (!touchMoved && dx > dy && dx > 8) return;
      // Mouvement vertical (> 8px) = il glisse l'élément vers la zone de jeu
      if (dx > 8 || dy > 8) {
        ev.preventDefault(); // bloque le défilement de la page
        touchMoved = true;
        // On crée le fantôme une seule fois
        if (!ghost2) {
          ghost2 = document.createElement("div");
          ghost2.className = "canvas-card dragging";
          ghost2.dataset.cat = e.cat;
          ghost2.innerHTML = `<span class="cc-emoji">${e.emoji}</span><span class="cc-name">${e.label}</span>`;
          ghost2.style.cssText = `position:fixed;z-index:9999;pointer-events:none;opacity:.85;`;
          document.body.appendChild(ghost2);
        }
        // Le fantôme suit le doigt
        ghost2.style.left = (t.clientX - 50) + "px";
        ghost2.style.top  = (t.clientY - 20) + "px";
        // Halo vert sur les cartes proches du doigt
        const area = canvasArea();
        const rect = area.getBoundingClientRect();
        const mx = t.clientX - rect.left;  // position du doigt DANS la zone de jeu
        const my = t.clientY - rect.top;
        cards.forEach(c => {
          const d = Math.sqrt((c.x-mx)**2 + (c.y-my)**2);
          c.el.classList.toggle("near", d < FUSE_DIST);
        });
      }
    }, { passive: false });

    chip.addEventListener("touchend", ev => {
      // Nettoyage : on retire le fantôme et les halos
      if (ghost2) ghost2.remove();
      ghost2 = null;
      cards.forEach(c => c.el.classList.remove("near"));
      if (!touchMoved) return; // simple tap → c'est le "click" qui s'en occupe
      const t = ev.changedTouches[0];
      // Lâché sur le panneau du bas ou au-dessus de la zone de jeu → on annule
      const bp = document.getElementById("bottom-panel")?.getBoundingClientRect();
      if (bp && t.clientY > bp.top) return;
      const area = canvasArea();
      const rect = area.getBoundingClientRect();
      if (t.clientY < rect.top) return;
      // Sinon on pose la carte à l'endroit du lâcher
      newElements.delete(name);
      renderMobile();
      spawnCard(name, t.clientX - rect.left - 50, t.clientY - rect.top - 20);
    });

    list.appendChild(chip);
  });
}

// Clic sur un bouton de filtre (desktop)
function setFilt(btn) {
  activeFilt = btn.dataset.f;  // data-f = la catégorie voulue ("all", "quark"…)
  document.querySelectorAll(".filt").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  renderSidebar();
}

// ============================================================
// 3. CANVAS — créer / supprimer des cartes
// ============================================================

// Raccourci : renvoie la zone de jeu (#canvas-area)
const canvasArea = () => document.getElementById("canvas-area");

// Crée une carte pour l'élément "name" à la position (x, y).
// Sans x/y : près du centre, avec un peu de hasard pour ne pas empiler les cartes.
function spawnCard(name, x, y, silent) {
  const area = canvasArea();
  const rect = area.getBoundingClientRect();
  if (x === undefined) x = rect.width  / 2 - 55 + (Math.random()-0.5)*120;
  if (y === undefined) y = rect.height / 2 - 20 + (Math.random()-0.5)*80;

  const e   = ELEMENTS[name];
  const id  = nextCardId++;                  // id unique
  const div = document.createElement("div"); // l'élément HTML de la carte
  div.className = "canvas-card";
  div.dataset.id   = id;
  div.dataset.name = name;
  div.dataset.cat  = e.cat;
  div.style.left   = x + "px";
  div.style.top    = y + "px";
  div.innerHTML = `
    <span class="cc-emoji">${e.emoji}</span>
    <span class="cc-name">${e.label}</span>
  `;

  // Clic droit = supprimer la carte
  div.addEventListener("contextmenu", ev => {
    ev.preventDefault();
    flashRemove(id);
  });

  // (Double-clic / double-tap = dupliquer : géré dans makeDraggable)

  makeDraggable(div, id);  // rend la carte déplaçable (section 4)
  area.appendChild(div);
  const card = { id, name, x, y, el: div };
  cards.push(card); // on l'enregistre dans le tableau
  updateHint();
  if (!silent) SFX.spawn(); // petit "pop" (silent = true quand un autre son joue déjà)
  return card;
}

// Duplique une carte. Les copies s'empilent en cascade (+20px) SOUS la dernière
// copie, comme un paquet de cartes. Si la carte ou sa dernière copie a été
// déplacée depuis, on repart de la carte elle-même, à son nouvel emplacement.
function duplicateCard(id) {
  const c = cards.find(c => c.id === id);
  if (!c) return;

  // Par défaut : on part de la carte elle-même
  let base = c;
  // On continue la cascade seulement si rien n'a bougé depuis la dernière copie
  const d = c.lastDup, at = c.dupAt;
  if (d && at && cards.includes(d) &&
      c.x === at.cx && c.y === at.cy && d.x === at.dx && d.y === at.dy) {
    base = d;
  }

  // Position : +20px, et si une carte est déjà pile là, on décale encore
  let nx = base.x + 20, ny = base.y + 20;
  while (cards.some(o => Math.abs(o.x - nx) < 6 && Math.abs(o.y - ny) < 6)) {
    nx += 20; ny += 20;
  }

  const copy = spawnCard(c.name, nx, ny);
  // La copie passe SOUS la carte de départ (ordre d'empilement = ordre dans le HTML)
  canvasArea().insertBefore(copy.el, base.el);

  // On retient où tout est, pour savoir si quelque chose a bougé la prochaine fois
  c.lastDup = copy;
  c.dupAt = { cx: c.x, cy: c.y, dx: copy.x, dy: copy.y };
}

// Supprime tout de suite une carte (HTML + tableau)
function removeCard(id) {
  const idx = cards.findIndex(c => c.id === id);
  if (idx === -1) return;
  cards[idx].el.remove();
  cards.splice(idx, 1);
  updateHint();
}

// Supprime une carte avec une petite animation de disparition
function flashRemove(id) {
  const c = cards.find(c => c.id === id);
  if (!c) return;
  SFX.remove(); // son de suppression
  c.el.classList.add("fusing");            // animation CSS "fuse-out"
  setTimeout(() => removeCard(id), 280);   // on supprime à la fin de l'animation
}

// Affiche le texte d'aide au centre seulement quand il n'y a aucune carte
function updateHint() {
  const hint = document.getElementById("canvas-hint");
  if (hint) hint.style.display = cards.length === 0 ? "flex" : "none";
}

// ============================================================
// 4. DRAG SUR LES CARTES — déplacer, halos, lancer la fusion
// ============================================================

// Rend une carte déplaçable à la souris ET au doigt
function makeDraggable(el, cardId) {
  let startX, startY, startLeft, startTop, dragging = false;
  let dragOverSidebar = false; // la carte est-elle au-dessus de la zone "supprimer" ?
  let lastTap = 0;             // heure du dernier clic immobile (pour détecter le double-clic)

  const getCard = () => cards.find(c => c.id === cardId);
  const sidebar = document.getElementById("sidebar");

  // Début du glisser : on mémorise où on est parti
  const onStart = (cx, cy) => {
    dragging = true;
    startX    = cx;
    startY    = cy;
    const c   = getCard();
    startLeft = c ? c.x : parseInt(el.style.left) || 0;
    startTop  = c ? c.y : parseInt(el.style.top)  || 0;
    // Passe la carte au-dessus de toutes les autres
    const maxZ = Math.max(0, ...cards.map(c => parseInt(c.el.style.zIndex) || 0));
    el.style.zIndex = maxZ + 1;
    SFX.pickup(); // petit tic quand on attrape la carte
    el.classList.add("dragging");
  };

  // Pendant le glisser : on déplace la carte et on met à jour les halos
  const onMove = (cx, cy) => {
    if (!dragging) return;
    const dx = cx - startX;           // déplacement depuis le départ
    const dy = cy - startY;
    const nx = startLeft + dx;        // nouvelle position
    const ny = startTop  + dy;
    el.style.left = nx + "px";
    el.style.top  = ny + "px";
    const c = getCard();
    if (c) { c.x = nx; c.y = ny; }    // on garde x/y à jour dans le tableau
    highlightNear(cardId, nx, ny);    // halos vert / bleu / orange

    // La carte est-elle au-dessus de la zone "poubelle" ?
    if (window.innerWidth <= 680) {
      // mobile : le panneau du bas
      const bp = document.getElementById("bottom-panel")?.getBoundingClientRect();
      dragOverSidebar = bp ? cy > bp.top : false;
    } else {
      // desktop : la sidebar
      const sr = sidebar.getBoundingClientRect();
      dragOverSidebar = cx >= sr.left && cx <= sr.right;
    }
    el.classList.toggle("drag-to-delete", dragOverSidebar); // carte rouge et transparente
  };

  // Fin du glisser (on lâche) : supprimer, ou tenter une fusion
  const onEnd = (cx, cy) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("dragging");
    el.classList.remove("drag-to-delete");
    clearHighlights();

    // Seulement si on a bougé de plus de 5px (évite une fusion sur un simple clic)
    const moved = Math.abs(cx - startX) > 5 || Math.abs(cy - startY) > 5;

    // Lâchée sur la sidebar / le panneau du bas → suppression
    if (window.innerWidth <= 680) {
      const bp = document.getElementById("bottom-panel")?.getBoundingClientRect();
      if (bp && cy > bp.top) { flashRemove(cardId); return; }
    } else {
      const sr = sidebar.getBoundingClientRect();
      if (cx >= sr.left && cx <= sr.right) { flashRemove(cardId); return; }
    }

    if (moved) { tryFuseNear(cardId); return; } // carte déplacée : on essaie de fusionner

    // Carte pas déplacée = simple clic. Deux clics en moins de 350 ms = DOUBLE → on duplique.
    // (marche à la souris ET au doigt : double-tap sur mobile)
    const now = Date.now();
    if (now - lastTap < 350) { lastTap = 0; duplicateCard(cardId); }
    else lastTap = now;
  };

  // --- Souris ---
  el.addEventListener("mousedown", ev => {
    if (ev.button !== 0) return;  // clic gauche uniquement
    ev.preventDefault();
    onStart(ev.clientX, ev.clientY);
    // mousemove / mouseup sont écoutés sur tout le document
    // (la souris peut sortir de la carte pendant le glisser)
    const mm = e => onMove(e.clientX, e.clientY);
    const mu = e => { onEnd(e.clientX, e.clientY); document.removeEventListener("mousemove", mm); document.removeEventListener("mouseup", mu); };
    document.addEventListener("mousemove", mm);
    document.addEventListener("mouseup", mu);
  });

  // --- Doigt (tactile) ---
  el.addEventListener("touchstart", ev => {
    ev.preventDefault();
    const t = ev.touches[0];
    onStart(t.clientX, t.clientY);
  }, { passive: false });
  el.addEventListener("touchmove", ev => {
    ev.preventDefault();
    const t = ev.touches[0];
    onMove(t.clientX, t.clientY);
  }, { passive: false });
  el.addEventListener("touchend", ev => {
    const t = ev.changedTouches[0];
    onEnd(t.clientX, t.clientY);
  });
}

// Distance en pixels entre deux cartes (Pythagore)
function cardDist(a, b) {
  return Math.sqrt((a.x - b.x)**2 + (a.y - b.y)**2);
}

// Distance max pour que deux cartes soient "proches" (donc fusionnables)
const FUSE_DIST = 80;

// Colore les cartes proches de celle qu'on déplace :
//   vert  (near)      = fusion à 2 possible (ou annihilation)
//   bleu  (near-3)    = fusion à 3 possible
//   orange(near-fail) = rien ne se passera
function highlightNear(draggedId, nx, ny) {
  const draggedName = cards.find(c => c.id === draggedId)?.name;
  // Toutes les autres cartes à moins de FUSE_DIST de la nouvelle position
  const closeCards = cards.filter(c => c.id !== draggedId && Math.sqrt((c.x-nx)**2 + (c.y-ny)**2) < FUSE_DIST);

  cards.forEach(c => c.el.classList.remove("near", "near-3", "near-fail")); // on repart de zéro

  closeCards.forEach(c => {
    const can2 = findRecipe2(draggedName, c.name) || isAntiPair(draggedName, c.name);
    // Fusion à 3 : il faut une 3e carte proche qui complète la recette
    const can3 = !can2 && closeCards.some(o => o.id !== c.id && findRecipe3(draggedName, c.name, o.name));
    if (can2) c.el.classList.add("near");
    else if (can3) c.el.classList.add("near-3");
    else c.el.classList.add("near-fail");
  });
}

// Retire tous les halos
function clearHighlights() {
  cards.forEach(c => c.el.classList.remove("near", "near-3", "near-fail"));
}

// Appelée quand on lâche une carte : cherche quoi faire avec les cartes proches
function tryFuseNear(draggedId) {
  const dragged = cards.find(c => c.id === draggedId);
  if (!dragged) return;

  // Les cartes proches de celle qu'on vient de lâcher
  const near = cards.filter(c => c.id !== draggedId && cardDist(dragged, c) < FUSE_DIST);
  if (near.length === 0) { SFX.drop(); return; } // personne autour → juste le bruit du dépôt

  // 1) Annihilation antimatière (priorité maximale)
  for (const nb of near) {
    if (isAntiPair(dragged.name, nb.name)) {
      doAnnihilation(dragged, nb);
      return;
    }
  }

  // 2) Fusion à 3 : on teste toutes les paires de cartes proches
  if (near.length >= 2) {
    for (let i = 0; i < near.length; i++) {
      for (let j = i+1; j < near.length; j++) {
        const rec = findRecipe3(dragged.name, near[i].name, near[j].name);
        if (rec) { doFusion([dragged, near[i], near[j]], rec); return; }
      }
    }
  }

  // 3) Fusion à 2
  for (const nb of near) {
    const rec = findRecipe2(dragged.name, nb.name);
    if (rec) { doFusion([dragged, nb], rec); return; }
  }

  // 4) Rien trouvé : la carte tremble + message
  dragged.el.classList.add("shake");
  setTimeout(() => dragged.el.classList.remove("shake"), 400);
  SFX.fail();
  showToast("Pas de réaction connue…", "bad");
}

// ============================================================
// 5. ANNIHILATION — matière + antimatière = explosion
// ============================================================
function doAnnihilation(cardA, cardB) {
  // Centre de l'explosion = milieu entre les deux cartes
  const mx = (cardA.x + cardB.x) / 2;
  const my = (cardA.y + cardB.y) / 2;

  // Toutes les cartes dans un rayon de 200px sont détruites
  const BLAST = 200;
  const victims = cards.filter(c =>
    Math.sqrt((c.x - mx)**2 + (c.y - my)**2) < BLAST
  );

  victims.forEach(c => {
    c.el.classList.add("annihilating"); // animation CSS
  });

  SFX.annihilate();
  spawnAnnihilationFX(mx, my);
  showToast("💥 Annihilation ! Tout est détruit dans la zone.", "bad");

  // On supprime vraiment les cartes une fois l'animation finie
  setTimeout(() => {
    victims.forEach(c => removeCard(c.id));
  }, 500);
}

// Effets visuels de l'annihilation : onde de choc, flash, particules
function spawnAnnihilationFX(cx, cy) {
  const area = canvasArea();
  const rect = area.getBoundingClientRect();
  // Position écran = position de la zone + position dans la zone
  const ax = rect.left + cx;
  const ay = rect.top  + cy;

  // Onde de choc (cercle qui grandit)
  const wave = document.createElement("div");
  wave.className = "annihilation-wave";
  wave.style.left = ax + "px";
  wave.style.top  = ay + "px";
  document.body.appendChild(wave);
  setTimeout(() => wave.remove(), 800);

  // Flash sur tout l'écran
  const flash = document.createElement("div");
  flash.className = "annihilation-flash";
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 300);

  // 30 particules lancées en cercle
  const cols = ["#ffffff","#a78bfa","#f472b6","#60a5fa","#34d399"];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement("div");
    p.className = "part";
    const a = i / 30 * Math.PI * 2;      // angle de la particule
    const d = 80 + Math.random() * 140;  // distance parcourue
    const s = 4 + Math.random() * 8;     // taille
    // --tx / --ty = destination, lue par l'animation CSS "pfly"
    p.style.cssText = `left:${ax}px;top:${ay}px;width:${s}px;height:${s}px;background:${cols[i%cols.length]};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px;animation-duration:${.6+Math.random()*.5}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

// ============================================================
// 6. FUSION — consomme les cartes et crée le résultat
// ============================================================
// involved = les cartes utilisées (2 ou 3)
// rec      = la recette trouvée ({ a, b, r, eq, info } ou { a, b, c, r, eq, info })
function doFusion(involved, rec) {
  // Le résultat apparaît au centre des cartes utilisées
  const mx = involved.reduce((s,c) => s + c.x, 0) / involved.length;
  const my = involved.reduce((s,c) => s + c.y, 0) / involved.length;

  // Les cartes utilisées disparaissent (animation puis suppression)
  involved.forEach(c => {
    c.el.classList.add("fusing");
    setTimeout(() => removeCard(c.id), 300);
  });

  const isNew = !discovered.has(rec.r); // rec.r = le résultat
  discovered.add(rec.r);
  foundRecipes.add(recipeKey(rec));     // on retient que CETTE recette a été réussie
  fusionCount++;

  if (isNew) {
    // Première fois : pastille "nouveau" + fenêtre de découverte
    newElements.add(rec.r);
    setTimeout(() => {
      SFX.merge();     // le "bloop" de fusion
      SFX.discover();  // + le carillon de découverte
      showModal(rec.r, rec);
      spawnCard(rec.r, mx, my, true);
      spawnParticles(mx, my);
    }, 320);
  } else {
    // Déjà connu : juste la carte + un petit message vert
    setTimeout(() => {
      spawnCard(rec.r, mx, my, true);
      spawnParticles(mx, my);
      SFX.merge();
      showToast("Déjà découvert : " + ELEMENTS[rec.r].label, "good");
    }, 320);
  }

  renderSidebar();
  updateStats();
  saveState();
}

// ============================================================
// 7. DROP — glisser un élément de la sidebar vers la zone (desktop)
// ============================================================
function initCanvasDrop() {
  const area = canvasArea();

  // Pendant qu'on survole la zone avec l'élément : on affiche les halos
  area.addEventListener("dragover", ev => {
    ev.preventDefault(); // obligatoire pour autoriser le "drop"
    const name = ev.dataTransfer.getData("spawn");
    const rect = area.getBoundingClientRect();
    const x = ev.clientX - rect.left - 55;  // -55/-18 = on centre la carte sous la souris
    const y = ev.clientY - rect.top - 18;

    const closeCards = cards.filter(c => Math.sqrt((c.x-x)**2 + (c.y-y)**2) < FUSE_DIST);

    cards.forEach(c => c.el.classList.remove("near", "near-fail", "near-3"));

    closeCards.forEach(c => {
      const can2 = findRecipe2(name, c.name) || isAntiPair(name, c.name);
      const can3 = !can2 && closeCards.some(other => other.id !== c.id && findRecipe3(name, c.name, other.name));
      if (can2) c.el.classList.add("near");         // vert = fusion à 2
      else if (can3) c.el.classList.add("near-3");  // bleu = fusion à 3
      else c.el.classList.add("near-fail");          // orange = pas de fusion
    });
  });

  // On sort de la zone → plus de halos
  area.addEventListener("dragleave", () => clearHighlights());

  // On lâche l'élément → on pose la carte, puis on tente la fusion
  area.addEventListener("drop", ev => {
    ev.preventDefault();
    clearHighlights();
    const name = ev.dataTransfer.getData("spawn");
    if (!name || !ELEMENTS[name]) return;
    const rect = area.getBoundingClientRect();
    const x = ev.clientX - rect.left - 55;
    const y = ev.clientY - rect.top - 18;
    spawnCard(name, x, y, true); // silencieux : tryFuseNear joue le bon son
    tryFuseNear(cards[cards.length - 1].id); // la carte qu'on vient de poser est la dernière
  });
}

// ============================================================
// 8. STATS / MODAL / TOAST / PARTICULES
// ============================================================

// Met à jour les compteurs et la barre de progression
function updateStats() {
  const total = Object.keys(ELEMENTS).length;
  document.getElementById("nd").textContent = discovered.size;
  document.getElementById("nt").textContent = total;
  document.getElementById("fc").textContent = fusionCount;
  document.getElementById("prog-bar").style.width = (discovered.size / total * 100) + "%";
}

// Fenêtre "Nouveau !" quand on découvre un élément
function showModal(name, rec) {
  const e = ELEMENTS[name];
  document.getElementById("m-emoji").textContent = e.emoji;
  document.getElementById("m-name").textContent  = e.label;
  document.getElementById("m-cat").textContent   = name + " · " + e.cat;
  document.getElementById("m-eq").textContent    = rec.eq;    // l'équation de la recette
  document.getElementById("m-desc").textContent  = rec.info;  // le texte explicatif de la recette
  const m = document.getElementById("modal");
  m.style.display = "flex";
  requestAnimationFrame(() => m.classList.add("show")); // déclenche l'animation d'apparition
}

function closeModal() {
  const m = document.getElementById("modal");
  m.classList.remove("show");
  setTimeout(() => { m.style.display = "none"; }, 250); // on attend la fin de l'animation
}

// Petit message temporaire en bas de l'écran. type "good" = vert, sinon sombre.
let _tt; // minuteur du toast en cours
function showToast(msg, type) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className   = "show" + (type === "good" ? " good" : "");
  clearTimeout(_tt); // si un toast est déjà là, on repart de zéro
  _tt = setTimeout(() => { t.className = ""; }, 2600);
}

// Petites particules colorées après une fusion réussie
function spawnParticles(cx, cy) {
  const area = canvasArea();
  const rect = area.getBoundingClientRect();
  const ax = rect.left + cx;
  const ay = rect.top  + cy;
  const cols = ["#818cf8","#a78bfa","#38bdf8","#34d399","#fb923c","#f472b6"];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("div");
    p.className = "part";
    const a = i / 16 * Math.PI * 2;
    const d = 40 + Math.random() * 70;
    const s = 4 + Math.random() * 5;
    p.style.cssText = `left:${ax}px;top:${ay}px;width:${s}px;height:${s}px;background:${cols[i%cols.length]};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px;animation-duration:${.4+Math.random()*.4}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

// ============================================================
// 9. FOND QUANTIQUE — points ondulants + symboles qui apparaissent
// ============================================================
const QP_SYMBOLS = ["ψ","φ","Ω","∇","∂","ħ","∞","⊗","⊕","Λ","γ","β","α","π","ν","μ","τ","σ","ρ","δ","ε","ζ","η","θ","κ","λ","ξ","χ"];

function initQuantumBg() {
  const bg = document.getElementById("quantum-bg");
  if (!bg) return;

  // Un <canvas> 2D qui couvre tout le fond
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
  bg.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  // Réglages de la grille de points :
  //   COLS/ROWS = nombre de colonnes/lignes   AMP = amplitude des vagues (px)
  //   FREQ = fréquence des vagues             SPEED = vitesse d'animation
  let W, H, t = 0; // t = "temps" de l'animation, augmente à chaque image
  const COLS = 16, ROWS = 13, AMP = 9, FREQ = 0.14, SPEED = 0.012;

  // Adapte la taille du canvas à celle de l'écran
  function resize() {
    W = canvas.width  = bg.offsetWidth;
    H = canvas.height = bg.offsetHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const isDark = () => document.body.classList.contains("dark");

  // Dessine une image de l'animation (appelée ~60 fois par seconde)
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const cw = W / COLS, ch = H / ROWS; // taille d'une cellule de la grille

    // Grille ondulée irrégulière
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        // Décalage du point = somme de 3 vagues sinus (donne un mouvement organique)
        const wave = Math.sin(c * FREQ + r * FREQ * 0.7 + t) * AMP
                   + Math.sin(c * FREQ * 0.4 - r * FREQ * 1.3 + t * 0.7) * AMP * 0.6
                   + Math.sin(c * FREQ * 1.1 + r * FREQ * 0.3 - t * 1.2) * AMP * 0.3;

        let px = c * cw + wave;        // position X du point
        let py = r * ch + wave * 0.55; // position Y (vague moins forte)

        const alpha = isDark() ? 0.55 : 0.35;
        ctx.fillStyle = isDark()
          ? `rgba(99,120,248,${alpha})`
          : `rgba(80,60,200,${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, isDark() ? 1.4 : 1.1, 0, Math.PI * 2); // un petit rond
        ctx.fill();
      }
    }

    t += SPEED;
    requestAnimationFrame(draw); // prochaine image
  }
  draw();

  // Toutes les 120 ms : un symbole (ψ, Ω…) apparaît à un endroit au hasard et s'efface
  setInterval(() => {
    if (document.hidden) return; // onglet caché → on ne fait rien
    const sym = document.createElement("span");
    sym.className = "qfluc"; // l'animation d'apparition/disparition est dans le CSS
    sym.textContent = QP_SYMBOLS[Math.floor(Math.random() * QP_SYMBOLS.length)];
    sym.style.left = (Math.random() * bg.offsetWidth) + "px";
    sym.style.top  = (Math.random() * bg.offsetHeight) + "px";
    sym.style.fontSize = (10 + Math.random() * 18) + "px";
    sym.style.animationDuration = (.8 + Math.random() * 1.4) + "s";
    bg.appendChild(sym);
    setTimeout(() => sym.remove(), 2500); // nettoyage
  }, 120);
}

// ============================================================
// 10. BOOT — tout démarre ici quand la page est chargée
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  init();            // prépare le jeu
  initCanvasDrop();  // active le glisser sidebar → zone de jeu
  initQuantumBg();   // lance le fond animé
  updateSoundBtn();  // affiche 🔊 ou 🔇 selon la sauvegarde

  // Recherche mobile : on redessine la liste à chaque lettre tapée
  document.getElementById("srch-mobile")?.addEventListener("input", renderMobile);

  // Mobile : la zone de jeu doit rester ENTRE la barre du haut et le panneau du bas.
  // On lui ajoute donc un padding égal à la hauteur de chaque barre.
  function adjustBars() {
    if (window.innerWidth <= 680) {
      const top = document.getElementById("sidebar").offsetHeight;
      const bot = document.getElementById("bottom-panel")?.offsetHeight || 0;
      document.getElementById("canvas").style.paddingTop    = top + "px";
      document.getElementById("canvas").style.paddingBottom = bot + "px";
    } else {
      // desktop : pas de padding
      document.getElementById("canvas").style.paddingTop    = "";
      document.getElementById("canvas").style.paddingBottom = "";
    }
  }
  adjustBars();
  window.addEventListener("resize", adjustBars);
  // ResizeObserver = relance adjustBars si la taille d'une barre change
  new ResizeObserver(adjustBars).observe(document.getElementById("sidebar"));
  const bp = document.getElementById("bottom-panel");
  if (bp) new ResizeObserver(adjustBars).observe(bp);

  // Bouton thème : bascule clair/sombre et retient le choix
  document.getElementById("theme-btn").addEventListener("click", () => {
    document.body.classList.toggle("dark"); // le CSS réagit à body.dark
    const dark = document.body.classList.contains("dark");
    document.getElementById("theme-btn").textContent = dark ? "☀️" : "🌙";
    try { localStorage.setItem("qc3_theme", dark ? "dark" : "light"); } catch(e){}
  });
  // Au chargement : on remet le thème sombre s'il était sauvegardé
  try {
    if (localStorage.getItem("qc3_theme") === "dark") {
      document.body.classList.add("dark");
      document.getElementById("theme-btn").textContent = "☀️";
    }
  } catch(e) {}

  // Désactive le menu clic droit du navigateur (clic droit = supprimer une carte)
  document.addEventListener("contextmenu", ev => ev.preventDefault());
});


// ============================================================
// 11. RESIZER — redimensionner la sidebar en tirant sa bordure
// ============================================================
const resizer = document.getElementById("sidebar-resizer"); // la fine poignée
let resizerDragging = false;
resizer.addEventListener("mousedown", ev => {
  resizerDragging = true;
  resizer.classList.add("dragging");
  ev.preventDefault();
});
document.addEventListener("mousemove", ev => {
  if (!resizerDragging) return;
  const maxW = window.innerWidth * 0.38;            // max 38% de l'écran
  const newW = Math.min(Math.max(180, ev.clientX), maxW); // min 180px
  // --sidebar-w est une variable CSS : le CSS adapte tout seul sidebar + zone de jeu
  document.documentElement.style.setProperty("--sidebar-w", newW + "px");
  resizer.style.left = newW + "px";
});
document.addEventListener("mouseup", () => {
  resizerDragging = false;
  resizer.classList.remove("dragging");
});

// ============================================================
// 12. RECETTES — fenêtre "recettes découvertes"
// ============================================================
function openRecipes() {
  renderRecipes();
  const m = document.getElementById("modal-recipes");
  m.style.display = "flex";
  requestAnimationFrame(() => m.classList.add("show"));
}

function closeRecipes() {
  const m = document.getElementById("modal-recipes");
  m.classList.remove("show");
  setTimeout(() => { m.style.display = "none"; }, 220);
}

// Liste les recettes (2 ET 3 ingrédients) que le joueur a réellement réussies.
// (chaque "rec" = { a, b, r, eq, info } ou { a, b, c, r, eq, info } — voir l'en-tête)
function renderRecipes() {
  const search = (document.getElementById("recipe-search")?.value || "").toLowerCase().trim();
  const list = document.getElementById("recipe-list");
  if (!list) return;

  // Nom affiché d'un élément (label) ou, à défaut, son nom interne
  const lbl = n => (ELEMENTS[n]?.label || n);

  const found = [...RECIPES_2, ...RECIPES_3].filter(rec => {
    if (!foundRecipes.has(recipeKey(rec))) return false; // jamais réussie → cachée
    if (search) {
      // La recherche porte sur les noms affichés des ingrédients et du résultat
      const names = [rec.a, rec.b, rec.c, rec.r].filter(Boolean).map(n => lbl(n).toLowerCase());
      return names.some(n => n.includes(search));
    }
    return true;
  });

  list.innerHTML = "";
  if (found.length === 0) {
    list.innerHTML = `<div style="text-align:center;color:var(--muted);padding:20px;font-size:.8rem;">Aucune recette trouvée</div>`;
    return;
  }

  // Une ligne par recette : [emoji] a + [emoji] b (+ [emoji] c) → [emoji] r
  found.forEach(rec => {
    const er  = ELEMENTS[rec.r];
    const ing = [rec.a, rec.b, rec.c].filter(Boolean)
      .map(n => `<span>${ELEMENTS[n]?.emoji || ""}</span><span>${lbl(n)}</span>`)
      .join(`<span style="color:var(--muted)">+</span>`);
    const div = document.createElement("div");
    div.className = "recipe-item";
    div.innerHTML = `
      ${ing}
      <span style="color:var(--muted)">→</span>
      <span class="ri-result">${er?.emoji || ""} ${er?.label || rec.r}</span>
    `;
    list.appendChild(div);
  });
}

// ============================================================
// 13. SIDEBAR GAUCHE ↔ DROITE (bouton ⇄)
// ============================================================
let sideRight = false; // false = sidebar à gauche, true = à droite
function toggleSide() {
  clearCanvas(); // on vide la zone de jeu (les positions ne seraient plus bonnes)
  sideRight = !sideRight;
  const sidebar = document.getElementById("sidebar");
  const canvas = document.getElementById("canvas");
  const resizer = document.getElementById("sidebar-resizer");
  if (sideRight) {
    // Sidebar à droite : on la colle à droite, la zone de jeu prend le reste à gauche
    sidebar.style.left = "auto";
    sidebar.style.right = "0";
    sidebar.style.borderRight = "none";
    sidebar.style.borderLeft = "1px solid var(--border)";
    canvas.style.left = "0";
    canvas.style.right = "var(--sidebar-w)";
    resizer.style.left = "auto";
    resizer.style.right = "var(--sidebar-w)";
  } else {
    // Sidebar à gauche (position par défaut)
    sidebar.style.left = "0";
    sidebar.style.right = "auto";
    sidebar.style.borderLeft = "none";
    sidebar.style.borderRight = "1px solid var(--border)";
    canvas.style.left = "var(--sidebar-w)";
    canvas.style.right = "0";
    resizer.style.left = "var(--sidebar-w)";
    resizer.style.right = "auto";
  }
}

// ============================================================
// 14. SON — bruitages générés par le code (Web Audio API)
// ============================================================
// Aucun fichier audio : chaque son est "synthétisé" avec des oscillateurs
// (ondes sinus/triangle…) et du bruit filtré. Léger et sans téléchargement.

let soundOn = true;  // son activé ?
try { if (localStorage.getItem("qc3_sound") === "off") soundOn = false; } catch(e) {}

let audioCtx   = null; // le "moteur audio" du navigateur (créé au 1er son)
let masterGain = null; // volume général

// Renvoie le moteur audio (le crée si besoin). Renvoie null si le son est coupé.
// Les navigateurs bloquent l'audio avant une action du joueur : comme on l'appelle
// depuis un clic / glisser, ça passe.
function getAudio() {
  if (!soundOn) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.6;          // volume général (0 à 1)
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

// Joue UNE note.
//   freq    : fréquence de départ (Hz)       freqEnd : fréquence d'arrivée (glissando)
//   type    : forme d'onde (sine = douce, triangle, square/sawtooth = plus dure)
//   start   : délai avant de jouer (s)       dur     : durée (s)
//   vol     : volume                          attack  : temps de montée (s)
function tone({ freq, freqEnd, type = "sine", start = 0, dur = 0.15, vol = 0.2, attack = 0.005 }) {
  const ctx = getAudio(); if (!ctx) return;
  const t0  = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g   = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  // Enveloppe : monte vite, puis s'éteint doucement (évite les "clacs")
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(masterGain);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

// Joue un souffle (bruit blanc filtré) : sert au "whoosh" et à l'explosion.
//   fromFreq → toFreq : le filtre passe-bas se ferme (son qui s'étouffe)
function noise({ start = 0, dur = 0.3, vol = 0.2, fromFreq = 4000, toFreq = 200 }) {
  const ctx = getAudio(); if (!ctx) return;
  const t0  = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1; // bruit aléatoire
  const src  = ctx.createBufferSource(); src.buffer = buf;
  const filt = ctx.createBiquadFilter(); filt.type = "lowpass";
  filt.frequency.setValueAtTime(fromFreq, t0);
  filt.frequency.exponentialRampToValueAtTime(toFreq, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filt); filt.connect(g); g.connect(masterGain);
  src.start(t0);
}

// Tous les bruitages du jeu. Pour changer un son : modifier les nombres ici.
const SFX = {
  // Poser une carte : "pop" doux qui monte
  spawn()   { tone({ freq: 380, freqEnd: 640, dur: 0.09, vol: 0.18 }); },
  // Attraper une carte : petit tic discret
  pickup()  { tone({ freq: 540, freqEnd: 470, dur: 0.05, vol: 0.08, type: "triangle" }); },
  // Lâcher une carte sans réaction : "toc" mat
  drop()    { tone({ freq: 300, freqEnd: 200, dur: 0.08, vol: 0.14 }); },
  // Supprimer une carte : blip qui descend
  remove()  { tone({ freq: 520, freqEnd: 200, dur: 0.13, vol: 0.12 }); },
  // Fusion réussie : "bloop" + léger souffle
  merge() {
    tone({ freq: 260, freqEnd: 520, dur: 0.2, vol: 0.22 });
    tone({ freq: 520, freqEnd: 800, start: 0.06, dur: 0.16, vol: 0.12, type: "triangle" });
    noise({ dur: 0.15, vol: 0.05, fromFreq: 3000, toFreq: 500 });
  },
  // Nouvelle découverte : carillon qui monte (accord de Mi majeur)
  discover() {
    [659.25, 830.61, 987.77, 1318.51].forEach((f, i) => {
      tone({ freq: f,     start: 0.12 + i * 0.08, dur: 0.6, vol: 0.14 });
      tone({ freq: f * 2, start: 0.12 + i * 0.08, dur: 0.4, vol: 0.04, type: "triangle" });
    });
  },
  // Pas de réaction : "bwomp" grave
  fail()    { tone({ freq: 220, freqEnd: 110, dur: 0.22, vol: 0.2, type: "triangle" }); },
  // Annihilation : explosion + grave qui s'effondre
  annihilate() {
    noise({ dur: 0.9, vol: 0.5, fromFreq: 6000, toFreq: 80 });
    tone({ freq: 160, freqEnd: 30, dur: 0.8, vol: 0.4 });
    tone({ freq: 1200, freqEnd: 100, dur: 0.4, vol: 0.1, type: "square" });
  }
};

// Bouton 🔊/🔇 : active / coupe le son et retient le choix
function toggleSound() {
  soundOn = !soundOn;
  try { localStorage.setItem("qc3_sound", soundOn ? "on" : "off"); } catch(e) {}
  updateSoundBtn();
  if (soundOn) SFX.spawn(); // petit pop de confirmation
}

// Met à jour l'icône du bouton
function updateSoundBtn() {
  const b = document.getElementById("sound-btn");
  if (b) b.textContent = soundOn ? "🔊" : "🔇";
}
