/* ==========================================================================
   CRAFT GAME — craftgame.js  (v2, fichier unique)
   ==========================================================================
   Toute la logique du jeu. Les données sont dans data.js (v2).

   ► SAUVEGARDE (localStorage) — 4 clés
   craftgame-elements   éléments découverts
   craftgame-recipes    recettes réussies
   craftgame-merges     nombre de fusions
   craftgame-settings   { theme, sound, sidebarRight, dataVersion }

   ► NOVEAUTÉS v2
   • cartes « Conditions » (Chaleur, Froid, Temps…) jamais consommées
   • recettes à plusieurs résultats (n → p + e⁻ + ν̄)
   • annihilation = 2 photons (plus d'explosion qui détruit tout)
   • quark + antiquark = méson si une recette existe
   • messages d'échec explicatifs (explainFail, dans data.js)
   • sauvegarde remise à zéro quand DATA_VERSION (data.js) change
   • fond quantique optimisé (1 seul fill, 30 fps, pause onglet caché)
   • le filtre « Conditions » et son style sont ajoutés ici (section 10)
   ========================================================================== */

'use strict';

// ============================================================
// 1. ÉTAT + SAUVEGARDE / MIGRATION
// ============================================================
let discovered   = new Set();
let newElements  = new Set();
let foundRecipes = new Set();
let activeFilt   = "all";
let fusionCount  = 0;
let cards        = [];
let nextCardId   = 0;
let sideRight    = false;

const K = {
  elements : "craftgame-elements",
  recipes  : "craftgame-recipes",
  merges   : "craftgame-merges",
  settings : "craftgame-settings"
};

// Clé d'une recette (le résultat peut être un nom ou un tableau)
function recipeKey(rec) {
  return [rec.a, rec.b, rec.c].filter(Boolean).sort().join("|||") + "=>" + [].concat(rec.r).join("+");
}

// --- Helpers de sauvegarde ---
function readSettings() {
  try { return JSON.parse(localStorage.getItem(K.settings)) || {}; }
  catch (e) { return {}; }
}
function writeSettings(patch) {
  try {
    const next = { ...readSettings(), ...patch };
    localStorage.setItem(K.settings, JSON.stringify(next));
  } catch (e) {}
}

// --- Migration qc3_* → craftgame-* (une seule fois) ---
function migrateOldKeys() {
  try {
    if (localStorage.getItem(K.elements) !== null) return;
    const oldDisc = localStorage.getItem("qc3_disc");
    const oldFc   = localStorage.getItem("qc3_fc");
    const oldRec  = localStorage.getItem("qc3_rec");
    const oldTh   = localStorage.getItem("qc3_theme");
    const oldSnd  = localStorage.getItem("qc3_sound");
    if (oldDisc !== null) localStorage.setItem(K.elements, oldDisc);
    if (oldFc   !== null) localStorage.setItem(K.merges,   oldFc);
    if (oldRec  !== null) localStorage.setItem(K.recipes,  oldRec);
    const st = {};
    if (oldTh  !== null) st.theme = oldTh;
    if (oldSnd !== null) st.sound = oldSnd;
    if (Object.keys(st).length) writeSettings(st);
    ["qc3_disc","qc3_fc","qc3_rec","qc3_theme","qc3_sound"].forEach(k => localStorage.removeItem(k));
  } catch (e) {}
}

// Remet la progression à zéro si data.js a changé de version
function checkDataVersion() {
  try {
    if (readSettings().dataVersion !== DATA_VERSION) {
      [K.elements, K.recipes, K.merges].forEach(k => localStorage.removeItem(k));
      writeSettings({ dataVersion: DATA_VERSION });
    }
  } catch (e) {}
}

// Remet le jeu à zéro (en mémoire), puis recharge la sauvegarde
function init() {
  migrateOldKeys();
  checkDataVersion();
  discovered.clear();
  newElements.clear();
  foundRecipes.clear();
  fusionCount = 0;
  cards = [];
  nextCardId = 0;
  Object.entries(ELEMENTS).forEach(([n,e]) => { if(e.starter) discovered.add(n); });
  document.getElementById("canvas-area").innerHTML = "";
  updateHint();
  renderSidebar();
  updateStats();
  loadState();
}

function saveState() {
  try {
    localStorage.setItem(K.elements, JSON.stringify([...discovered]));
    localStorage.setItem(K.recipes,  JSON.stringify([...foundRecipes]));
    localStorage.setItem(K.merges,   String(fusionCount));
  } catch (e) {}
}

function loadState() {
  try {
    const s = localStorage.getItem(K.elements);
    const f = localStorage.getItem(K.merges);
    const r = localStorage.getItem(K.recipes);
    if (s) JSON.parse(s).forEach(n => { if(ELEMENTS[n]) discovered.add(n); });
    if (f) fusionCount = parseInt(f) || 0;
    if (r) JSON.parse(r).forEach(k => foundRecipes.add(k));
    renderSidebar();
    updateStats();
  } catch (e) {}
}

