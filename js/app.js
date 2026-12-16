/**
 * dino-id.com — Raw McMaster-Carr–style Illustrated Catalog Controller
 * Zero-build Vanilla ES Module app.
 */

import { ANIMALS, ANIMALS_BY_ID } from './data/animals.js';
import { QUESTIONS } from './data/questions.js';
import { MEDIA_ENTRIES } from './data/media.js';
import { CLADOGRAM_ROOT, LOOKALIKE_CONTRASTS } from './data/relatives.js?v=4';
import { BLIND_TESTS } from './data/blind-tests-data.js';
import { evaluateSession, MAX_LEVELS } from './engine.js';
import { getIllustration } from './illustrations.js';

const state = {
  activeTab: 'identify',
  level1Mode: 'broad', // 'broad' (6 cards) | 'all' (13 cards)
  history: [],
  forceContinue: false,
  catalogFilters: {
    search: '',
    dinoFilter: 'all',
    era: 'all',
    geography: 'all',
    museum: 'all',
    fossilSite: 'all',
    sizeClass: 'all',
    toothShape: 'all',
  },
  mediaSearch: '',
  activeContrastId: null,
};

function init() {
  document.getElementById('nav-catalog-count').textContent = String(ANIMALS.length);

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });

  document.getElementById('brand-home').addEventListener('click', () => setActiveTab('identify'));
  document.getElementById('mode-broad').addEventListener('click', () => switchLevel1Mode('broad'));
  document.getElementById('mode-all').addEventListener('click', () => switchLevel1Mode('all'));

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

  document.getElementById('catalog-search').addEventListener('input', (e) => {
    state.catalogFilters.search = e.target.value;
    renderCatalogTable();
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
    renderCatalogTable();
  });

  document.getElementById('modal-close').addEventListener('click', closeSpecModal);
  document.getElementById('spec-modal').addEventListener('click', (e) => {
    if (e.target.id === 'spec-modal') closeSpecModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSpecModal();
  });

  renderIdentify();
  renderCatalogRail();
  renderCatalogTable();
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
// TAB 1: IDENTIFY — ILLUSTRATED FILTER MATRIX + SPEC MATCH PANEL
// =========================================================================
function renderIdentify() {
  const session = evaluateSession(state.level1Mode, state.history);
  document.getElementById('btn-undo').disabled = state.history.length === 0;
  document.getElementById('btn-reset').disabled = state.history.length === 0;

  renderBreadcrumbs();
  renderMobileMatchBar(session.assessment);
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

  const parts = [
    `<button type="button" class="crumb-link" data-rewind="0">All Prehistoric Animals</button>`,
  ];

  state.history.forEach((step, idx) => {
    const q = QUESTIONS[step.questionId];
    const opt = q?.options.find((o) => o.id === step.optionId);
    parts.push(`<span class="crumb-sep">›</span>`);
    parts.push(
      `<button type="button" class="crumb-link" data-rewind="${idx}" title="Jump back to edit step ${idx + 1}"><span class="crumb-key">${escapeHtml(q ? q.shortLabel : step.questionId)}:</span> <strong>${escapeHtml(opt ? opt.label : step.optionId)}</strong></button>`
    );
  });

  bar.innerHTML = parts.join('');
  bar.querySelectorAll('[data-rewind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.history = state.history.slice(0, Number(btn.dataset.rewind));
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
    <div>
      <div class="mono-code">${escapeHtml(assessment.statusLabel)}</div>
      <strong>${escapeHtml(assessment.headline)}</strong>
    </div>
    <button type="button" class="btn-flat" id="mobile-jump-match">Compare ↓</button>
  `;
  bar.querySelector('#mobile-jump-match').addEventListener('click', () => {
    document.getElementById('match-pane').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderQuestionPane(session) {
  const pane = document.getElementById('question-pane');
  const { nextQuestion, assessment, level } = session;

  if (!nextQuestion || (assessment.isHonestStop && !state.forceContinue)) {
    const canKeepGoing = Boolean(nextQuestion && state.history.length < MAX_LEVELS);
    const topAnimal = assessment.topMatch?.animal;
    pane.innerHTML = `
      <div class="finish-block ${assessment.isAmbiguous ? 'is-ambiguous' : ''}">
        <span class="mono-code">RESULT AFTER ${state.history.length} STEP${state.history.length === 1 ? '' : 'S'} · ${escapeHtml(assessment.statusLabel.toUpperCase())}</span>
        <h3>${escapeHtml(assessment.headline)}</h3>
        <p style="margin:0;font-size:12.5px;">${
          assessment.isAmbiguous
            ? 'Stopping with an honest comparison rather than forcing a false exact species ID. Compare the lookalikes and fossil notes at right.'
            : topAnimal
              ? escapeHtml(topAnimal.keyClue)
              : 'Compare ranked candidates at right, or click any breadcrumb step above to change an answer.'
        }</p>
        <div class="finish-actions">
          ${topAnimal ? `<button type="button" class="btn-flat-primary" id="btn-finish-spec">Open Datasheet (${escapeHtml(topAnimal.catalogCode)})</button>` : ''}
          ${canKeepGoing ? `<button type="button" class="btn-flat" id="btn-keep-refining">Ask Next Question (Q${level})</button>` : ''}
          <button type="button" class="btn-flat" id="btn-finish-restart">Identify Another Toy</button>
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
    cardsHtml += `<div class="group-divider">Often Not a Dinosaur (Croc relatives, Pterosaurs, Marine Reptiles)</div>`;
    cardsHtml += nonDinoOpts.map((opt) => renderOptionCard(opt)).join('');
    cardsHtml += footerOpts.map((opt) => renderOptionCard(opt, { fullRow: true })).join('');
  } else {
    cardsHtml = nextQuestion.options.map((opt) => renderOptionCard(opt)).join('');
  }

  pane.innerHTML = `
    <div class="q-header">
      <div class="q-meta-row">
        <span class="mono-code">STEP ${level} / ${MAX_LEVELS} MAX · ${escapeHtml(nextQuestion.shortLabel.toUpperCase())}</span>
        ${nextQuestion.isWeakClue ? '<span class="tag-warn">· LIGHT CLUE (TOY POSE VARIES)</span>' : ''}
      </div>
      <h1 class="q-title">${escapeHtml(nextQuestion.prompt)}</h1>
      <p class="q-helper">${escapeHtml(nextQuestion.helper)}</p>
    </div>
    <div class="option-grid">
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
  const { assessment } = session;

  if (!assessment.shouldSurfaceMatch || !assessment.topMatch) {
    pane.innerHTML = `
      <div class="match-empty">
        <div class="mono-code">LIVE IDENTIFICATION</div>
        <h3>Current best match appears after Step 2</h3>
        <p style="margin:0 0 6px;">Tap the closest illustrated feature to narrow down from 60 dinosaurs and prehistoric reptiles.</p>
        <ul>
          <li><strong>Teal highlight</strong> marks the single clue to check per drawing.</li>
          <li><strong>Not sure</strong> never eliminates an animal.</li>
          <li><strong>Overlapping paths:</strong> later close-ups outweigh early silhouette guesses.</li>
          <li><strong>Honest limits:</strong> non-dinosaurs &amp; uncertain toy pairs are flagged explicitly.</li>
        </ul>
      </div>
    `;
    return;
  }

  const lead = assessment.topMatch;
  const animal = lead.animal;

  const sourcesHtml = (animal.sources || [])
    .map((s) => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`)
    .join(' · ');

  const matchedHtml = lead.matchedClues
    .slice(-5)
    .map((c) => `<span class="clue-ok">✓ ${escapeHtml(c)}</span>`)
    .join('');
  const conflictHtml = lead.conflictedClues
    .map((c) => `<span class="clue-conflict">! ${escapeHtml(c)}</span>`)
    .join('');

  const lookalikeRows = assessment.lookalikes
    .map(
      (item) => `
      <tr class="clickable-row" data-inspect-animal="${escapeHtml(item.animal.id)}">
        <td class="thumb-cell"><span class="thumb-box">${getIllustration(item.animal.svgType)}</span></td>
        <td>
          <button type="button" class="row-link" data-inspect-animal="${escapeHtml(item.animal.id)}">${escapeHtml(item.animal.name)}</button>
          <div class="${item.animal.isDinosaur ? 'tag-dino' : 'tag-warn'}">${item.animal.isDinosaur ? 'Dinosaur' : 'Not a dinosaur'}</div>
        </td>
        <td>${escapeHtml(item.clue)}</td>
      </tr>
    `
    )
    .join('');

  pane.innerHTML = `
    <div class="match-head-row">
      <span class="${assessment.isAmbiguous ? 'tag-warn' : 'tag-dino'}">${escapeHtml(assessment.statusLabel)}</span>
      <span class="mono-code">${escapeHtml(animal.catalogCode)}</span>
    </div>

    <div class="lead-hero">
      <div class="lead-art">${getIllustration(animal.svgType)}</div>
      <div>
        <div class="${animal.isDinosaur ? 'tag-dino' : 'tag-warn'}">${escapeHtml(animal.taxonBadge)}</div>
        <h2 class="lead-name">${escapeHtml(assessment.isAmbiguous ? assessment.headline : animal.name)}</h2>
        <div class="lead-sub">${escapeHtml(animal.pronunciation)} · ${escapeHtml(animal.era)} · ${escapeHtml(animal.lengthMeters)}</div>
        <div style="margin-top:6px;">
          <button type="button" class="btn-flat" data-inspect-animal="${escapeHtml(animal.id)}">Open Full Datasheet →</button>
        </div>
      </div>
    </div>

    <div style="font-size:12.5px;margin-bottom:6px;"><strong>Diagnostic clue:</strong> ${escapeHtml(animal.keyClue)}</div>

    ${
      animal.uncertaintyNote
        ? `<div class="notice-line is-warn"><strong>Toy &amp; fossil note:</strong> ${escapeHtml(animal.uncertaintyNote)}</div>`
        : ''
    }

    <div class="clue-list">${matchedHtml}${conflictHtml}</div>
    ${sourcesHtml ? `<div style="font-size:11.5px;margin-top:4px;">Sources: ${sourcesHtml}</div>` : ''}

    <h3 class="section-heading">Visual Lookalikes &amp; What Separates Them</h3>
    <table class="spec-table">
      <thead>
        <tr>
          <th>View</th>
          <th>Animal</th>
          <th>Distinguishing Clue</th>
        </tr>
      </thead>
      <tbody>${lookalikeRows}</tbody>
    </table>
  `;

  pane.querySelectorAll('[data-inspect-animal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openSpecModal(el.dataset.inspectAnimal);
    });
  });
}

