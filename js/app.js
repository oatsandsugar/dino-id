/**
 * dino-id.com — Main Application Controller
 * Zero-build Vanilla ES Module app implementing:
 * 1. Identify (A/B toggle: 6 Broad Shapes vs. 13 All Groups, branching tree, backtracking, live matches)
 * 2. Catalog & Filters (McMaster-Carr facet rail across Era, Geography, Museum, Fossil Site, Size, Teeth)
 * 3. Evolutionary Relatives Tree (with "Visual lookalikes ≠ Close relatives" callouts)
 * 4. Separate "Where Did You See It?" media/edition lookup
 * 5. Built-in Blind Test Runner with one-click Replay in Quiz
 */

import { ANIMALS, ANIMALS_BY_ID, FAMILY_GROUPS } from './data/animals.js';
import { QUESTIONS } from './data/questions.js';
import { MEDIA_ENTRIES } from './data/media.js';
import { RELATIVES_TREE, LOOKALIKE_CONTRASTS } from './data/relatives.js';
import { BLIND_TESTS } from './data/blind-tests-data.js';
import { evaluateSession, MAX_LEVELS } from './engine.js';
import { getIllustration } from './illustrations.js';

const state = {
  activeTab: 'identify',
  level1Mode: 'broad', // 'broad' (6 cards) | 'all' (13 cards)
  history: [],         // [{ questionId, optionId }]
  forceContinue: false,
  catalogFilters: {
    search: '',
    dinoFilter: 'all', // 'all' | 'dino' | 'non_dino'
    era: 'all',
    geography: 'all',
    museum: 'all',
    fossilSite: 'all',
    sizeClass: 'all',
    toothShape: 'all',
  },
  mediaSearch: '',
};

// =========================================================================
// INITIALIZATION
// =========================================================================
function init() {
  document.getElementById('nav-catalog-count').textContent = String(ANIMALS.length);

  // Navigation tabs
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });

  document.getElementById('brand-home').addEventListener('click', () => {
    setActiveTab('identify');
  });

  // Level 1 A/B Toggle
  document.getElementById('mode-broad').addEventListener('click', () => switchLevel1Mode('broad'));
  document.getElementById('mode-all').addEventListener('click', () => switchLevel1Mode('all'));

  // Back / Reset controls
  document.getElementById('btn-undo').addEventListener('click', () => {
    if (state.history.length > 0) {
      state.history = state.history.slice(0, -1);
      state.forceContinue = false;
      renderIdentify();
    }
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    state.history = [];
    state.forceContinue = false;
    renderIdentify();
  });

  // Catalog search & clear
  document.getElementById('catalog-search').addEventListener('input', (e) => {
    state.catalogFilters.search = e.target.value;
    renderCatalogGrid();
  });

  document.getElementById('btn-clear-filters').addEventListener('click', () => {
    state.catalogFilters = {
      search: '',
      dinoFilter: 'all',
      era: 'all',
      geography: 'all',
      museum: 'all',
      fossilSite: 'all',
      sizeClass: 'all',
      toothShape: 'all',
    };
    document.getElementById('catalog-search').value = '';
    renderCatalogRail();
    renderCatalogGrid();
  });

  // Spec sheet modal close
  document.getElementById('modal-close').addEventListener('click', closeSpecModal);
  document.getElementById('spec-modal').addEventListener('click', (e) => {
    if (e.target.id === 'spec-modal') closeSpecModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSpecModal();
  });

  renderIdentify();
  renderCatalogRail();
  renderCatalogGrid();
  renderRelatives();
  renderMedia();
  renderTests();
}

function setActiveTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const active = panel.id === `tab-${tabId}`;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });
}

function switchLevel1Mode(mode) {
  if (state.level1Mode === mode) return;
  state.level1Mode = mode;
  state.history = [];
  state.forceContinue = false;
  document.getElementById('mode-broad').classList.toggle('is-active', mode === 'broad');
  document.getElementById('mode-all').classList.toggle('is-active', mode === 'all');
  renderIdentify();
}

// =========================================================================
// TAB 1: IDENTIFY QUIZ
// =========================================================================
function renderIdentify() {
  const session = evaluateSession(state.level1Mode, state.history);
  const { assessment, nextQuestion, level } = session;

  document.getElementById('btn-undo').disabled = state.history.length === 0;
  document.getElementById('btn-reset').disabled = state.history.length === 0;

  renderBreadcrumbs();
  renderMobileMatchBar(assessment);
  renderQuestionPane(session);
  renderMatchPane(session);
}