// Bouton Reset : efface la progression (garde les réglages)
function resetGame() {
  if (!confirm("Réinitialiser toute la progression ?")) return;
  localStorage.removeItem(K.elements);
  localStorage.removeItem(K.recipes);
  localStorage.removeItem(K.merges);
  init();
}

// Bouton Vider
function clearCanvas() {
  cards.forEach(c => c.el.remove());
  cards = [];
  updateHint();
}

// ============================================================
// 2. SIDEBAR
// ============================================================
const CAT_ORDER = ["condition","quark","lepton","boson","hadron","nucleus","atom","molecule","phase","stellar","cosmic"];

function renderSidebar() {
  const search = document.getElementById("srch").value.toLowerCase().trim();
  const list   = document.getElementById("el-list");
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
    const e = ELEMENTS[name];
    const chip = document.createElement("div");
    chip.className = "el-chip";
    chip.dataset.cat = e.cat;
    chip.dataset.name = name;
    chip.title = e.desc || "";
    chip.draggable = true;
    chip.innerHTML = `
      <span class="chip-emoji">${e.emoji}</span>
      <div class="chip-info"><div class="chip-name">${e.label}</div></div>
      ${newElements.has(name) ? '<span class="chip-new"></span>' : ""}
    `;
    chip.addEventListener("click", () => { newElements.delete(name); renderSidebar(); spawnCard(name); });
    chip.addEventListener("dragstart", ev => {
      ev.dataTransfer.setData("spawn", name);
      ev.dataTransfer.effectAllowed = "copy";
      const ghost = document.createElement("div");
      ghost.className = "canvas-card";
      ghost.dataset.cat = e.cat;
      ghost.innerHTML = `<span class="cc-emoji">${e.emoji}</span><span class="cc-name">${e.label}</span>`;
      ghost.style.cssText = "position:fixed;top:-300px;left:-300px;pointer-events:none;animation:none;";
      document.body.appendChild(ghost);
      ev.dataTransfer.setDragImage(ghost, 55, 18);
      setTimeout(() => ghost.remove(), 0);
    });
    list.appendChild(chip);
  });
  renderMobile();
}

let activeFiltMobile = "all";

function setFiltMobile(btn) {
  activeFiltMobile = btn.dataset.f;
  document.querySelectorAll("#bottom-panel .filt").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  renderMobile();
}

function renderMobile() {
  const list = document.getElementById("el-list-mobile");
  if (!list) return;
  const search = (document.getElementById("srch-mobile")?.value || "").toLowerCase().trim();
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
    chip.title = e.desc || "";
    chip.innerHTML = `
      <span class="chip-emoji">${e.emoji}</span>
      <div class="chip-info"><div class="chip-name">${e.label}</div></div>
      ${newElements.has(name) ? '<span class="chip-new"></span>' : ""}
    `;
    chip.addEventListener("click", () => { newElements.delete(name); renderMobile(); spawnCard(name); });

    let touchStartX, touchStartY, touchMoved, ghost2;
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
      if (!touchMoved && dx > dy && dx > 8) return;
      if (dx > 8 || dy > 8) {
        ev.preventDefault();
        touchMoved = true;
        if (!ghost2) {
          ghost2 = document.createElement("div");
          ghost2.className = "canvas-card dragging";
          ghost2.dataset.cat = e.cat;
          ghost2.innerHTML = `<span class="cc-emoji">${e.emoji}</span><span class="cc-name">${e.label}</span>`;
          ghost2.style.cssText = `position:fixed;z-index:9999;pointer-events:none;opacity:.85;`;
          document.body.appendChild(ghost2);
        }
        ghost2.style.left = (t.clientX - 50) + "px";
        ghost2.style.top  = (t.clientY - 20) + "px";
        const area = canvasArea();
        const rect = area.getBoundingClientRect();
        const mx = t.clientX - rect.left;
        const my = t.clientY - rect.top;
        cards.forEach(c => {
          const d = Math.sqrt((c.x-mx)**2 + (c.y-my)**2);
          c.el.classList.toggle("near", d < FUSE_DIST);
        });
      }
    }, { passive: false });
    chip.addEventListener("touchend", ev => {
      if (ghost2) ghost2.remove();
      ghost2 = null;
      cards.forEach(c => c.el.classList.remove("near"));
      if (!touchMoved) return;
      const t = ev.changedTouches[0];
      const bp = document.getElementById("bottom-panel")?.getBoundingClientRect();
      if (bp && t.clientY > bp.top) return;
      const area = canvasArea();
      const rect = area.getBoundingClientRect();
      if (t.clientY < rect.top) return;
      newElements.delete(name);
      renderMobile();
      spawnCard(name, t.clientX - rect.left - 50, t.clientY - rect.top - 20);
    });
    list.appendChild(chip);
  });
}