// =========================================================================
// TAB 2: CATALOG & FILTERS — MCMASTER LEFT RAIL + DENSE SPEC TABLE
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

  const dinoCount = ANIMALS.filter((a) => a.isDinosaur).length;
  const nonDinoCount = ANIMALS.length - dinoCount;

  rail.innerHTML = `
    <div class="filter-group">
      <span class="filter-title">Classification</span>
      <div class="filter-links">
        <button type="button" class="filter-link ${f.dinoFilter === 'all' ? 'is-active' : ''}" data-f-dino="all">All Prehistoric (${ANIMALS.length})</button>
        <button type="button" class="filter-link ${f.dinoFilter === 'dino' ? 'is-active' : ''}" data-f-dino="dino">Dinosaurs &amp; Birds (${dinoCount})</button>
        <button type="button" class="filter-link ${f.dinoFilter === 'non_dino' ? 'is-active' : ''}" data-f-dino="non_dino">Not Dinosaurs (${nonDinoCount})</button>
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
        <option value="tiny" ${f.sizeClass === 'tiny' ? 'selected' : ''}>Tiny (&lt;2.5 m)</option>
        <option value="human" ${f.sizeClass === 'human' ? 'selected' : ''}>Medium (3–7 m)</option>
        <option value="bus" ${f.sizeClass === 'bus' ? 'selected' : ''}>Large (7–13 m)</option>
        <option value="giant" ${f.sizeClass === 'giant' ? 'selected' : ''}>Giant (14 m+)</option>
      </select>
    </div>

    <div class="filter-group">
      <label class="filter-title" for="f-teeth">Tooth / Mouth Shape</label>
      <select id="f-teeth" class="filter-select">
        <option value="all">Any Mouth</option>
        <option value="blade" ${f.toothShape === 'blade' ? 'selected' : ''}>Serrated blades</option>
        <option value="conical" ${f.toothShape === 'conical' ? 'selected' : ''}>Conical fish/croc teeth</option>
        <option value="needle" ${f.toothShape === 'needle' ? 'selected' : ''}>Needle teeth</option>
        <option value="peg_spoon" ${f.toothShape === 'peg_spoon' ? 'selected' : ''}>Peg / spoon plant teeth</option>
        <option value="beak" ${f.toothShape === 'beak' ? 'selected' : ''}>Beak</option>
        <option value="none" ${f.toothShape === 'none' ? 'selected' : ''}>Toothless beak</option>
      </select>
    </div>
  `;

  rail.querySelectorAll('[data-f-dino]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.catalogFilters.dinoFilter = btn.dataset.fDino;
      renderCatalogRail();
      renderCatalogTable();
    });
  });

  const bindSelect = (id, key) => {
    rail.querySelector(`#${id}`).addEventListener('change', (e) => {
      state.catalogFilters[key] = e.target.value;
      renderCatalogTable();
    });
  };
  bindSelect('f-era', 'era');
  bindSelect('f-geo', 'geography');
  bindSelect('f-museum', 'museum');
  bindSelect('f-site', 'fossilSite');
  bindSelect('f-size', 'sizeClass');
  bindSelect('f-teeth', 'toothShape');
}