function renderBreadcrumbs() {
  const bar = document.getElementById('breadcrumb-bar');
  if (state.history.length === 0) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  bar.hidden = false;
  const chips = state.history
    .map((step, idx) => {
      const q = QUESTIONS[step.questionId];
      const opt = q?.options.find((o) => o.id === step.optionId);
      const qLabel = q ? q.shortLabel : step.questionId;
      const oLabel = opt ? opt.label : step.optionId;
      return `
        <button type="button" class="crumb-chip" data-rewind="${idx}" title="Click to change Q${idx + 1}">
          <span class="crumb-step">Q${idx + 1}</span>
          <span><strong>${escapeHtml(qLabel)}:</strong> ${escapeHtml(oLabel)}</span>
          <span class="crumb-x" aria-hidden="true">↺</span>
        </button>
      `;
    })
    .join('');

  bar.innerHTML = `<span class="crumb-label">Clues (tap to edit):</span>${chips}`;
  bar.querySelectorAll('[data-rewind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rewind);
      state.history = state.history.slice(0, idx);
      state.forceContinue = false;
      renderIdentify();
    });
  });
}

function renderMobileMatchBar(assessment) {
  const bar = document.getElementById('mobile-match-bar');
  if (!assessment.shouldSurfaceMatch || !assessment.topMatch) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  const a = assessment.topMatch.animal;
  bar.hidden = false;
  bar.classList.toggle('is-non-dino', !a.isDinosaur);
  bar.innerHTML = `
    <div class="mobile-match-info">
      <div class="mobile-match-kicker">${escapeHtml(assessment.statusLabel)}</div>
      <div class="mobile-match-name">${escapeHtml(assessment.headline)}</div>
    </div>
    <button type="button" class="btn-utility" id="mobile-jump-match">Compare ↓</button>
  `;
  bar.querySelector('#mobile-jump-match').addEventListener('click', () => {
    document.getElementById('match-pane').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderQuestionPane(session) {
  const pane = document.getElementById('question-pane');
  const { nextQuestion, assessment, level } = session;

  // Show honest completion card if engine reached an honest stop (or no more questions)
  if (!nextQuestion || (assessment.isHonestStop && !state.forceContinue)) {
    const canKeepGoing = Boolean(nextQuestion && state.history.length < MAX_LEVELS);
    const topAnimal = assessment.topMatch?.animal;
    pane.innerHTML = `
      <div class="finish-card ${assessment.isAmbiguous ? 'is-ambiguous' : ''}">
        <span class="mono-code">IDENTIFICATION SUMMARY · ${state.history.length} QUESTION${state.history.length === 1 ? '' : 'S'} ANSWERED</span>
        <h3>${escapeHtml(assessment.headline)}</h3>
        <p>${
          assessment.isAmbiguous
            ? 'Stopping with an honest comparison instead of forcing a false exact species ID. Compare the top lookalikes and fossil-evidence notes on the right.'
            : topAnimal
              ? escapeHtml(topAnimal.keyClue)
              : 'Compare the ranked candidates on the right, or backtrack any clue above.'
        }</p>
        <div class="finish-actions">
          ${topAnimal ? `<button type="button" class="btn-primary" id="btn-finish-spec">Open Spec Sheet (${escapeHtml(topAnimal.catalogCode)})</button>` : ''}
          ${canKeepGoing ? `<button type="button" class="btn-utility" id="btn-keep-refining">Ask Next Question (Q${level})</button>` : ''}
          <button type="button" class="btn-utility" id="btn-finish-restart">Identify Another Toy</button>
        </div>
      </div>
    `;
    pane.querySelector('#btn-finish-spec')?.addEventListener('click', () => openSpecModal(topAnimal.id));
    pane.querySelector('#btn-keep-refining')?.addEventListener('click', () => {
      state.forceContinue = true;
      renderIdentify();
    });
    pane.querySelector('#btn-finish-restart')?.addEventListener('click', () => {
      state.history = [];
      state.forceContinue = false;
      renderIdentify();
    });
    return;
  }

  const isAllGroups = nextQuestion.layout === 'all-groups';
  let cardsHtml = '';

  if (isAllGroups) {
    const mainOpts = nextQuestion.options.filter((o) => o.section === 'main');
    const nonDinoOpts = nextQuestion.options.filter((o) => o.section === 'non_dino');
    const footerOpts = nextQuestion.options.filter((o) => o.section === 'footer');

    cardsHtml += mainOpts.map((opt) => renderOptionCard(opt)).join('');
    cardsHtml += `<div class="group-divider">Often Not a Dinosaur</div>`;
    cardsHtml += nonDinoOpts.map((opt) => renderOptionCard(opt)).join('');
    cardsHtml += footerOpts.map((opt) => renderOptionCard(opt, { fullRow: true })).join('');
  } else {
    cardsHtml = nextQuestion.options.map((opt) => renderOptionCard(opt)).join('');
  }

  pane.innerHTML = `
    <div class="q-header">
      <div class="q-meta-row">
        <span class="mono-code">LEVEL ${level} OF ${MAX_LEVELS} MAX · ${escapeHtml(nextQuestion.shortLabel.toUpperCase())}</span>
        ${nextQuestion.isWeakClue ? '<span class="weak-pill">LIGHT CLUE · POSE VARIES</span>' : ''}
      </div>
      <h1 class="q-title">${escapeHtml(nextQuestion.prompt)}</h1>
      <p class="q-helper">${escapeHtml(nextQuestion.helper)}</p>
    </div>
    <div class="option-grid ${isAllGroups ? 'is-all-groups' : ''}">
      ${cardsHtml}
    </div>
  `;

  pane.querySelectorAll('[data-option-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.history = [...state.history, { questionId: nextQuestion.id, optionId: btn.dataset.optionId }];
      state.forceContinue = false;
      renderIdentify();
    });
  });
}