function setFilt(btn) {
  activeFilt = btn.dataset.f;
  document.querySelectorAll(".filt").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  renderSidebar();
}

// ============================================================
// 3. CANVAS
// ============================================================
const canvasArea = () => document.getElementById("canvas-area");

function spawnCard(name, x, y, silent) {
  const area = canvasArea();
  const rect = area.getBoundingClientRect();
  if (x === undefined) x = rect.width  / 2 - 55 + (Math.random()-0.5)*120;
  if (y === undefined) y = rect.height / 2 - 20 + (Math.random()-0.5)*80;
  const e   = ELEMENTS[name];
  const id  = nextCardId++;
  const div = document.createElement("div");
  div.className = "canvas-card";
  div.dataset.id   = id;
  div.dataset.name = name;
  div.dataset.cat  = e.cat;
  div.title        = e.desc || "";
  div.style.left   = x + "px";
  div.style.top    = y + "px";
  div.innerHTML = `
    <span class="cc-emoji">${e.emoji}</span>
    <span class="cc-name">${e.label}</span>
  `;
  div.addEventListener("contextmenu", ev => { ev.preventDefault(); flashRemove(id); });
  makeDraggable(div, id);
  area.appendChild(div);
  const card = { id, name, x, y, el: div };
  cards.push(card);
  updateHint();
  if (!silent) SFX.spawn();
  return card;
}

function duplicateCard(id) {
  const c = cards.find(c => c.id === id);
  if (!c) return;
  let base = c;
  const d = c.lastDup, at = c.dupAt;
  if (d && at && cards.includes(d) &&
      c.x === at.cx && c.y === at.cy && d.x === at.dx && d.y === at.dy) base = d;
  let nx = base.x + 20, ny = base.y + 20;
  while (cards.some(o => Math.abs(o.x - nx) < 6 && Math.abs(o.y - ny) < 6)) { nx += 20; ny += 20; }
  const copy = spawnCard(c.name, nx, ny);
  canvasArea().insertBefore(copy.el, base.el);
  c.lastDup = copy;
  c.dupAt = { cx: c.x, cy: c.y, dx: copy.x, dy: copy.y };
}

function removeCard(id) {
  const idx = cards.findIndex(c => c.id === id);
  if (idx === -1) return;
  cards[idx].el.remove();
  cards.splice(idx, 1);
  updateHint();
}

function flashRemove(id) {
  const c = cards.find(c => c.id === id);
  if (!c) return;
  SFX.remove();
  c.el.classList.add("fusing");
  setTimeout(() => removeCard(id), 280);
}

function updateHint() {
  const hint = document.getElementById("canvas-hint");
  if (hint) hint.style.display = cards.length === 0 ? "flex" : "none";
}

// ============================================================
// 4. DRAG
// ============================================================
function makeDraggable(el, cardId) {
  let startX, startY, startLeft, startTop, dragging = false;
  let dragOverSidebar = false;
  let lastTap = 0;
  const getCard = () => cards.find(c => c.id === cardId);
  const sidebar = document.getElementById("sidebar");

  const onStart = (cx, cy) => {
    dragging = true; startX = cx; startY = cy;
    const c = getCard();
    startLeft = c ? c.x : parseInt(el.style.left) || 0;
    startTop  = c ? c.y : parseInt(el.style.top)  || 0;
    const maxZ = Math.max(0, ...cards.map(c => parseInt(c.el.style.zIndex) || 0));
    el.style.zIndex = maxZ + 1;
    SFX.pickup();
    el.classList.add("dragging");
  };

  const onMove = (cx, cy) => {
    if (!dragging) return;
    const nx = startLeft + (cx - startX), ny = startTop + (cy - startY);
    el.style.left = nx + "px"; el.style.top = ny + "px";
    const c = getCard();
    if (c) { c.x = nx; c.y = ny; }
    highlightNear(cardId, nx, ny);
    if (window.innerWidth <= 680) {
      const bp = document.getElementById("bottom-panel")?.getBoundingClientRect();
      dragOverSidebar = bp ? cy > bp.top : false;
    } else {
      const sr = sidebar.getBoundingClientRect();
      dragOverSidebar = cx >= sr.left && cx <= sr.right;
    }
    el.classList.toggle("drag-to-delete", dragOverSidebar);
  };

  const onEnd = (cx, cy) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("dragging");
    el.classList.remove("drag-to-delete");
    clearHighlights();
    const moved = Math.abs(cx - startX) > 5 || Math.abs(cy - startY) > 5;
    if (window.innerWidth <= 680) {
      const bp = document.getElementById("bottom-panel")?.getBoundingClientRect();
      if (bp && cy > bp.top) { flashRemove(cardId); return; }
    } else {
      const sr = sidebar.getBoundingClientRect();
      if (cx >= sr.left && cx <= sr.right) { flashRemove(cardId); return; }
    }
    if (moved) { tryFuseNear(cardId); return; }
    const now = Date.now();
    if (now - lastTap < 350) { lastTap = 0; duplicateCard(cardId); }
    else lastTap = now;
  };

  el.addEventListener("mousedown", ev => {
    if (ev.button !== 0) return;
    ev.preventDefault();
    onStart(ev.clientX, ev.clientY);
    const mm = e => onMove(e.clientX, e.clientY);
    const mu = e => { onEnd(e.clientX, e.clientY); document.removeEventListener("mousemove", mm); document.removeEventListener("mouseup", mu); };
    document.addEventListener("mousemove", mm);
    document.addEventListener("mouseup", mu);
  });
  el.addEventListener("touchstart", ev => { ev.preventDefault(); const t = ev.touches[0]; onStart(t.clientX, t.clientY); }, { passive: false });
  el.addEventListener("touchmove", ev => { ev.preventDefault(); const t = ev.touches[0]; onMove(t.clientX, t.clientY); }, { passive: false });
  el.addEventListener("touchend", ev => { const t = ev.changedTouches[0]; onEnd(t.clientX, t.clientY); });
  el.addEventListener("touchcancel", () => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("dragging", "drag-to-delete");
    clearHighlights();
  });
}