function renderCatalogTable() {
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
      const hay = [a.name, a.commonName, a.catalogCode, a.taxonBadge, a.keyClue, a.era, a.geography, a.fossilSite, ...a.museums]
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

  document.getElementById('catalog-showing').textContent = `${filtered.length} of ${ANIMALS.length}`;
  document.getElementById('btn-clear-filters').hidden = !hasActiveFilter;

  const container = document.getElementById('catalog-grid');
  if (filtered.length === 0) {
    container.innerHTML = `<p style="color:var(--ink-muted);">No matching specimens. Clear a filter to expand results.</p>`;
    return;
  }

  const rows = filtered
    .map(
      (a) => `
      <tr class="clickable-row" data-inspect-animal="${escapeHtml(a.id)}">
        <td class="thumb-cell"><span class="thumb-box">${getIllustration(a.svgType)}</span></td>
        <td class="mono-code">${escapeHtml(a.catalogCode)}</td>
        <td>
          <button type="button" class="row-link" data-inspect-animal="${escapeHtml(a.id)}">${escapeHtml(a.name)}</button>
          <div class="${a.isDinosaur ? 'tag-dino' : 'tag-warn'}">${escapeHtml(a.taxonBadge)}</div>
        </td>
        <td>${escapeHtml(a.era)}</td>
        <td>${escapeHtml(a.geography)}</td>
        <td class="mono-code">${escapeHtml(a.lengthMeters)}</td>
        <td>${escapeHtml(a.keyClue)}</td>
      </tr>
    `
    )
    .join('');

  container.innerHTML = `
    <div style="overflow-x:auto;">
      <table class="spec-table">
        <thead>
          <tr>
            <th>View</th>
            <th>Cat. No.</th>
            <th>Specimen</th>
            <th>Era</th>
            <th>Region</th>
            <th>Size</th>
            <th>Key Visual Clue</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-inspect-animal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openSpecModal(el.dataset.inspectAnimal);
    });
  });
}

// =========================================================================
// TAB 3: EVOLUTIONARY RELATIVES TREE — TRUE BRANCHING CLADOGRAM
// =========================================================================
function countCladeAnimals(node) {
  let total = (node.animalIds || []).length;
  for (const child of node.children || []) {
    total += countCladeAnimals(child);
  }
  return total;
}

function renderCladogramSchematic(activeContrast) {
  // Clean horizontal orthogonal McMaster-style engineering schematic of the major forks
  const bridge = activeContrast?.id || null;
  const amber = '#8c4600';
  const green = '#006633';
  const ink = '#333333';
  const trunk = '#8a8a8a';

  // Coordinates of major tips on the right (x=720)
  // y=26  Synapsida (Dimetrodon)
  // y=56  Marine Reptiles (Ichthyosaur, Plesiosaur, Mosasaur)
  // y=88  Pseudosuchia (DogCroc, Postosuchus, Deinosuchus)
  // y=120 Pterosauria (Pteranodon, Quetzalcoatlus, Dimorphodon…)
  // y=156 Ornithischia -> Thyreophora (Stegosaurus, Ankylosaurus…)
  // y=182 Ornithischia -> Cerapoda (Triceratops, Parasaurolophus…)
  // y=212 Saurischia   -> Sauropodomorpha (Brachiosaurus, Saltasaurus…)
  // y=242 Saurischia   -> Theropoda -> Paraves -> Birds (T. rex, Spinosaurus, Velociraptor, Confuciusornis…)

  let bridgeSvg = '';
  if (bridge === 'sail') {
    bridgeSvg = `
      <path d="M936 26 C970 26, 970 242, 936 242" fill="none" stroke="${amber}" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="955" y="138" text-anchor="end" fill="${amber}" font-size="10.5" font-weight="700">Sail lookalikes</text>
    `;
  } else if (bridge === 'armor') {
    bridgeSvg = `
      <path d="M936 156 C968 156, 968 212, 936 212" fill="none" stroke="${amber}" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="955" y="188" text-anchor="end" fill="${amber}" font-size="10.5" font-weight="700">Skin armor lookalikes</text>
    `;
  } else if (bridge === 'flight') {
    bridgeSvg = `
      <path d="M936 120 C970 120, 970 242, 936 242" fill="none" stroke="${amber}" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="955" y="185" text-anchor="end" fill="${amber}" font-size="10.5" font-weight="700">Flying lookalikes</text>
    `;
  } else if (bridge === 'upright') {
    bridgeSvg = `
      <path d="M936 88 C970 88, 970 242, 936 242" fill="none" stroke="${amber}" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="955" y="168" text-anchor="end" fill="${amber}" font-size="10.5" font-weight="700">Upright-stance lookalikes</text>
    `;
  }

  return `
    <div class="cladogram-schematic-wrap">
      <div class="cladogram-schematic-caption">
        <span><strong>OVERVIEW CLADOGRAM</strong> · Click any branch label to jump directly to that lineage in the tree below</span>
        <span><span style="color:${green};font-weight:700;">━ True Dinosaurs (incl. Birds)</span> &nbsp;|&nbsp; <span style="color:${amber};font-weight:700;">━ Not Dinosaurs</span></span>
      </div>
      <svg viewBox="0 0 980 264" class="cladogram-svg" role="img" aria-label="Evolutionary branching cladogram from Amniota to Dinosaurs and non-dinosaur reptiles">
        <!-- Root Amniota -->
        <line x1="12" y1="120" x2="72" y2="120" stroke="${trunk}" stroke-width="2"/>
        <text x="12" y="112" fill="${ink}" font-size="11" font-weight="700">Amniota</text>

        <!-- Amniota fork: Synapsida (top) vs Sauropsida (bottom) -->
        <path d="M72 120 L72 26 L650 26" fill="none" stroke="${amber}" stroke-width="1.8"/>
        <path d="M72 120 L72 142 L156 142" fill="none" stroke="${trunk}" stroke-width="2"/>
        <text x="80" y="136" fill="${ink}" font-size="10.5" font-weight="700">Sauropsida (Reptiles)</text>

        <!-- Sauropsida fork: Marine Reptiles vs Archosauria -->
        <path d="M156 142 L156 56 L650 56" fill="none" stroke="${amber}" stroke-width="1.8"/>
        <path d="M156 142 L156 156 L268 156" fill="none" stroke="${trunk}" stroke-width="2"/>
        <text x="164" y="150" fill="${ink}" font-size="10.5" font-weight="700">Archosauria</text>

        <!-- Archosauria fork: Pseudosuchia (Croc line) vs Avemetatarsalia -->
        <path d="M268 156 L268 88 L650 88" fill="none" stroke="${amber}" stroke-width="1.8"/>
        <path d="M268 156 L268 170 L394 170" fill="none" stroke="${trunk}" stroke-width="2"/>
        <text x="276" y="164" fill="${ink}" font-size="10.5" font-weight="700">Avemetatarsalia</text>

        <!-- Avemetatarsalia fork: Pterosauria vs Dinosauria -->
        <path d="M394 170 L394 120 L650 120" fill="none" stroke="${amber}" stroke-width="1.8"/>
        <path d="M394 170 L394 198 L490 198" fill="none" stroke="${green}" stroke-width="2.5"/>
        <rect x="401" y="182" width="82" height="14" fill="#eef6f1"/>
        <text x="404" y="193" fill="${green}" font-size="11" font-weight="700">DINOSAURIA</text>

        <!-- Dinosauria fork: Ornithischia vs Saurischia -->
        <path d="M490 198 L490 169 L576 169" fill="none" stroke="${green}" stroke-width="2.2"/>
        <text x="496" y="164" fill="${green}" font-size="10.5" font-weight="700">Ornithischia</text>
        <path d="M576 169 L576 156 L650 156" fill="none" stroke="${green}" stroke-width="1.8"/>
        <path d="M576 169 L576 182 L650 182" fill="none" stroke="${green}" stroke-width="1.8"/>

        <path d="M490 198 L490 227 L576 227" fill="none" stroke="${green}" stroke-width="2.2"/>
        <text x="496" y="222" fill="${green}" font-size="10.5" font-weight="700">Saurischia</text>
        <path d="M576 227 L576 212 L650 212" fill="none" stroke="${green}" stroke-width="1.8"/>
        <path d="M576 227 L576 242 L650 242" fill="none" stroke="${green}" stroke-width="1.8"/>

        <!-- Fork junction dots -->
        <circle cx="72" cy="120" r="3" fill="${trunk}"/>
        <circle cx="156" cy="142" r="3" fill="${trunk}"/>
        <circle cx="268" cy="156" r="3" fill="${trunk}"/>
        <circle cx="394" cy="170" r="3" fill="${trunk}"/>
        <circle cx="490" cy="198" r="3.5" fill="${green}"/>

        <!-- Clickable Branch Tip Labels -->
        <g class="clado-node-link" data-jump-clade="synapsida">
          <text x="658" y="30" fill="${amber}" font-size="12" font-weight="700">Synapsida · Mammal relatives (Dimetrodon)</text>
          <text x="930" y="30" text-anchor="end" fill="${amber}" font-size="10" font-family="monospace">NOT DINO</text>
        </g>
        <g class="clado-node-link" data-jump-clade="marine_reptiles">
          <text x="658" y="60" fill="${amber}" font-size="12" font-weight="700">Marine Reptiles (Ichthyosaur, Plesiosaur, Mosasaur)</text>
          <text x="930" y="60" text-anchor="end" fill="${amber}" font-size="10" font-family="monospace">NOT DINO</text>
        </g>
        <g class="clado-node-link" data-jump-clade="pseudosuchia">
          <text x="658" y="92" fill="${amber}" font-size="12" font-weight="700">Pseudosuchia · Croc line (DogCroc, Deinosuchus)</text>
          <text x="930" y="92" text-anchor="end" fill="${amber}" font-size="10" font-family="monospace">NOT DINO</text>
        </g>
        <g class="clado-node-link" data-jump-clade="pterosauria">
          <text x="658" y="124" fill="${amber}" font-size="12" font-weight="700">Pterosauria · Skin-winged flyers (Pteranodon, Quetzalcoatlus)</text>
          <text x="930" y="124" text-anchor="end" fill="${amber}" font-size="10" font-family="monospace">NOT DINO</text>
        </g>
        <g class="clado-node-link" data-jump-clade="thyreophora">
          <text x="658" y="160" fill="${green}" font-size="12" font-weight="700">Plated &amp; Armored (Stegosaurus, Ankylosaurus, Chuanqilong)</text>
        </g>
        <g class="clado-node-link" data-jump-clade="cerapoda">
          <text x="658" y="186" fill="${green}" font-size="12" font-weight="700">Horned &amp; Duckbills (Triceratops, Kosmoceratops, Parasaurolophus)</text>
        </g>
        <g class="clado-node-link" data-jump-clade="sauropodomorpha">
          <text x="658" y="216" fill="${green}" font-size="12" font-weight="700">Long Necks / Sauropods (Brachiosaurus, Camarasaurus, Saltasaurus)</text>
        </g>
        <g class="clado-node-link" data-jump-clade="theropoda">
          <text x="658" y="246" fill="${green}" font-size="12" font-weight="700">Theropods → Raptors → Birds (T. rex, Spinosaurus, Confuciusornis)</text>
        </g>

        ${bridgeSvg}
      </svg>
    </div>
  `;
}

function renderTreeNode(node, highlightedIds, depth = 0) {
  const count = countCladeAnimals(node);
  const branchClass = node.kind === 'dino' ? 'branch-dino' : node.kind === 'non_dino' ? 'branch-non_dino' : '';
  const summaryKindClass = node.kind === 'dino' ? 'kind-dino' : node.kind === 'non_dino' ? 'kind-non_dino' : '';

  const childrenHtml = (node.children || [])
    .map((child) => `<li class="tree-li">${renderTreeNode(child, highlightedIds, depth + 1)}</li>`)
    .join('');

  const leavesHtml = (node.animalIds || [])
    .map((id) => {
      const a = ANIMALS_BY_ID[id];
      if (!a) return '';
      const isHi = highlightedIds.has(a.id);
      return `
        <li class="tree-leaf">
          <button type="button" class="tree-leaf-btn ${isHi ? 'is-highlighted' : ''}" data-inspect-animal="${escapeHtml(a.id)}" id="tree-animal-${escapeHtml(a.id)}">
            <span class="tree-leaf-thumb">${getIllustration(a.svgType)}</span>
            <span class="tree-leaf-name">${escapeHtml(a.name)}</span>
            <span class="mono-code">${escapeHtml(a.catalogCode)}</span>
            <span class="tree-leaf-era">· ${escapeHtml(a.era)}</span>
            ${!a.isDinosaur ? '<span class="tree-leaf-badge">Not a dinosaur</span>' : ''}
          </button>
        </li>
      `;
    })
    .join('');

  return `
    <details class="tree-details" id="clade-${escapeHtml(node.id)}" data-depth="${depth}" open>
      <summary class="tree-summary ${summaryKindClass}">
        <span class="tree-caret" aria-hidden="true"></span>
        <span class="tree-clade-name">${escapeHtml(node.name)}</span>
        <span class="tree-clade-common">— ${escapeHtml(node.common)}</span>
        <span class="tree-clade-trait">(${escapeHtml(node.trait)})</span>
        <span class="tree-count">${count}</span>
      </summary>
      ${childrenHtml ? `<ul class="tree-ul ${branchClass}">${childrenHtml}</ul>` : ''}
      ${leavesHtml ? `<ul class="tree-leaves ${branchClass}">${leavesHtml}</ul>` : ''}
    </details>
  `;
}

function renderRelatives() {
  const container = document.getElementById('relatives-content');
  const activeContrast = LOOKALIKE_CONTRASTS.find((c) => c.id === state.activeContrastId) || null;
  const highlightedIds = new Set(activeContrast ? activeContrast.pair : []);

  const contrastButtons = LOOKALIKE_CONTRASTS.map(
    (c) =>
      `<button type="button" class="contrast-btn ${c.id === state.activeContrastId ? 'is-active' : ''}" data-contrast-id="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
  ).join('');

  const calloutHtml = activeContrast
    ? `
      <div class="contrast-callout">
        <div><strong>${escapeHtml(activeContrast.headline)}</strong> ${escapeHtml(activeContrast.explanation)}</div>
        <button type="button" class="btn-link" id="btn-clear-contrast">Clear highlight</button>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="page-intro">
      <h2>Evolutionary Relatives Tree (Cladogram)</h2>
      <p>Follow the branching lines from shared ancestors to each species. Toggle a lookalike pair below to see how far apart visual lookalikes actually sit on the family tree.</p>
    </div>

    <div class="cladogram-controls">
      <div class="cladogram-control-group">
        <span class="toolbar-label">Highlight lookalike pair:</span>
        ${contrastButtons}
      </div>
      <div class="cladogram-control-group">
        <button type="button" class="btn-link" id="btn-tree-expand">Expand all</button>
        <span class="sep">|</span>
        <button type="button" class="btn-link" id="btn-tree-collapse">Collapse to major groups</button>
      </div>
    </div>

    ${calloutHtml}
    ${renderCladogramSchematic(activeContrast)}

    <div class="tree-root">
      <ul class="tree-ul is-top">
        <li class="tree-li">${renderTreeNode(CLADOGRAM_ROOT, highlightedIds, 0)}</li>
      </ul>
    </div>
  `;

  container.querySelectorAll('[data-contrast-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.contrastId;
      state.activeContrastId = state.activeContrastId === id ? null : id;
      renderRelatives();
    });
  });

  container.querySelector('#btn-clear-contrast')?.addEventListener('click', () => {
    state.activeContrastId = null;
    renderRelatives();
  });

  container.querySelector('#btn-tree-expand').addEventListener('click', () => {
    container.querySelectorAll('.tree-details').forEach((d) => {
      d.open = true;
    });
  });

  container.querySelector('#btn-tree-collapse').addEventListener('click', () => {
    container.querySelectorAll('.tree-details').forEach((d) => {
      const depth = Number(d.dataset.depth);
      d.open = depth <= 2;
    });
  });

  container.querySelectorAll('[data-jump-clade]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = document.getElementById(`clade-${el.dataset.jumpClade}`);
      if (!target) return;
      // Ensure target and its ancestors are expanded
      let cur = target;
      while (cur) {
        if (cur.tagName === 'DETAILS') cur.open = true;
        cur = cur.parentElement;
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  container.querySelectorAll('[data-inspect-animal]').forEach((el) => {
    el.addEventListener('click', () => openSpecModal(el.dataset.inspectAnimal));
  });
}

// =========================================================================
// TAB 4: WHERE DID YOU SEE IT? — FLAT MEDIA EDITION TABLE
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

  const rows = filtered
    .map((m) => {
      const a = ANIMALS_BY_ID[m.animalId];
      return `
      <tr>
        <td class="thumb-cell">${a ? `<span class="thumb-box">${getIllustration(a.svgType)}</span>` : ''}</td>
        <td>
          <strong>${escapeHtml(m.source)}</strong>
          <div class="mono-code">${escapeHtml(m.year)}</div>
        </td>
        <td><strong>${escapeHtml(m.mediaName)}</strong></td>
        <td>
          ${a ? `<button type="button" class="row-link" data-inspect-animal="${escapeHtml(a.id)}">${escapeHtml(a.name)}</button>` : '—'}
          <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${escapeHtml(m.editionNote)}</div>
        </td>
        <td>
          ${escapeHtml(m.anatomyDiff)}
          ${m.referenceUrl ? ` <a href="${escapeHtml(m.referenceUrl)}" target="_blank" rel="noopener noreferrer">[source ↗]</a>` : ''}
        </td>
      </tr>
    `;
    })
    .join('');

  container.innerHTML = `
    <div class="page-intro">
      <h2>Where Did You See It? (Movies, Books &amp; Toy Editions)</h2>
      <p>Kept separate from the anatomy quiz because film and toy editions frequently alter scale, crests, or species names.</p>
    </div>
    <div class="catalog-topbar">
      <input type="search" id="media-search-input" class="catalog-search" placeholder="Search Dinotopia, Skybax, Jurassic Park, Land Before Time, Schleich…" value="${escapeHtml(state.mediaSearch)}" />
      <span class="mono-code">${filtered.length} entries</span>
    </div>
    <div style="overflow-x:auto;">
      <table class="spec-table">
        <thead>
          <tr>
            <th>View</th>
            <th>Source / Year</th>
            <th>Media Name</th>
            <th>Real Animal &amp; Edition Note</th>
            <th>How Media / Toy Differs from Fossils</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;

  const input = container.querySelector('#media-search-input');
  input.addEventListener('input', (e) => {
    state.mediaSearch = e.target.value;
    renderMedia();
    const refocus = document.getElementById('media-search-input');
    refocus.focus();
    refocus.setSelectionRange(refocus.value.length, refocus.value.length);
  });

  container.querySelectorAll('[data-inspect-animal]').forEach((el) => {
    el.addEventListener('click', () => openSpecModal(el.dataset.inspectAnimal));
  });
}

// =========================================================================
// TAB 5: BLIND TEST SUITE — FLAT QA TABLE
// =========================================================================
function evaluateBlindTest(tc) {
  const q3Idx = Math.min(3, tc.steps.length);
  const q3Session = evaluateSession(tc.mode, tc.steps.slice(0, q3Idx));
  const top3AtQ3 = q3Session.scoredResult.ranked.slice(0, 3).map((r) => r.animal);
  const familyHitByQ3 = top3AtQ3.some(
    (a) => a.familyGroup === tc.expectedFamily || (a.secondaryGroups && a.secondaryGroups.includes(tc.expectedFamily))
  );

  const q6Idx = Math.min(6, tc.steps.length);
  const finalSession = evaluateSession(tc.mode, tc.steps.slice(0, q6Idx));
  const top3Final = finalSession.scoredResult.ranked.slice(0, 3).map((r) => r.animal.id);
  const animalHitByQ6 = tc.expectedAnimals.some((id) => top3Final.includes(id));

  const ambiguityRespected = tc.mustStayAmbiguous
    ? finalSession.assessment.status !== 'strong_match'
    : true;

  return {
    tc,
    passed: familyHitByQ3 && animalHitByQ6 && ambiguityRespected,
    familyHitByQ3,
    animalHitByQ6,
    ambiguityRespected,
    finalSession,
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
          <div class="mono-code">${r.tc.mode === 'all' ? '13 All Groups' : '6 Broad Shapes'} · ${r.tc.steps.length} taps</div>
        </td>
        <td><span class="${r.passed ? 'status-pass' : 'status-fail'}">${r.passed ? 'PASS' : 'FAIL'}</span></td>
        <td>${r.familyHitByQ3 ? '✓' : '✕'}</td>
        <td>${r.animalHitByQ6 ? '✓' : '✕'}</td>
        <td>${r.tc.mustStayAmbiguous ? (r.ambiguityRespected ? '✓ Honest comparison' : '✕ False exact ID') : '—'}</td>
        <td>
          <strong>${escapeHtml(r.finalSession.assessment.headline)}</strong>
          <div style="font-size:11px;color:var(--ink-muted)">${escapeHtml(r.finalSession.assessment.statusLabel)}</div>
        </td>
        <td><button type="button" class="btn-flat" data-replay-test="${escapeHtml(r.tc.id)}">Replay →</button></td>
      </tr>
    `
    )
    .join('');

  container.innerHTML = `
    <div class="page-intro">
      <h2>Blind Test Suite — ${passCount} / ${results.length} Passing</h2>
      <p>Pass criteria: (1) right family in top 3 by Q3, (2) intended animal or honest comparison in top 3 by Q6, (3) ambiguous toys never receive a false exact ID. CLI: <code>node test/blind-tests.mjs</code>.</p>
    </div>
    <div style="overflow-x:auto;">
      <table class="spec-table">
        <thead>
          <tr>
            <th>Benchmark Case</th>
            <th>Status</th>
            <th>Q3 Family</th>
            <th>Q6 Top 3</th>
            <th>Ambiguity</th>
            <th>Engine Output</th>
            <th>Replay</th>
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
// FLAT TECHNICAL DATASHEET MODAL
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
      return other ? `<li><strong>${escapeHtml(other.name)}:</strong> ${escapeHtml(l.clue)}</li>` : '';
    })
    .join('');

  document.getElementById('modal-body').innerHTML = `
    <div class="modal-hero">
      <div class="modal-art">${getIllustration(a.svgType)}</div>
      <div>
        <div class="${a.isDinosaur ? 'tag-dino' : 'tag-warn'}">${escapeHtml(a.taxonBadge)}</div>
        <div style="font-size:11.5px;color:var(--ink-subtle);margin:2px 0 6px;">${escapeHtml(a.pronunciation)}</div>
        <p style="margin:0;font-size:12.5px;">${escapeHtml(a.summary)}</p>
      </div>
    </div>

    ${
      a.uncertaintyNote
        ? `<div class="notice-line is-warn"><strong>Reconstructed / uncertain toy traits:</strong> ${escapeHtml(a.uncertaintyNote)}</div>`
        : ''
    }

    <table class="spec-table" style="margin-bottom:10px;">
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
        ? `<h3 class="section-heading">Common Lookalikes</h3><ul style="margin:4px 0 0;padding-left:18px;font-size:12.5px;">${lookalikesHtml}</ul>`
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
    pane.innerHTML = `<div class="notice-line is-warn"><strong>Initialization error:</strong> ${escapeHtml(err?.stack || err?.message || String(err))}</div>`;
  }
}