function renderOptionCard(opt, { fullRow = false } = {}) {
  const classes = ['option-card'];
  if (opt.isNotSure) classes.push('is-not-sure');
  if (fullRow) classes.push('is-full-row');
  return `
    <button type="button" class="${classes.join(' ')}" data-option-id="${escapeHtml(opt.id)}">
      <div class="option-art">${getIllustration(opt.art)}</div>
      <div>
        <div class="option-label">${escapeHtml(opt.label)}</div>
        <div class="option-hint">${escapeHtml(opt.hint || '')}</div>
      </div>
    </button>
  `;
}

function renderMatchPane(session) {
  const pane = document.getElementById('match-pane');
  const { assessment, scoredResult } = session;

  if (!assessment.shouldSurfaceMatch || !assessment.topMatch) {
    pane.innerHTML = `
      <div class="match-empty">
        <span class="mono-code">LIVE MATCH PANEL</span>
        <h3>Current best match appears after Q2</h3>
        <p>Answer two quick visual questions to surface the leading match and up to three illustrated lookalikes.</p>
        <ul>
          <li><strong>Teal highlight</strong> marks the single clue to check on each drawing.</li>
          <li><strong>“Not sure”</strong> never eliminates an animal.</li>
          <li><strong>Overlapping clues:</strong> later close-ups can outweigh your first silhouette.</li>
          <li><strong>Honest science:</strong> non-dinosaurs and uncertain toy pairs are clearly flagged.</li>
        </ul>
      </div>
    `;
    return;
  }

  const lead = assessment.topMatch;
  const animal = lead.animal;

  // If this is an honest ambiguous pair (e.g. Brachiosaurus / Giraffatitan or Microraptor / Anchiornis),
  // display the paired headline clearly alongside the top lookalike!
  const sourcesHtml = (animal.sources || [])
    .map((s) => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`)
    .join('');

  const matchedTags = lead.matchedClues
    .slice(-5)
    .map((c) => `<span class="clue-tag">✓ ${escapeHtml(c)}</span>`)
    .join('');
  const conflictTags = lead.conflictedClues
    .map((c) => `<span class="clue-tag is-conflict">! ${escapeHtml(c)}</span>`)
    .join('');

  const lookalikesHtml = assessment.lookalikes
    .map(
      (item) => `
      <button type="button" class="lookalike-card" data-inspect-animal="${escapeHtml(item.animal.id)}">
        <div class="lookalike-art">${getIllustration(item.animal.svgType)}</div>
        <div>
          <div class="lookalike-head">
            <span class="lookalike-name">${escapeHtml(item.animal.name)}</span>
            <span class="taxon-badge ${item.animal.isDinosaur ? '' : 'is-non-dino'}">${item.animal.isDinosaur ? 'Dinosaur' : 'Not a dino'}</span>
          </div>
          <div class="lookalike-clue">${escapeHtml(item.clue)}</div>
        </div>
      </button>
    `
    )
    .join('');

  pane.innerHTML = `
    <div class="status-bar">
      <span class="status-pill ${assessment.isAmbiguous ? 'is-ambiguous' : ''}">${escapeHtml(assessment.statusLabel)}</span>
      <span class="mono-code">${escapeHtml(animal.catalogCode)}</span>
    </div>

    <div class="lead-card">
      <div class="lead-top">
        <div class="lead-art">${getIllustration(animal.svgType)}</div>
        <div>
          <span class="taxon-badge ${animal.isDinosaur ? '' : 'is-non-dino'}">${escapeHtml(animal.taxonBadge)}</span>
          <h2 class="lead-name">${escapeHtml(assessment.isAmbiguous ? assessment.headline : animal.name)}</h2>
          <div class="lead-pronounce">${escapeHtml(animal.pronunciation)} · ${escapeHtml(animal.era)}</div>
        </div>
      </div>

      <p class="lead-clue"><strong>Key clue:</strong> ${escapeHtml(animal.keyClue)}</p>

      ${
        animal.uncertaintyNote
          ? `<div class="caution-box"><strong>Toy &amp; Fossil Evidence Note</strong>${escapeHtml(animal.uncertaintyNote)}</div>`
          : ''
      }

      <div class="clue-tags">${matchedTags}${conflictTags}</div>

      <div class="lead-footer">
        <div class="source-links">${sourcesHtml}</div>
        <button type="button" class="btn-utility" data-inspect-animal="${escapeHtml(animal.id)}">Full Spec Sheet →</button>
      </div>
    </div>

    <div class="lookalikes-section">
      <h3 class="section-kicker">Visual Lookalikes &amp; What Separates Them</h3>
      <div class="lookalike-list">${lookalikesHtml}</div>
    </div>
  `;

  pane.querySelectorAll('[data-inspect-animal]').forEach((btn) => {
    btn.addEventListener('click', () => openSpecModal(btn.dataset.inspectAnimal));
  });
}

// =========================================================================
// TAB 2: CATALOG & FILTERS ("OTHER WAYS TO PLAY")
// =========================================================================
function getUniqueValues(extractor) {
  const set = new Set();
  for (const a of ANIMALS) {
    const val = extractor(a);
    if (Array.isArray(val)) val.forEach((v) => set.add(v));
    else if (val) set.add(val);
  }
  return [...set].sort();
}

function renderCatalogRail() {
  const rail = document.getElementById('filter-rail');
  const eras = getUniqueValues((a) => a.era);
  const geos = getUniqueValues((a) => a.geography);
  const museums = getUniqueValues((a) => a.museums);
  const sites = getUniqueValues((a) => a.fossilSite);

  const f = state.catalogFilters;

  rail.innerHTML = `
    <div class="filter-group">
      <div class="filter-title">Classification</div>
      <div class="filter-pills">
        <button type="button" class="filter-pill ${f.dinoFilter === 'all' ? 'is-active' : ''}" data-f-dino="all">All (${ANIMALS.length})</button>
        <button type="button" class="filter-pill ${f.dinoFilter === 'dino' ? 'is-active' : ''}" data-f-dino="dino">Dinosaurs &amp; Birds</button>
        <button type="button" class="filter-pill ${f.dinoFilter === 'non_dino' ? 'is-active' : ''}" data-f-dino="non_dino">Not Dinosaurs</button>
      </div>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-era">Era</label>
      <select id="f-era" class="filter-select">
        <option value="all">All Eras</option>
        ${eras.map((v) => `<option value="${escapeHtml(v)}" ${f.era === v ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-geo">Geography</label>
      <select id="f-geo" class="filter-select">
        <option value="all">All Regions</option>
        ${geos.map((v) => `<option value="${escapeHtml(v)}" ${f.geography === v ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-museum">Museum Display</label>
      <select id="f-museum" class="filter-select">
        <option value="all">Any Museum</option>
        ${museums.map((v) => `<option value="${escapeHtml(v)}" ${f.museum === v ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-site">Fossil Discovery Site</label>
      <select id="f-site" class="filter-select">
        <option value="all">Any Fossil Site</option>
        ${sites.map((v) => `<option value="${escapeHtml(v)}" ${f.fossilSite === v ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-size">Size Class</label>
      <select id="f-size" class="filter-select">
        <option value="all">All Sizes</option>
        <option value="tiny" ${f.sizeClass === 'tiny' ? 'selected' : ''}>Tiny / Dog-to-Human (&lt;2.5 m)</option>
        <option value="human" ${f.sizeClass === 'human' ? 'selected' : ''}>Medium / Car-sized (3–7 m)</option>
        <option value="bus" ${f.sizeClass === 'bus' ? 'selected' : ''}>Large / Bus-sized (7–13 m)</option>
        <option value="giant" ${f.sizeClass === 'giant' ? 'selected' : ''}>Giant (14 m+)</option>
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-teeth">Visible Tooth / Mouth Shape</label>
      <select id="f-teeth" class="filter-select">
        <option value="all">Any Mouth</option>
        <option value="blade" ${f.toothShape === 'blade' ? 'selected' : ''}>Serrated meat-eater blades</option>
        <option value="conical" ${f.toothShape === 'conical' ? 'selected' : ''}>Conical fish/croc teeth</option>
        <option value="needle" ${f.toothShape === 'needle' ? 'selected' : ''}>Needle-like teeth</option>
        <option value="peg_spoon" ${f.toothShape === 'peg_spoon' ? 'selected' : ''}>Peg / spoon plant teeth</option>
        <option value="beak" ${f.toothShape === 'beak' ? 'selected' : ''}>Beak (duckbill / parrot / bird)</option>
        <option value="none" ${f.toothShape === 'none' ? 'selected' : ''}>Toothless beak (pterosaur)</option>
      </select>
    </div>
  `;

  rail.querySelectorAll('[data-f-dino]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.catalogFilters.dinoFilter = btn.dataset.fDino;
      renderCatalogRail();
      renderCatalogGrid();
    });
  });

  const bindSelect = (id, key) => {
    rail.querySelector(`#${id}`).addEventListener('change', (e) => {
      state.catalogFilters[key] = e.target.value;
      renderCatalogGrid();
    });
  };
  bindSelect('f-era', 'era');
  bindSelect('f-geo', 'geography');
  bindSelect('f-museum', 'museum');
  bindSelect('f-site', 'fossilSite');
  bindSelect('f-size', 'sizeClass');
  bindSelect('f-teeth', 'toothShape');
}

function renderCatalogGrid() {
  const f = state.catalogFilters;
  const q = f.search.trim().toLowerCase();

  const filtered = ANIMALS.filter((a) => {
    if (f.dinoFilter === 'dino' && !a.isDinosaur) return false;
    if (f.dinoFilter === 'non_dino' && a.isDinosaur) return false;
    if (f.era !== 'all' && a.era !== f.era) return false;
    if (f.geography !== 'all' && a.geography !== f.geography) return false;
    if (f.museum !== 'all' && !a.museums.includes(f.museum)) return false;
    if (f.fossilSite !== 'all' && a.fossilSite !== f.fossilSite) return false;
    if (f.sizeClass !== 'all' && a.sizeClass !== f.sizeClass) return false;
    if (f.toothShape !== 'all' && a.toothShape !== f.toothShape) return false;
    if (q) {
      const hay = [a.name, a.commonName, a.taxonBadge, a.keyClue, a.era, a.geography, a.fossilSite, ...a.museums]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilter =
    q !== '' ||
    f.dinoFilter !== 'all' ||
    f.era !== 'all' ||
    f.geography !== 'all' ||
    f.museum !== 'all' ||
    f.fossilSite !== 'all' ||
    f.sizeClass !== 'all' ||
    f.toothShape !== 'all';

  document.getElementById('catalog-showing').textContent = `Showing ${filtered.length} of ${ANIMALS.length}`;
  document.getElementById('btn-clear-filters').hidden = !hasActiveFilter;

  const grid = document.getElementById('catalog-grid');
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="panel-intro" style="grid-column:1/-1"><p>No animals match those filters. Try clearing one facet.</p></div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (a) => `
      <button type="button" class="cat-card" data-inspect-animal="${escapeHtml(a.id)}">
        <div class="cat-card-top">
          <span class="mono-code">${escapeHtml(a.catalogCode)}</span>
          <span class="taxon-badge ${a.isDinosaur ? '' : 'is-non-dino'}">${a.isDinosaur ? 'Dinosaur' : 'Not a dino'}</span>
        </div>
        <div class="cat-card-art">${getIllustration(a.svgType)}</div>
        <div class="cat-card-name">${escapeHtml(a.name)}</div>
        <div class="cat-card-meta">${escapeHtml(a.era)} · ${escapeHtml(a.geography)}</div>
        <div class="cat-card-meta">${escapeHtml(a.lengthMeters)}</div>
      </button>
    `
    )
    .join('');

  grid.querySelectorAll('[data-inspect-animal]').forEach((btn) => {
    btn.addEventListener('click', () => openSpecModal(btn.dataset.inspectAnimal));
  });
}

// =========================================================================
// TAB 3: EVOLUTIONARY RELATIVES TREE
// =========================================================================
function renderRelatives() {
  const container = document.getElementById('relatives-content');

  const contrastsHtml = LOOKALIKE_CONTRASTS.map((c) => {
    const [a1, a2] = c.pair.map((id) => ANIMALS_BY_ID[id]);
    return `
      <div class="contrast-card">
        <h4>${escapeHtml(a1.commonName)} vs. ${escapeHtml(a2.commonName)}: ${escapeHtml(c.headline)}</h4>
        <p>${escapeHtml(c.explanation)}</p>
      </div>
    `;
  }).join('');

  const cladesHtml = RELATIVES_TREE.map(
    (clade) => `
    <div class="clade-card ${clade.isDinosaurBranch ? '' : 'is-non-dino'}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
        <h3>${escapeHtml(clade.title)}</h3>
        <span class="taxon-badge ${clade.isDinosaurBranch ? '' : 'is-non-dino'}">${clade.isDinosaurBranch ? 'True Dinosaurs' : 'Not Dinosaurs'}</span>
      </div>
      <p class="clade-sub">${escapeHtml(clade.subtitle)}</p>
      <div class="subbranch-list">
        ${clade.branches
          .map(
            (b) => `
          <div class="subbranch">
            <h4>${escapeHtml(b.title)}</h4>
            <p>${escapeHtml(b.note)}</p>
            <div class="tree-chips">
              ${b.animalIds
                .map((id) => {
                  const a = ANIMALS_BY_ID[id];
                  return a
                    ? `<button type="button" class="tree-chip" data-inspect-animal="${escapeHtml(a.id)}">${escapeHtml(a.name)}</button>`
                    : '';
                })
                .join('')}
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `
  ).join('');

  container.innerHTML = `
    <div class="panel-intro">
      <h2>Evolutionary Relatives Tree</h2>
      <p>Visual lookalikes in the quiz are grouped by what a kid sees on a toy — not necessarily by family tree. Tap any animal below to view its spec sheet.</p>
    </div>
    <h3 class="section-kicker">Why Visual Lookalikes Aren’t Always Close Relatives</h3>
    <div class="contrast-grid">${contrastsHtml}</div>
    <h3 class="section-kicker">Major Prehistoric Lineages</h3>
    ${cladesHtml}
  `;

  container.querySelectorAll('[data-inspect-animal]').forEach((btn) => {
    btn.addEventListener('click', () => openSpecModal(btn.dataset.inspectAnimal));
  });
}

// =========================================================================
// TAB 4: WHERE DID YOU SEE IT? (SEPARATE MEDIA LOOKUP)
// =========================================================================
function renderMedia() {
  const container = document.getElementById('media-content');
  const q = state.mediaSearch.trim().toLowerCase();

  const filtered = MEDIA_ENTRIES.filter((m) => {
    if (!q) return true;
    const animal = ANIMALS_BY_ID[m.animalId];
    return [m.source, m.mediaName, m.editionNote, m.anatomyDiff, animal?.name || '']
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const cardsHtml = filtered
    .map((m) => {
      const a = ANIMALS_BY_ID[m.animalId];
      return `
      <div class="media-card">
        <div class="media-source">${escapeHtml(m.source)} · ${escapeHtml(m.year)}</div>
        <h3 class="media-title">${escapeHtml(m.mediaName)}</h3>
        <div style="font-size:13px;color:var(--ink-muted)">${escapeHtml(m.editionNote)}</div>
        <div class="media-diff"><strong>Toy / Media vs. Fossil:</strong> ${escapeHtml(m.anatomyDiff)}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:6px;">
          ${a ? `<button type="button" class="btn-utility" data-inspect-animal="${escapeHtml(a.id)}">Inspect ${escapeHtml(a.name)} →</button>` : ''}
          ${m.referenceUrl ? `<a href="${escapeHtml(m.referenceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px;">Source ↗</a>` : ''}
        </div>
      </div>
    `;
    })
    .join('');

  container.innerHTML = `
    <div class="panel-intro">
      <h2>Where Did You See It? (Movies, Books &amp; Toy Editions)</h2>
      <p>Kept intentionally separate from the anatomy quiz: movies, books, and toy editions often change crests, scale, or species names without changing real fossil anatomy.</p>
      <div style="margin-top:10px;max-width:460px;">
        <input type="search" id="media-search-input" class="catalog-search" placeholder="Search Dinotopia, Skybax, Jurassic Park, Land Before Time, Schleich…" value="${escapeHtml(state.mediaSearch)}" />
      </div>
    </div>
    <div class="media-grid">${cardsHtml}</div>
  `;

  const input = container.querySelector('#media-search-input');
  input.addEventListener('input', (e) => {
    state.mediaSearch = e.target.value;
    renderMedia();
    const refocus = document.getElementById('media-search-input');
    refocus.focus();
    refocus.setSelectionRange(refocus.value.length, refocus.value.length);
  });

  container.querySelectorAll('[data-inspect-animal]').forEach((btn) => {
    btn.addEventListener('click', () => openSpecModal(btn.dataset.inspectAnimal));
  });
}

// =========================================================================
// TAB 5: BLIND TEST SUITE RUNNER
// =========================================================================
function evaluateBlindTest(tc) {
  // Check criterion 1: right family in top 3 by Q3 (or final step if <3)
  const q3Idx = Math.min(3, tc.steps.length);
  const q3Session = evaluateSession(tc.mode, tc.steps.slice(0, q3Idx));
  const top3AtQ3 = q3Session.scoredResult.ranked.slice(0, 3).map((r) => r.animal);
  const familyHitByQ3 = top3AtQ3.some(
    (a) => a.familyGroup === tc.expectedFamily || (a.secondaryGroups && a.secondaryGroups.includes(tc.expectedFamily))
  );

  // Check criterion 2: intended animal in top 3 by Q6 (or final step)
  const q6Idx = Math.min(6, tc.steps.length);
  const finalSession = evaluateSession(tc.mode, tc.steps.slice(0, q6Idx));
  const top3Final = finalSession.scoredResult.ranked.slice(0, 3).map((r) => r.animal.id);
  const animalHitByQ6 = tc.expectedAnimals.some((id) => top3Final.includes(id));

  // Check criterion 3: ambiguous toys never receive a false exact ID (`strong_match`)
  const ambiguityRespected = tc.mustStayAmbiguous
    ? finalSession.assessment.status !== 'strong_match'
    : true;

  const passed = familyHitByQ3 && animalHitByQ6 && ambiguityRespected;

  return {
    tc,
    passed,
    familyHitByQ3,
    animalHitByQ6,
    ambiguityRespected,
    finalSession,
    top1: finalSession.scoredResult.ranked[0]?.animal,
  };
}

function renderTests() {
  const container = document.getElementById('tests-content');
  const results = BLIND_TESTS.map(evaluateBlindTest);
  const passCount = results.filter((r) => r.passed).length;

  const rowsHtml = results
    .map(
      (r) => `
      <tr>
        <td>
          <strong>${escapeHtml(r.tc.name)}</strong>
          <div class="mono-code" style="margin-top:2px;">Mode: ${r.tc.mode === 'all' ? '13 All Groups' : '6 Broad Shapes'} · ${r.tc.steps.length} taps</div>
        </td>
        <td><span class="${r.passed ? 'pass-badge' : 'fail-badge'}">${r.passed ? 'PASS' : 'FAIL'}</span></td>
        <td>${r.familyHitByQ3 ? '✓' : '✕'}</td>
        <td>${r.animalHitByQ6 ? '✓' : '✕'}</td>
        <td>${r.tc.mustStayAmbiguous ? (r.ambiguityRespected ? '✓ Honest comparison' : '✕ False exact ID') : '—'}</td>
        <td>
          <strong>${escapeHtml(r.finalSession.assessment.headline)}</strong>
          <div style="font-size:11.5px;color:var(--ink-muted)">${escapeHtml(r.finalSession.assessment.statusLabel)}</div>
        </td>
        <td>
          <button type="button" class="btn-utility" data-replay-test="${escapeHtml(r.tc.id)}">Replay in Quiz →</button>
        </td>
      </tr>
    `
    )
    .join('');

  container.innerHTML = `
    <div class="panel-intro">
      <h2>Blind Test Suite (${BLIND_TESTS.length} Difficult Toy Cases)</h2>
      <p>Verifies all benchmark cases from the planning conversation against three criteria: (1) right family in top 3 by Q3, (2) intended animal or honest comparison in top 3 by Q6, and (3) ambiguous toys never receive a false exact ID.</p>
    </div>
    <div class="test-summary-bar">
      <div><strong>${passCount} / ${results.length} passing</strong> · Run from CLI anytime via <code>node test/blind-tests.mjs</code></div>
      <span class="mono-code">PASS CRITERIA: Q3 FAMILY · Q6 TOP-3 · NO FALSE EXACT ID</span>
    </div>
    <div class="test-table-wrap">
      <table class="spec-table">
        <thead>
          <tr>
            <th>Test Case</th>
            <th>Result</th>
            <th>Q3 Family</th>
            <th>Q6 Top 3</th>
            <th>Ambiguity Check</th>
            <th>Engine Output</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-replay-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tc = BLIND_TESTS.find((t) => t.id === btn.dataset.replayTest);
      if (!tc) return;
      state.level1Mode = tc.mode;
      state.history = tc.steps.map((s) => ({ ...s }));
      state.forceContinue = false;
      document.getElementById('mode-broad').classList.toggle('is-active', tc.mode === 'broad');
      document.getElementById('mode-all').classList.toggle('is-active', tc.mode === 'all');
      setActiveTab('identify');
      renderIdentify();
    });
  });
}

// =========================================================================
// SPEC SHEET MODAL
// =========================================================================
function openSpecModal(animalId) {
  const a = ANIMALS_BY_ID[animalId];
  if (!a) return;

  document.getElementById('modal-code').textContent = `${a.catalogCode} · ${a.taxonBadge.toUpperCase()}`;
  document.getElementById('modal-title').textContent = a.name;

  const sourcesHtml = (a.sources || [])
    .map((s) => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`)
    .join(' · ');

  const lookalikesHtml = (a.lookalikes || [])
    .map((l) => {
      const other = ANIMALS_BY_ID[l.id];
      return other
        ? `<li><strong>${escapeHtml(other.name)}:</strong> ${escapeHtml(l.clue)}</li>`
        : '';
    })
    .join('');

  document.getElementById('modal-body').innerHTML = `
    <div class="modal-hero">
      <div class="modal-art">${getIllustration(a.svgType)}</div>
      <div>
        <span class="taxon-badge ${a.isDinosaur ? '' : 'is-non-dino'}">${escapeHtml(a.taxonBadge)}</span>
        <p style="margin:6px 0 4px;font-size:13px;color:var(--ink-subtle);font-style:italic;">Pronunciation: ${escapeHtml(a.pronunciation)}</p>
        <p style="margin:0;font-size:14px;">${escapeHtml(a.summary)}</p>
      </div>
    </div>

    ${
      a.uncertaintyNote
        ? `<div class="caution-box" style="margin-bottom:12px;"><strong>Reconstructed / Uncertain Toy Traits</strong>${escapeHtml(a.uncertaintyNote)}</div>`
        : ''
    }

    <table class="spec-table" style="margin-bottom:14px;">
      <tbody>
        <tr><th>Diagnostic Visual Clue</th><td>${escapeHtml(a.keyClue)}</td></tr>
        <tr><th>Time Period</th><td>${escapeHtml(a.era)} (${escapeHtml(a.period)})</td></tr>
        <tr><th>Geography</th><td>${escapeHtml(a.geography)}</td></tr>
        <tr><th>Fossil Discovery Site</th><td>${escapeHtml(a.fossilSite)}</td></tr>
        <tr><th>Notable Museums (Displays / Casts)</th><td>${escapeHtml(a.museums.join(' · '))}</td></tr>
        <tr><th>Approximate Size</th><td>${escapeHtml(a.lengthMeters)}</td></tr>
        <tr><th>Primary Sources</th><td>${sourcesHtml || '—'}</td></tr>
      </tbody>
    </table>

    ${
      lookalikesHtml
        ? `<h3 class="section-kicker">Common Lookalikes</h3><ul style="margin:0;padding-left:18px;font-size:13px;">${lookalikesHtml}</ul>`
        : ''
    }
  `;

  document.getElementById('spec-modal').hidden = false;
}

function closeSpecModal() {
  document.getElementById('spec-modal').hidden = true;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

try {
  init();
  window.__DINO_ID_BOOTED__ = true;
} catch (err) {
  console.error('dino-id init error:', err);
  const pane = document.getElementById('question-pane');
  if (pane) {
    pane.innerHTML = `<div class="caution-box"><strong>Initialization error</strong>${escapeHtml(err?.stack || err?.message || String(err))}</div>`;
  }
}