function cardDist(a, b) { return Math.sqrt((a.x - b.x)**2 + (a.y - b.y)**2); }
const FUSE_DIST = 80;

function highlightNear(draggedId, nx, ny) {
  const draggedName = cards.find(c => c.id === draggedId)?.name;
  const closeCards = cards.filter(c => c.id !== draggedId && Math.sqrt((c.x-nx)**2 + (c.y-ny)**2) < FUSE_DIST);
  cards.forEach(c => c.el.classList.remove("near", "near-3", "near-fail"));
  closeCards.forEach(c => {
    const can2 = findRecipe2(draggedName, c.name) || isAntiPair(draggedName, c.name);
    const can3 = !can2 && closeCards.some(o => o.id !== c.id && findRecipe3(draggedName, c.name, o.name));
    if (can2) c.el.classList.add("near");
    else if (can3) c.el.classList.add("near-3");
    else c.el.classList.add("near-fail");
  });
}

function clearHighlights() { cards.forEach(c => c.el.classList.remove("near", "near-3", "near-fail")); }

// Essai de fusion quand on lâche une carte près d'autres
function tryFuseNear(draggedId) {
  const dragged = cards.find(c => c.id === draggedId);
  if (!dragged) return;
  const near = cards.filter(c => c.id !== draggedId && cardDist(dragged, c) < FUSE_DIST);
  if (near.length === 0) { SFX.drop(); return; }

  // Particule + antiparticule → annihilation, sauf si une recette existe
  // (ex. quark + antiquark de même saveur = méson)
  for (const nb of near) {
    if (isAntiPair(dragged.name, nb.name) && !findRecipe2(dragged.name, nb.name)) {
      doAnnihilation(dragged, nb); return;
    }
  }
  if (near.length >= 2) {
    for (let i = 0; i < near.length; i++) {
      for (let j = i+1; j < near.length; j++) {
        const rec = findRecipe3(dragged.name, near[i].name, near[j].name);
        if (rec) { doFusion([dragged, near[i], near[j]], rec); return; }
      }
    }
  }
  for (const nb of near) {
    const rec = findRecipe2(dragged.name, nb.name);
    if (rec) { doFusion([dragged, nb], rec); return; }
  }
  dragged.el.classList.add("shake");
  setTimeout(() => dragged.el.classList.remove("shake"), 400);
  SFX.fail();
  showToast(explainFail([dragged.name, ...near.map(n => n.name)]), "bad");
}

// ============================================================
// 5. ANNIHILATION : particule + antiparticule → 2 photons
// ============================================================
// Centre visuel d'une carte (x/y = coin haut-gauche)
function cardCenter(c) {
  return { x: c.x + c.el.offsetWidth / 2, y: c.y + c.el.offsetHeight / 2 };
}

const FX_RADIUS = 140;

function doAnnihilation(cardA, cardB) {
  const ca = cardCenter(cardA), cb = cardCenter(cardB);
  const mx = (ca.x + cb.x) / 2;
  const my = (ca.y + cb.y) / 2;
  cardA.el.classList.add("annihilating");
  cardB.el.classList.add("annihilating");
  SFX.annihilate();
  spawnAnnihilationFX(mx, my, FX_RADIUS);
  showToast("💥 Annihilation : γ + γ", "good");
  setTimeout(() => {
    removeCard(cardA.id);
    removeCard(cardB.id);
    spawnCard("Photon", mx - 90, my - 20, true);
    spawnCard("Photon", mx + 10, my - 20, true);
    spawnParticles(mx, my);
  }, 450);
}

function spawnAnnihilationFX(cx, cy, radius) {
  const area = canvasArea();
  const rect = area.getBoundingClientRect();
  const ax = rect.left + cx, ay = rect.top + cy;
  const wave = document.createElement("div");
  wave.className = "annihilation-wave";
  wave.style.left = ax + "px"; wave.style.top = ay + "px";
  wave.style.animation = "none";
  document.body.appendChild(wave);
  wave.animate(
    [
      { width: "0px", height: "0px", opacity: 1, borderWidth: "3px" },
      { width: (radius * 2) + "px", height: (radius * 2) + "px", opacity: 0, borderWidth: "1px" }
    ],
    { duration: 700, easing: "ease-out", fill: "forwards" }
  );
  setTimeout(() => wave.remove(), 800);
  const flash = document.createElement("div");
  flash.className = "annihilation-flash";
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 300);
  const cols = ["#ffffff","#a78bfa","#f472b6","#60a5fa","#34d399"];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement("div");
    p.className = "part";
    const a = i / 40 * Math.PI * 2;
    const d = radius * 0.4 + Math.random() * radius * 0.6;
    const sz = 4 + Math.random() * 8;
    p.style.cssText = `left:${ax}px;top:${ay}px;width:${sz}px;height:${sz}px;background:${cols[i%cols.length]};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px;animation-duration:${.6+Math.random()*.5}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

// ============================================================
// 6. FUSION : conditions conservées + plusieurs résultats
// ============================================================
function doFusion(involved, rec) {
  const results = [].concat(rec.r);
  const isCond  = c => ELEMENTS[c.name].cat === "condition";
  const mx = involved.reduce((s,c) => s + c.x, 0) / involved.length;
  const my = involved.reduce((s,c) => s + c.y, 0) / involved.length;

  // Les cartes « condition » ne sont jamais consommées
  involved.filter(c => !isCond(c)).forEach(c => {
    c.el.classList.add("fusing");
    setTimeout(() => removeCard(c.id), 300);
  });

  const fresh = results.filter((n, i) => !discovered.has(n) && results.indexOf(n) === i);
  results.forEach(n => discovered.add(n));
  fresh.forEach(n => newElements.add(n));
  foundRecipes.add(recipeKey(rec));
  fusionCount++;

  setTimeout(() => {
    const rad = results.length > 1 ? 40 + results.length * 8 : 0;
    results.forEach((n, i) => {
      const a = (i / results.length) * Math.PI * 2;
      spawnCard(n, mx + Math.cos(a) * rad, my + Math.sin(a) * rad, true);
    });
    spawnParticles(mx, my);
    SFX.merge();
    if (fresh.length) { SFX.discover(); showModal(fresh[0], rec, fresh.length - 1); }
    else showToast("Déjà découvert : " + results.map(n => ELEMENTS[n].label).join(" + "), "good");
  }, 320);

  renderSidebar();
  updateStats();
  saveState();
}

// ============================================================
// 7. DROP
// ============================================================
function initCanvasDrop() {
  const area = canvasArea();
  area.addEventListener("dragover", ev => {
    ev.preventDefault();
    const name = ev.dataTransfer.getData("spawn");
    const rect = area.getBoundingClientRect();
    const x = ev.clientX - rect.left - 55;
    const y = ev.clientY - rect.top - 18;
    const closeCards = cards.filter(c => Math.sqrt((c.x-x)**2 + (c.y-y)**2) < FUSE_DIST);
    cards.forEach(c => c.el.classList.remove("near", "near-fail", "near-3"));
    closeCards.forEach(c => {
      const can2 = findRecipe2(name, c.name) || isAntiPair(name, c.name);
      const can3 = !can2 && closeCards.some(other => other.id !== c.id && findRecipe3(name, c.name, other.name));
      if (can2) c.el.classList.add("near");
      else if (can3) c.el.classList.add("near-3");
      else c.el.classList.add("near-fail");
    });
  });
  area.addEventListener("dragleave", () => clearHighlights());
  area.addEventListener("drop", ev => {
    ev.preventDefault();
    clearHighlights();
    const name = ev.dataTransfer.getData("spawn");
    if (!name || !ELEMENTS[name]) return;
    const rect = area.getBoundingClientRect();
    const x = ev.clientX - rect.left - 55;
    const y = ev.clientY - rect.top - 18;
    const c = spawnCard(name, x, y, true);
    tryFuseNear(c.id);
  });
}

// ============================================================
// 8. STATS / MODAL / TOAST / PARTICULES
// ============================================================
function updateStats() {
  const total = Object.keys(ELEMENTS).length;
  document.getElementById("nd").textContent = discovered.size;
  document.getElementById("nt").textContent = total;
  document.getElementById("fc").textContent = fusionCount;
  document.getElementById("prog-bar").style.width = (discovered.size / total * 100) + "%";
}

// « extra » = nombre d'autres éléments découverts par la même recette
function showModal(name, rec, extra) {
  const e = ELEMENTS[name];
  document.getElementById("m-emoji").textContent = e.emoji;
  document.getElementById("m-name").textContent  = e.label;
  document.getElementById("m-cat").textContent   = name + " · " + e.cat;
  document.getElementById("m-eq").textContent    = rec.eq;
  document.getElementById("m-desc").textContent  =
    rec.info + (extra > 0 ? "  (+" + extra + " autre" + (extra > 1 ? "s" : "") + " découverte" + (extra > 1 ? "s" : "") + ")" : "");
  const m = document.getElementById("modal");
  m.style.display = "flex";
  requestAnimationFrame(() => m.classList.add("show"));
}
function closeModal() {
  const m = document.getElementById("modal");
  m.classList.remove("show");
  setTimeout(() => { m.style.display = "none"; }, 250);
}
let _tt;
function showToast(msg, type) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className   = "show" + (type === "good" ? " good" : "");
  clearTimeout(_tt);
  _tt = setTimeout(() => { t.className = ""; }, 2600);
}
function spawnParticles(cx, cy) {
  const area = canvasArea();
  const rect = area.getBoundingClientRect();
  const ax = rect.left + cx, ay = rect.top + cy;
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
// 9. FOND QUANTIQUE (optimisé)
// ============================================================
const QP_SYMBOLS = ["ψ","φ","Ω","∇","∂","ħ","∞","⊗","⊕","Λ","γ","β","α","π","ν","μ","τ","σ","ρ","δ","ε","ζ","η","θ","κ","λ","ξ","χ"];

function initQuantumBg() {
  const bg = document.getElementById("quantum-bg");
  if (!bg) return;

  // Respecte « réduire les animations »
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const mobile = window.innerWidth <= 680;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
  bg.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const COLS = mobile ? 10 : 16, ROWS = mobile ? 8 : 13;
  const AMP = 9, FREQ = 0.14, SPEED = 0.012;
  const FRAME_MS = 1000 / 30;           // 30 fps max
  let W, H, t = 0, last = 0, running = true;

  // Thème mis en cache
  let dark = document.body.classList.contains("dark");
  new MutationObserver(() => { dark = document.body.classList.contains("dark"); })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });

  function resize() { W = canvas.width = bg.offsetWidth; H = canvas.height = bg.offsetHeight; }
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  resize();

  function draw(now) {
    if (!running) return;
    requestAnimationFrame(draw);
    if (now - last < FRAME_MS) return;
    last = now;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = dark ? "rgba(99,120,248,.55)" : "rgba(80,60,200,.35)";
    const size = dark ? 2.8 : 2.2;
    const cw = W / COLS, ch = H / ROWS;

    ctx.beginPath();                      // un seul chemin, un seul fill
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        const wave = Math.sin(c * FREQ + r * FREQ * 0.7 + t) * AMP
                   + Math.sin(c * FREQ * 0.4 - r * FREQ * 1.3 + t * 0.7) * AMP * 0.6
                   + Math.sin(c * FREQ * 1.1 + r * FREQ * 0.3 - t * 1.2) * AMP * 0.3;
        ctx.rect(c * cw + wave, r * ch + wave * 0.55, size, size);
      }
    }
    ctx.fill();
    t += SPEED * 2;                       // compense les 30 fps
  }
  requestAnimationFrame(draw);

  // Pause totale quand l'onglet est caché
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; requestAnimationFrame(draw); }
  });

  // Symboles flottants : moins fréquents et plafonnés
  const MAX_SYM = mobile ? 6 : 14;
  setInterval(() => {
    if (document.hidden || bg.querySelectorAll(".qfluc").length >= MAX_SYM) return;
    const sym = document.createElement("span");
    sym.className = "qfluc";
    sym.textContent = QP_SYMBOLS[Math.floor(Math.random() * QP_SYMBOLS.length)];
    sym.style.left = (Math.random() * bg.offsetWidth) + "px";
    sym.style.top  = (Math.random() * bg.offsetHeight) + "px";
    sym.style.fontSize = (10 + Math.random() * 18) + "px";
    sym.style.animationDuration = (.8 + Math.random() * 1.4) + "s";
    bg.appendChild(sym);
    setTimeout(() => sym.remove(), 2500);
  }, mobile ? 400 : 200);
}

// ============================================================
// 10. BOOT
// ============================================================
// Style + filtre « Conditions » + ligne d'aide (évite de toucher index.html / style.css)
function setupConditionsUI() {
  const st = document.createElement("style");
  st.textContent = `
    :root { --c-condition:#fce7f3; --cb-condition:#ec4899; }
    body.dark { --c-condition:rgba(236,72,153,.16); }
    .el-chip[data-cat=condition]     { background:var(--c-condition); border-color:var(--cb-condition); border-style:dashed; }
    .canvas-card[data-cat=condition] { border-left:2.5px dashed var(--cb-condition); }
  `;
  document.head.appendChild(st);

  document.querySelectorAll('.filt[data-f="all"]').forEach(btn => {
    const b = btn.cloneNode(false);        // garde le onclick d'origine
    b.classList.remove("on");
    b.dataset.f = "condition";
    b.textContent = "Conditions";
    btn.insertAdjacentElement("afterend", b);
  });

  const hint = document.querySelector("#canvas-hint p");
  if (hint) hint.innerHTML = hint.innerHTML.replace(
    "Double-clic pour dupliquer<br>",
    "Double-clic pour dupliquer<br>Les conditions (🔥 ❄️ ⏳) ne sont jamais consommées<br>"
  );
}

document.addEventListener("DOMContentLoaded", () => {
  setupConditionsUI();
  init();
  initCanvasDrop();
  initQuantumBg();
  updateSoundBtn();

  // Thème sauvegardé
  const st = readSettings();
  if (st.theme === "dark") {
    document.body.classList.add("dark");
    document.getElementById("theme-btn").textContent = "☀️";
  }
  // Sidebar sauvegardée (gauche/droite)
  if (st.sidebarRight) {
    sideRight = true;
    applySide();
  }
  // Son sauvegardé
  soundOn = st.sound !== "off";
  updateSoundBtn();

  document.getElementById("srch-mobile")?.addEventListener("input", renderMobile);

  function adjustBars() {
    if (window.innerWidth <= 680) {
      const top = document.getElementById("sidebar").offsetHeight;
      const bot = document.getElementById("bottom-panel")?.offsetHeight || 0;
      document.getElementById("canvas").style.paddingTop    = top + "px";
      document.getElementById("canvas").style.paddingBottom = bot + "px";
    } else {
      document.getElementById("canvas").style.paddingTop    = "";
      document.getElementById("canvas").style.paddingBottom = "";
    }
  }
  adjustBars();
  window.addEventListener("resize", adjustBars);
  new ResizeObserver(adjustBars).observe(document.getElementById("sidebar"));
  const bp = document.getElementById("bottom-panel");
  if (bp) new ResizeObserver(adjustBars).observe(bp);

  document.getElementById("theme-btn").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const dark = document.body.classList.contains("dark");
    document.getElementById("theme-btn").textContent = dark ? "☀️" : "🌙";
    writeSettings({ theme: dark ? "dark" : "light" });
  });

  document.addEventListener("contextmenu", ev => ev.preventDefault());
});

// ============================================================
// 11. RESIZER
// ============================================================
const resizer = document.getElementById("sidebar-resizer");
let resizerDragging = false;
resizer.addEventListener("mousedown", ev => {
  resizerDragging = true;
  resizer.classList.add("dragging");
  ev.preventDefault();
});
document.addEventListener("mousemove", ev => {
  if (!resizerDragging) return;
  const maxW = window.innerWidth * 0.38;
  const raw  = sideRight ? window.innerWidth - ev.clientX : ev.clientX;
  const newW = Math.min(Math.max(180, raw), maxW);
  document.documentElement.style.setProperty("--sidebar-w", newW + "px");
});
document.addEventListener("mouseup", () => {
  resizerDragging = false;
  resizer.classList.remove("dragging");
});

// ============================================================
// 12. RECETTES (résultats multiples)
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
function renderRecipes() {
  const search = (document.getElementById("recipe-search")?.value || "").toLowerCase().trim();
  const list = document.getElementById("recipe-list");
  if (!list) return;
  const lbl = n => (ELEMENTS[n]?.label || n);
  const found = [...RECIPES_2, ...RECIPES_3].filter(rec => {
    if (!foundRecipes.has(recipeKey(rec))) return false;
    if (!search) return true;
    return [rec.a, rec.b, rec.c, ...[].concat(rec.r)].filter(Boolean)
      .some(n => lbl(n).toLowerCase().includes(search));
  });
  list.innerHTML = "";
  if (found.length === 0) {
    list.innerHTML = `<div style="text-align:center;color:var(--muted);padding:20px;font-size:.8rem;">Aucune recette trouvée</div>`;
    return;
  }
  found.forEach(rec => {
    const ing = [rec.a, rec.b, rec.c].filter(Boolean)
      .map(n => `<span>${ELEMENTS[n]?.emoji || ""}</span><span>${lbl(n)}</span>`)
      .join(`<span style="color:var(--muted)">+</span>`);
    const res = [].concat(rec.r).map(n => (ELEMENTS[n]?.emoji || "") + " " + lbl(n)).join(" + ");
    const div = document.createElement("div");
    div.className = "recipe-item";
    div.innerHTML = `${ing}<span style="color:var(--muted)">→</span><span class="ri-result">${res}</span>`;
    list.appendChild(div);
  });
}

// ============================================================
// 13. SIDEBAR GAUCHE ↔ DROITE
// ============================================================
function applySide() {
  const sidebar = document.getElementById("sidebar");
  const canvas = document.getElementById("canvas");
  const rsz = document.getElementById("sidebar-resizer");
  if (sideRight) {
    sidebar.style.left = "auto";
    sidebar.style.right = "0";
    sidebar.style.borderRight = "none";
    sidebar.style.borderLeft = "1px solid var(--border)";
    canvas.style.left = "0";
    canvas.style.right = "var(--sidebar-w)";
    rsz.style.left = "auto";
    rsz.style.right = "var(--sidebar-w)";
  } else {
    sidebar.style.left = "0";
    sidebar.style.right = "auto";
    sidebar.style.borderLeft = "none";
    sidebar.style.borderRight = "1px solid var(--border)";
    canvas.style.left = "var(--sidebar-w)";
    canvas.style.right = "0";
    rsz.style.left = "var(--sidebar-w)";
    rsz.style.right = "auto";
  }
}
function toggleSide() {
  sideRight = !sideRight;
  applySide();
  writeSettings({ sidebarRight: sideRight });
}

// ============================================================
// 14. SON
// ============================================================
let soundOn = true;
let audioCtx = null;
let masterGain = null;

function getAudio() {
  if (!soundOn) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function tone({ freq, freqEnd, type = "sine", start = 0, dur = 0.15, vol = 0.2, attack = 0.005 }) {
  const ctx = getAudio(); if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(masterGain);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise({ start = 0, dur = 0.3, vol = 0.2, fromFreq = 4000, toFreq = 200 }) {
  const ctx = getAudio(); if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filt = ctx.createBiquadFilter(); filt.type = "lowpass";
  filt.frequency.setValueAtTime(fromFreq, t0);
  filt.frequency.exponentialRampToValueAtTime(toFreq, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filt); filt.connect(g); g.connect(masterGain);
  src.start(t0);
}
const SFX = {
  spawn() { tone({ freq: 380, freqEnd: 640, dur: 0.09, vol: 0.18 }); },
  pickup() { tone({ freq: 540, freqEnd: 470, dur: 0.05, vol: 0.08, type: "triangle" }); },
  drop() { tone({ freq: 300, freqEnd: 200, dur: 0.08, vol: 0.14 }); },
  remove() { tone({ freq: 520, freqEnd: 200, dur: 0.13, vol: 0.12 }); },
  merge() {
    tone({ freq: 260, freqEnd: 520, dur: 0.2, vol: 0.22 });
    tone({ freq: 520, freqEnd: 800, start: 0.06, dur: 0.16, vol: 0.12, type: "triangle" });
    noise({ dur: 0.15, vol: 0.05, fromFreq: 3000, toFreq: 500 });
  },
  discover() {
    [659.25, 830.61, 987.77, 1318.51].forEach((f, i) => {
      tone({ freq: f, start: 0.12 + i * 0.08, dur: 0.6, vol: 0.14 });
      tone({ freq: f * 2, start: 0.12 + i * 0.08, dur: 0.4, vol: 0.04, type: "triangle" });
    });
  },
  fail() { tone({ freq: 220, freqEnd: 110, dur: 0.22, vol: 0.2, type: "triangle" }); },
  annihilate() {
    noise({ dur: 0.9, vol: 0.5, fromFreq: 6000, toFreq: 80 });
    tone({ freq: 160, freqEnd: 30, dur: 0.8, vol: 0.4 });
    tone({ freq: 1200, freqEnd: 100, dur: 0.4, vol: 0.1, type: "square" });
  }
};
function toggleSound() {
  soundOn = !soundOn;
  writeSettings({ sound: soundOn ? "on" : "off" });
  updateSoundBtn();
  if (soundOn) SFX.spawn();
}
function updateSoundBtn() {
  const b = document.getElementById("sound-btn");
  if (b) b.textContent = soundOn ? "🔊" : "🔇";
}
