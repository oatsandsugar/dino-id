/**
 * McMaster-Carr–inspired Technical Line Drawings (SVG)
 * Conventions:
 * - Consistent side-view orientation (facing right) on a 180x112 canvas
 * - Crisp neutral ink (#1F2421) + pale blueprint fill (#EEF1EC) for body context
 * - ONE highlighted feature per question card in technical teal (#0D9488)
 * - Subtle ground/dimension reference lines (#A7B0A9) where stance or slope matters
 */

const INK = '#1E2420';
const BODY = '#EDF0EB';
const BODY_ALT = '#E1E6DF';
const TEAL = '#0D9488';
const TEAL_FILL = 'rgba(13, 148, 136, 0.26)';
const MUTED = '#8A948D';
const GROUND = '#CBD2CC';

function wrap(inner, { ground = false, dim = '' } = {}) {
  const groundLine = ground
    ? `<line x1="16" y1="98" x2="164" y2="98" stroke="${GROUND}" stroke-width="1.2" stroke-dasharray="3 3"/>`
    : '';
  return `<svg viewBox="0 0 180 112" fill="none" xmlns="http://www.w3.org/2000/svg" class="tech-svg" aria-hidden="true">${groundLine}${dim}${inner}</svg>`;
}

const B = `fill="${BODY}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
const B2 = `fill="${BODY_ALT}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
const HL = `fill="${TEAL_FILL}" stroke="${TEAL}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
const HL_STROKE = `fill="none" stroke="${TEAL}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
const LINE = `fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
const DIM = `fill="none" stroke="${MUTED}" stroke-width="1.1" stroke-dasharray="2.5 2.5" stroke-linecap="round"`;

// Reusable clean silhouette primitives (facing right)
const THEROPOD_BODY = `
  <path d="M22 52 C42 48, 60 44, 78 46 C92 48, 106 42, 118 35 C124 31, 132 30, 144 31 C152 32, 156 36, 155 41 L139 43 L148 47 C142 50, 132 50, 123 47 C115 54, 108 61, 96 66 L101 94 L108 97 L92 97 L89 72 L78 70 L72 94 L79 97 L64 97 L65 68 C50 64, 34 60, 22 52 Z" ${B}/>
  <circle cx="136" cy="36" r="1.7" fill="${INK}"/>
`;

const QUADRUPED_BODY = `
  <path d="M24 62 C38 56, 52 46, 76 44 C100 42, 118 46, 128 52 C136 56, 146 54, 152 58 C154 62, 148 68, 136 68 L126 68 L122 97 L111 97 L112 72 L74 73 L70 97 L59 97 L60 72 C46 71, 34 68, 24 62 Z" ${B}/>
  <circle cx="141" cy="59" r="1.6" fill="${INK}"/>
`;

const SAUROPOD_BASE = `
  <path d="M18 68 C36 64, 54 54, 74 52 C92 50, 106 54, 116 44 C124 36, 131 24, 139 20 C145 18, 152 20, 153 24 C153 28, 146 29, 141 28 C134 33, 127 48, 120 62 L117 97 L107 97 L106 72 L74 72 L70 97 L60 97 L61 71 C44 71, 30 72, 18 68 Z" ${B}/>
  <circle cx="145" cy="22" r="1.4" fill="${INK}"/>
`;

export const ILLUSTRATIONS = {
  // =========================================================================
  // LEVEL 1 — BROAD SHAPES (6 CARDS)
  // =========================================================================
  broad_two_legs: wrap(`
    ${THEROPOD_BODY}
    <path d="M78 70 L72 94 L79 97 L64 97 L65 68 M96 66 L101 94 L108 97 L92 97 L89 72" ${HL}/>
  `, { ground: true }),

  broad_four_legs: wrap(`
    ${QUADRUPED_BODY}
    <path d="M59 72 L59 97 L70 97 L73 73 M112 72 L111 97 L122 97 L125 69" ${HL}/>
    <path d="M52 72 L50 96 L58 96 M124 70 L126 96 L133 96" ${HL_STROKE}/>
  `, { ground: true }),

  broad_long_neck: wrap(`
    ${SAUROPOD_BASE}
    <path d="M113 46 C122 36, 130 24, 139 20 C145 18, 151 20, 152 24 C151 28, 145 29, 141 28 C134 34, 127 48, 120 60 Z" ${HL}/>
  `, { ground: true }),

  broad_back_feature: wrap(`
    ${QUADRUPED_BODY}
    <path d="M58 49 L68 26 L78 44 L89 22 L100 44 L112 28 L120 48 Z" ${HL}/>
  `, { ground: true }),

  broad_wings_flippers: wrap(`
    <path d="M36 66 C56 58, 78 54, 100 56 C114 58, 130 50, 148 52 L134 62 C116 68, 92 70, 72 70 Z" ${B}/>
    <path d="M76 56 L50 20 C76 26, 102 36, 114 54 Z" ${HL}/>
    <path d="M84 68 C74 82, 66 90, 56 94 C72 92, 86 84, 96 69 Z" ${HL}/>
  `),

  not_sure: wrap(`
    <circle cx="90" cy="56" r="28" fill="${BODY}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path d="M81 46 C81 40, 86 37, 91 37 C96 37, 100 41, 100 46 C100 51, 94 53, 91 56 L91 61" stroke="${TEAL}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="91" cy="70" r="2.2" fill="${TEAL}"/>
  `),

  // =========================================================================
  // LEVEL 1 — ALL GROUPS (13 CARDS) & L2 ROUTERS
  // =========================================================================
  group_big_jaws: wrap(`
    ${THEROPOD_BODY}
    <path d="M118 35 C125 29, 138 28, 152 31 C157 33, 158 39, 155 42 L138 43 L149 48 C142 52, 130 51, 121 47 Z" ${HL}/>
    <path d="M140 42 L142 45 L145 42 L148 45 L151 42" stroke="${TEAL}" stroke-width="1.3"/>
  `, { ground: true }),

  group_big_claws: wrap(`
    <path d="M22 50 C48 48, 66 47, 84 49 C98 50, 110 42, 124 38 C134 36, 144 38, 146 43 L128 48 C118 52, 110 58, 102 64 L106 90 L94 90 L88 68 L74 68 L68 95 L58 95 L63 65 C46 61, 32 56, 22 50 Z" ${B}/>
    <path d="M114 55 L125 66 M125 66 C132 68, 134 74, 129 77 M122 65 C128 70, 128 76, 123 78" ${HL_STROKE}/>
    <path d="M98 90 L108 90 C115 84, 118 78, 112 76 C108 75, 105 81, 104 86" ${HL}/>
    <circle cx="136" cy="41" r="1.5" fill="${INK}"/>
  `, { ground: true }),

  group_horns_shield: wrap(`
    <path d="M22 68 C38 64, 52 50, 74 48 C96 47, 110 52, 120 56 L118 96 L108 96 L109 73 L74 74 L70 96 L60 96 L62 72 C44 72, 32 72, 22 68 Z" ${B}/>
    <path d="M112 52 C110 35, 122 28, 130 35 C135 40, 136 48, 142 52 L156 58 L149 69 L126 69 Z" ${HL}/>
    <path d="M132 45 L154 34 M147 52 L156 46" ${HL_STROKE}/>
    <circle cx="137" cy="56" r="1.6" fill="${INK}"/>
  `, { ground: true }),

  group_duckbill: wrap(`
    <path d="M22 56 C44 52, 66 44, 88 46 C104 48, 114 44, 124 38 L128 48 C118 56, 112 64, 102 68 L112 96 L102 96 L96 72 L78 72 L73 96 L63 96 L66 68 C48 66, 34 62, 22 56 Z" ${B}/>
    <path d="M122 38 C126 30, 136 28, 142 36 C148 40, 155 43, 156 48 C156 52, 144 53, 132 50 Z" ${HL}/>
    <circle cx="136" cy="40" r="1.5" fill="${INK}"/>
  `, { ground: true }),

  group_armored: wrap(`
    <path d="M20 74 C38 72, 50 56, 82 54 C110 52, 128 58, 146 66 C150 70, 146 76, 134 76 L124 76 L121 96 L112 96 L112 78 L76 78 L73 96 L64 96 L64 78 C46 78, 32 78, 20 74 Z" ${B}/>
    <path d="M54 62 C68 52, 102 51, 126 60 L122 68 C100 62, 72 62, 56 68 Z" ${HL}/>
    <circle cx="72" cy="58" r="2.2" fill="${TEAL}"/>
    <circle cx="88" cy="57" r="2.2" fill="${TEAL}"/>
    <circle cx="104" cy="58" r="2.2" fill="${TEAL}"/>
    <circle cx="117" cy="61" r="2" fill="${TEAL}"/>
    <circle cx="141" cy="68" r="1.5" fill="${INK}"/>
  `, { ground: true }),

  group_back_sail: wrap(`
    ${THEROPOD_BODY}
    <path d="M58 47 C64 20, 94 14, 112 40 Z" ${HL}/>
  `, { ground: true }),

  group_back_plates: wrap(`
    <path d="M22 68 C40 64, 54 50, 82 48 C104 47, 122 58, 138 66 C142 69, 138 74, 130 73 L118 72 L115 96 L106 96 L106 74 L74 74 L70 96 L60 96 L62 72 C44 72, 32 72, 22 68 Z" ${B}/>
    <polygon points="56,55 64,34 72,50" ${HL}/>
    <polygon points="71,50 82,22 92,48" ${HL}/>
    <polygon points="90,48 102,26 110,52" ${HL}/>
    <polygon points="109,54 118,38 124,58" ${HL}/>
  `, { ground: true }),

  group_feathered: wrap(`
    <path d="M28 60 C50 56, 70 50, 88 52 C102 52, 114 40, 126 36 C135 34, 146 38, 148 42 L132 46 C122 52, 110 62, 96 66 L94 94 L86 94 L87 68 L74 68 L72 94 L64 94 L68 65 Z" ${B}/>
    <path d="M74 52 C88 30, 110 24, 116 40 C108 48, 94 56, 78 58 Z" ${HL}/>
    <path d="M20 56 C32 48, 48 48, 60 54 C48 64, 32 66, 20 56 Z" ${HL}/>
    <circle cx="134" cy="39" r="1.5" fill="${INK}"/>
  `, { ground: true }),

  group_lizard_croc: wrap(`
    <path d="M18 76 C38 74, 56 64, 84 62 C110 60, 124 62, 142 60 L158 63 L156 69 L128 72 L120 94 L112 94 L114 75 L74 75 L66 94 L58 94 L62 74 C44 76, 30 79, 18 76 Z" ${B}/>
    <path d="M122 61 L158 63 L156 69 L126 72 Z" ${HL}/>
    <circle cx="132" cy="64" r="1.6" fill="${INK}"/>
  `, { ground: true }),

  group_flying: wrap(`
    <path d="M62 66 L84 62 L112 58 L142 52 L118 65 L86 68 Z" ${B}/>
    <path d="M88 60 L44 20 C76 26, 108 38, 122 56 Z" ${HL}/>
    <path d="M98 62 L138 28 C126 42, 118 52, 110 60 Z" ${HL}/>
    <circle cx="118" cy="57" r="1.5" fill="${INK}"/>
  `),

  group_swimming: wrap(`
    <path d="M22 54 C44 46, 72 42, 100 46 C116 48, 134 46, 152 52 L136 60 C112 64, 84 64, 58 60 L22 66 L32 58 Z" ${B}/>
    <path d="M100 58 C92 78, 80 88, 72 86 C80 74, 86 64, 90 58 Z" ${HL}/>
    <path d="M64 58 C56 74, 46 82, 40 80 C46 70, 52 62, 56 58 Z" ${HL}/>
    <circle cx="134" cy="51" r="1.6" fill="${INK}"/>
  `),

  // =========================================================================
  // NECK ANGLES (WEAK CLUE — SAME ANIMAL AT 3 POSES)
  // =========================================================================
  neck_upright: wrap(`
    <path d="M22 72 C42 68, 62 56, 86 54 L104 54 L102 96 L92 96 L92 74 L68 74 L64 96 L54 96 L56 72 Z" ${B}/>
    <path d="M94 56 C104 42, 112 24, 120 14 C126 12, 134 14, 134 19 C130 22, 124 22, 120 26 C114 38, 108 50, 104 60 Z" ${HL}/>
    <path d="M108 16 L108 52" ${DIM}/>
  `, { ground: true }),

  neck_forward: wrap(`
    <path d="M22 72 C42 68, 62 56, 86 54 L104 54 L102 96 L92 96 L92 74 L68 74 L64 96 L54 96 L56 72 Z" ${B}/>
    <path d="M98 54 C114 52, 132 48, 148 48 C154 48, 158 51, 156 55 C150 56, 144 55, 138 56 C124 58, 112 60, 102 62 Z" ${HL}/>
    <path d="M104 44 L154 44" ${DIM}/>
  `, { ground: true }),

  neck_low: wrap(`
    <path d="M22 72 C42 68, 62 56, 86 54 L104 54 L102 96 L92 96 L92 74 L68 74 L64 96 L54 96 L56 72 Z" ${B}/>
    <path d="M98 56 C116 60, 130 72, 144 82 C150 84, 155 88, 150 92 C144 92, 138 88, 134 84 C122 74, 112 66, 100 64 Z" ${HL}/>
    <path d="M110 64 L144 92" ${DIM}/>
  `, { ground: true }),

  // =========================================================================
  // BACK FEATURES (SAIL, PLATES, SPIKES, SKIN ARMOR, SMOOTH)
  // =========================================================================
  back_sail: wrap(`
    <path d="M26 70 C54 62, 102 60, 146 66 L146 84 L26 84 Z" ${B}/>
    <path d="M44 65 C52 24, 112 18, 128 63 Z" ${HL}/>
    <path d="M64 62 L68 30 M82 61 L85 24 M100 61 L102 28 M116 62 L117 40" stroke="${TEAL}" stroke-width="1.2" opacity="0.65"/>
  `),

  back_plates: wrap(`
    <path d="M26 72 C54 64, 102 62, 146 68 L146 86 L26 86 Z" ${B}/>
    <polygon points="44,68 54,36 66,64" ${HL}/>
    <polygon points="68,64 82,24 96,63" ${HL}/>
    <polygon points="98,64 112,32 124,66" ${HL}/>
    <polygon points="126,67 136,46 144,68" ${HL}/>
  `),

  back_spikes: wrap(`
    <path d="M26 72 C54 64, 102 62, 146 68 L146 86 L26 86 Z" ${B}/>
    <polygon points="48,67 44,30 56,65" ${HL}/>
    <polygon points="68,64 66,24 76,63" ${HL}/>
    <polygon points="88,63 90,22 98,63" ${HL}/>
    <polygon points="108,64 114,26 118,65" ${HL}/>
    <polygon points="126,66 136,36 135,67" ${HL}/>
  `),

  back_skin_armor: wrap(`
    <path d="M26 70 C54 58, 112 58, 146 70 L146 88 L26 88 Z" ${B}/>
    <rect x="44" y="60" width="16" height="8" rx="4" ${HL}/>
    <rect x="66" y="57" width="18" height="8" rx="4" ${HL}/>
    <rect x="90" y="57" width="18" height="8" rx="4" ${HL}/>
    <rect x="114" y="60" width="16" height="8" rx="4" ${HL}/>
    <rect x="56" y="70" width="16" height="7" rx="3.5" ${HL}/>
    <rect x="80" y="70" width="18" height="7" rx="3.5" ${HL}/>
    <rect x="104" y="70" width="16" height="7" rx="3.5" ${HL}/>
  `),

  back_smooth: wrap(`
    <path d="M26 70 C58 58, 110 58, 148 70 L148 88 L26 88 Z" ${B}/>
    <path d="M36 65 C66 56, 108 56, 140 65" ${HL_STROKE}/>
  `),

  // =========================================================================
  // WINGS & FLIPPERS CLOSE-UPS (MATCHED SCALE)
  // =========================================================================
  wing_skin: wrap(`
    <path d="M26 78 C54 74, 88 74, 128 80 L152 30 C114 34, 72 44, 26 78 Z" ${HL}/>
    <path d="M26 78 L96 48 L152 30" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M96 48 L92 40 M96 48 L100 39" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  `),

  wing_feathered: wrap(`
    <path d="M28 72 C52 44, 96 30, 148 34 C138 52, 122 66, 98 76 C72 82, 46 82, 28 72 Z" ${HL}/>
    <path d="M148 34 L94 56 M138 48 L84 64 M124 60 L72 72 M106 70 L56 76" stroke="${TEAL}" stroke-width="1.4" stroke-linecap="round"/>
  `),

  wing_flippers: wrap(`
    <path d="M36 38 C64 36, 92 44, 118 64 C134 76, 142 86, 134 90 C116 92, 88 82, 66 64 C52 54, 42 46, 36 38 Z" ${HL}/>
    <path d="M44 42 C72 52, 102 68, 126 84" stroke="${TEAL}" stroke-width="1.2" stroke-dasharray="3 3"/>
  `),

  wing_folded: wrap(`
    <path d="M42 86 L68 38 L92 82 L116 32 L138 86" ${B}/>
    <path d="M68 38 L92 82 L116 32" ${HL_STROKE}/>
  `, { ground: true }),

  // =========================================================================
  // BODY PART SELECTORS (NOT SURE PATH)
  // =========================================================================
  part_head: wrap(`
    <path d="M48 40 C66 28, 106 28, 132 38 C138 42, 138 52, 130 56 L92 58 L120 68 C108 76, 78 76, 56 68 Z" ${HL}/>
    <circle cx="94" cy="44" r="3" fill="${INK}"/>
  `),

  part_back: wrap(`
    <path d="M24 72 C54 62, 114 60, 152 70 L152 88 L24 88 Z" ${B}/>
    <path d="M52 65 L64 38 L78 63 L94 34 L108 63 L124 42 L136 67" ${HL}/>
  `),

  part_claws: wrap(`
    <path d="M34 52 L84 52 L98 44 C118 42, 132 52, 136 68 C124 62, 112 58, 98 60 L114 78 C102 74, 90 68, 80 64 L34 66 Z" ${HL}/>
  `),

  // =========================================================================
  // THEROPOD HEADS & ARMS (MATCHED SIDE VIEWS)
  // =========================================================================
  head_trex: wrap(`
    <path d="M32 32 C62 24, 108 24, 138 34 C146 38, 146 48, 140 52 L92 54 L134 64 C124 74, 86 76, 56 66 L48 94 L32 94 Z" ${HL}/>
    <path d="M78 74 L92 84 L98 81 M92 84 L96 89" ${HL_STROKE}/>
    <circle cx="90" cy="40" r="2.6" fill="${INK}"/>
  `),

  head_allosaurus: wrap(`
    <path d="M34 38 C60 32, 102 32, 134 40 C142 44, 140 52, 132 54 L94 55 L126 64 C114 70, 80 70, 56 64 L48 94 L34 94 Z" ${B}/>
    <path d="M76 34 C80 24, 92 24, 96 33 Z" ${HL}/>
    <path d="M64 74 L84 86 L96 80 M84 86 L96 88 M84 86 L92 94" ${HL_STROKE}/>
    <circle cx="88" cy="42" r="2.4" fill="${INK}"/>
  `),

  head_carnotaurus: wrap(`
    <path d="M38 36 C60 32, 96 32, 118 42 C124 48, 122 60, 114 64 L82 62 L110 70 C100 76, 72 76, 54 68 L48 94 L38 94 Z" ${B}/>
    <path d="M76 35 L66 16 L88 30 Z M86 35 L98 18 L96 36 Z" ${HL}/>
    <circle cx="86" cy="44" r="2.5" fill="${INK}"/>
  `),

  head_ceratosaurus: wrap(`
    <path d="M34 38 C60 32, 104 34, 136 42 C142 46, 140 54, 132 56 L94 56 L126 65 C114 72, 78 72, 56 64 L48 94 L34 94 Z" ${B}/>
    <path d="M108 36 C114 18, 126 18, 128 40 Z" ${HL}/>
    <circle cx="86" cy="44" r="2.4" fill="${INK}"/>
  `),

  head_croc_theropod: wrap(`
    <path d="M24 44 C48 38, 78 40, 106 44 L154 48 C158 51, 156 56, 148 57 L98 58 L146 64 C132 70, 82 70, 48 64 L42 92 L24 92 Z" ${B}/>
    <path d="M98 44 L154 48 C158 51, 156 56, 148 57 L98 58 L146 64 C132 69, 106 68, 96 64 Z" ${HL}/>
    <circle cx="76" cy="47" r="2.4" fill="${INK}"/>
  `),

  // =========================================================================
  // HAND CLAW VS RAISED TOE CLAW
  // =========================================================================
  claw_hand: wrap(`
    <path d="M24 42 L76 42 L94 54 L76 62 L24 58 Z" ${B}/>
    <path d="M84 44 C108 34, 132 42, 146 62 C126 54, 108 52, 90 54 Z" ${HL}/>
    <path d="M84 54 C106 50, 128 60, 138 78 C120 68, 104 64, 86 62 Z" ${HL}/>
    <path d="M80 62 C98 62, 114 74, 122 90 C106 78, 94 72, 78 68 Z" ${HL}/>
  `),

  claw_toe: wrap(`
    <path d="M44 20 L64 20 L74 68 L112 88 L112 96 L52 96 L48 72 Z" ${B}/>
    <path d="M74 68 C88 54, 112 52, 128 68 C114 64, 100 66, 92 78 L80 78 Z" ${HL}/>
  `, { ground: true }),

  claw_both: wrap(`
    <path d="M26 30 L58 30 L68 38 L58 44 L26 42 Z" ${B}/>
    <path d="M62 32 C82 26, 96 34, 102 48 C88 42, 76 40, 64 42 Z" ${HL}/>
    <path d="M52 60 L66 60 L72 86 L104 94 L56 94 Z" ${B}/>
    <path d="M72 82 C84 70, 102 68, 114 80 C102 78, 92 80, 86 88 Z" ${HL}/>
  `, { ground: true }),

  claw_none: wrap(`
    <path d="M36 46 L86 46 C96 46, 104 52, 102 60 C96 64, 86 64, 36 62 Z" ${B}/>
    <path d="M100 50 L108 52 M100 56 L108 58" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  `),

  // =========================================================================
  // FEATHERED TAILS & LEG FEATHERS
  // =========================================================================
  tail_ribbons: wrap(`
    <path d="M98 44 C116 38, 134 40, 146 48 C138 58, 120 62, 102 58 Z" ${B}/>
    <path d="M102 48 C78 44, 52 38, 22 40 C38 46, 68 50, 100 52 Z" ${HL}/>
    <path d="M102 54 C76 58, 48 68, 20 74 C44 72, 74 64, 102 58 Z" ${HL}/>
  `),

  tail_long_feathered: wrap(`
    <path d="M118 48 C132 44, 144 46, 152 54 C144 62, 130 64, 118 60 Z" ${B}/>
    <path d="M120 52 C92 40, 48 38, 20 54 C48 70, 92 68, 120 58 Z" ${HL}/>
    <line x1="26" y1="54" x2="122" y2="54" stroke="${INK}" stroke-width="1.6"/>
  `),

  tail_short_bird: wrap(`
    <path d="M84 44 C104 38, 126 42, 140 54 C128 66, 106 68, 86 62 Z" ${B}/>
    <path d="M86 48 L60 40 L56 62 L86 58 Z" ${HL}/>
  `),

  legs_feathered: wrap(`
    <path d="M40 36 C68 30, 106 32, 132 42 C120 52, 92 56, 62 52 Z" ${B}/>
    <path d="M78 52 L74 88 L84 94 M98 52 L96 88 L108 94" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M76 54 C54 62, 46 76, 52 90 C66 86, 74 76, 76 62 Z" ${HL}/>
    <path d="M98 54 C118 62, 128 76, 122 90 C108 86, 100 76, 98 62 Z" ${HL}/>
  `, { ground: true }),

  legs_bare: wrap(`
    <path d="M40 36 C68 30, 106 32, 132 42 C120 52, 92 56, 62 52 Z" ${B}/>
    <path d="M78 52 L74 90 L86 94 M98 52 L96 90 L108 94" ${HL_STROKE}/>
  `, { ground: true }),

  // =========================================================================
  // CERATOPSIAN HORNS & FRILL EDGES
  // =========================================================================
  horn_eyes: wrap(`
    <path d="M36 46 C34 24, 56 18, 72 30 C84 38, 96 44, 112 46 L138 56 C140 66, 130 76, 114 76 L72 74 L46 68 Z" ${B}/>
    <path d="M84 44 L132 22 L100 48 Z" ${HL}/>
    <path d="M124 52 L134 44 L130 56 Z" ${B2}/>
    <circle cx="96" cy="54" r="2.4" fill="${INK}"/>
  `),

  horn_nose: wrap(`
    <path d="M36 46 C34 24, 56 18, 72 30 C84 38, 96 44, 112 46 L138 56 C140 66, 130 76, 114 76 L72 74 L46 68 Z" ${B}/>
    <path d="M118 50 L132 18 L136 56 Z" ${HL}/>
    <circle cx="94" cy="54" r="2.4" fill="${INK}"/>
  `),

  horn_frill: wrap(`
    <path d="M48 48 C62 36, 86 42, 112 48 L136 58 C136 68, 126 76, 112 76 L70 74 Z" ${B}/>
    <path d="M48 54 C30 34, 42 18, 66 24 C78 28, 86 38, 90 46 Z" ${HL}/>
    <path d="M40 30 L24 18 M50 22 L44 10 M66 24 L74 12" ${HL_STROKE}/>
    <circle cx="96" cy="56" r="2.4" fill="${INK}"/>
  `),

  horn_flat_bump: wrap(`
    <path d="M38 48 C38 26, 58 20, 76 32 C88 40, 100 46, 116 48 L138 58 C138 68, 128 76, 112 76 L72 74 L48 68 Z" ${B}/>
    <path d="M106 48 C110 38, 132 38, 136 52 C130 56, 114 56, 106 48 Z" ${HL}/>
    <circle cx="96" cy="56" r="2.4" fill="${INK}"/>
  `),

  horn_none: wrap(`
    <path d="M44 50 C42 30, 62 24, 78 36 C90 44, 104 48, 122 52 C134 56, 136 68, 126 76 L80 74 L54 68 Z" ${B}/>
    <path d="M104 48 C116 49, 126 52, 132 58" ${HL_STROKE}/>
    <circle cx="98" cy="56" r="2.4" fill="${INK}"/>
  `),

  frill_hooks_forward: wrap(`
    <path d="M56 54 C74 44, 102 44, 134 56 C136 66, 126 76, 112 76 L72 74 Z" ${B}/>
    <path d="M56 64 C38 46, 46 24, 74 26 C86 28, 94 38, 96 46 L56 64 Z" ${B2}/>
    <path d="M52 28 C58 18, 70 18, 74 28 M64 25 C72 15, 84 18, 86 29 M78 28 C88 20, 98 24, 98 35 M42 38 C46 26, 56 26, 62 34" ${HL_STROKE}/>
    <circle cx="98" cy="56" r="2.4" fill="${INK}"/>
  `),

  frill_spikes_out: wrap(`
    <path d="M56 54 C74 44, 102 44, 134 56 C136 66, 126 76, 112 76 L72 74 Z" ${B}/>
    <path d="M56 64 C40 46, 48 26, 76 28 C88 30, 94 38, 96 46 Z" ${B2}/>
    <polygon points="48,46 18,38 50,36" ${HL}/>
    <polygon points="54,32 32,12 64,28" ${HL}/>
    <polygon points="70,27 64,6 80,29" ${HL}/>
    <circle cx="98" cy="56" r="2.4" fill="${INK}"/>
  `),

  frill_smooth: wrap(`
    <path d="M56 54 C74 44, 102 44, 134 56 C136 66, 126 76, 112 76 L72 74 Z" ${B}/>
    <path d="M56 64 C36 48, 44 22, 76 24 C90 26, 96 38, 98 48 Z" ${HL}/>
    <circle cx="98" cy="56" r="2.4" fill="${INK}"/>
  `),

  // =========================================================================
  // DUCKBILL CRESTS & THUMB SPIKE
  // =========================================================================
  crest_tube: wrap(`
    <path d="M62 50 C80 44, 106 44, 128 52 C140 56, 146 62, 144 68 C134 74, 104 74, 72 70 Z" ${B}/>
    <path d="M98 46 C82 32, 52 20, 26 16 C22 18, 22 24, 28 26 C52 32, 74 40, 86 48 Z" ${HL}/>
    <circle cx="96" cy="56" r="2.4" fill="${INK}"/>
  `),

  crest_helmet: wrap(`
    <path d="M58 54 C76 46, 104 46, 128 54 C140 58, 146 64, 144 70 C134 76, 104 76, 68 72 Z" ${B}/>
    <path d="M68 50 C68 22, 112 20, 118 50 Z" ${HL}/>
    <circle cx="96" cy="58" r="2.4" fill="${INK}"/>
  `),

  crest_hatchet: wrap(`
    <path d="M58 54 C76 46, 104 46, 128 54 C140 58, 146 64, 144 70 C134 76, 104 76, 68 72 Z" ${B}/>
    <path d="M88 48 L96 20 L122 24 L112 50 Z M86 48 L60 32 L64 42 L84 52 Z" ${HL}/>
    <circle cx="96" cy="58" r="2.4" fill="${INK}"/>
  `),

  crest_snout_bump: wrap(`
    <path d="M44 50 C66 44, 96 44, 116 48 L142 58 C144 66, 136 74, 116 74 L56 72 Z" ${B}/>
    <path d="M104 48 C110 32, 134 34, 138 56 C128 56, 112 54, 104 48 Z" ${HL}/>
    <circle cx="88" cy="56" r="2.4" fill="${INK}"/>
  `),

  crest_none: wrap(`
    <path d="M44 50 C66 44, 100 44, 132 54 C144 58, 148 64, 144 70 C132 76, 98 76, 56 72 Z" ${B}/>
    <path d="M54 46 C78 42, 106 44, 132 52" ${HL_STROKE}/>
    <circle cx="90" cy="56" r="2.4" fill="${INK}"/>
  `),

  thumb_spike_yes: wrap(`
    <path d="M48 34 L86 34 L94 74 C92 84, 78 86, 68 82 L64 74 L50 72 Z" ${B}/>
    <path d="M90 54 L126 32 L96 68 Z" ${HL}/>
  `),

  thumb_spike_no: wrap(`
    <path d="M52 34 L90 34 L98 76 C96 86, 78 88, 66 84 L54 74 Z" ${B}/>
    <path d="M92 52 L98 74 C96 82, 82 86, 68 82" ${HL_STROKE}/>
  `),

  // =========================================================================
  // SPIKE LOCATIONS & TAIL CLUB
  // =========================================================================
  spikes_tail: wrap(`
    <path d="M22 60 C46 56, 76 52, 104 54 L146 62 L146 78 L98 76 C70 74, 46 72, 22 66 Z" ${B}/>
    <polygon points="36,59 14,32 48,57" ${HL}/>
    <polygon points="52,57 38,28 62,55" ${HL}/>
  `),

  spikes_shoulders: wrap(`
    <path d="M26 70 C50 56, 96 52, 134 62 L148 70 L132 82 L36 82 Z" ${B}/>
    <polygon points="104,60 132,32 118,64" ${HL}/>
    <polygon points="116,66 152,50 124,74" ${HL}/>
  `),

  spikes_back: wrap(`
    <path d="M22 72 C52 56, 96 54, 140 66 L140 82 L22 82 Z" ${B}/>
    <polygon points="38,67 28,36 48,64" ${HL}/>
    <polygon points="58,62 52,28 68,60" ${HL}/>
    <polygon points="78,58 78,24 88,58" ${HL}/>
    <polygon points="98,58 104,28 108,60" ${HL}/>
  `),

  spikes_none: wrap(`
    <path d="M24 70 C54 56, 106 56, 146 68 L146 84 L24 84 Z" ${B}/>
    <circle cx="56" cy="64" r="3" ${HL}/>
    <circle cx="80" cy="61" r="3" ${HL}/>
    <circle cx="104" cy="62" r="3" ${HL}/>
    <circle cx="126" cy="66" r="3" ${HL}/>
  `),

  tail_club_yes: wrap(`
    <path d="M150 50 L62 54 L62 66 L150 70 Z" ${B}/>
    <ellipse cx="44" cy="60" rx="22" ry="15" ${HL}/>
  `),

  tail_club_no: wrap(`
    <path d="M150 48 C110 52, 68 56, 22 60 C68 64, 110 66, 150 68 Z" ${B}/>
    <path d="M22 60 L54 56 L54 64 Z" ${HL}/>
  `),

  // =========================================================================
  // SAUROPOD HEADS, TAILS, SHOULDERS & ARMOR
  // =========================================================================
  sauropod_head_hump: wrap(`
    <path d="M36 92 C48 66, 62 46, 80 34 C94 24, 114 30, 124 44 L144 48 C148 54, 144 62, 132 62 L94 60 C82 68, 72 80, 66 94 Z" ${B}/>
    <path d="M84 36 C94 14, 118 16, 124 44 C112 42, 98 42, 84 36 Z" ${HL}/>
    <circle cx="106" cy="44" r="2.5" fill="${INK}"/>
  `),

  sauropod_head_boxy: wrap(`
    <path d="M36 92 C48 66, 62 46, 80 38 L106 34 L132 40 L132 62 L94 62 C82 70, 72 82, 66 94 Z" ${B}/>
    <path d="M98 34 L132 38 C138 42, 138 58, 130 62 L96 62 Z" ${HL}/>
    <circle cx="102" cy="46" r="2.5" fill="${INK}"/>
  `),

  sauropod_head_low: wrap(`
    <path d="M34 92 C46 66, 62 48, 82 44 L142 54 C146 58, 144 64, 136 65 L88 60 C78 68, 68 80, 62 94 Z" ${B}/>
    <path d="M84 44 L142 54 C146 58, 144 64, 136 65 L86 60 Z" ${HL}/>
    <circle cx="96" cy="51" r="2.3" fill="${INK}"/>
  `),

  sauropod_tail_whip: wrap(`
    <path d="M154 44 C132 48, 114 54, 96 60 L154 68 Z" ${B}/>
    <path d="M98 60 C72 64, 46 64, 18 58 C46 68, 74 68, 98 64 Z" ${HL}/>
  `),

  sauropod_tail_thick: wrap(`
    <path d="M154 40 C124 44, 84 52, 34 62 C78 70, 122 72, 154 70 Z" ${HL}/>
  `),

  shoulders_high: wrap(`
    <path d="M24 72 C46 68, 64 56, 86 46 C102 38, 112 36, 124 22 L134 26 L120 50 L118 96 L108 96 L108 62 L74 72 L70 96 L60 96 L60 72 Z" ${B}/>
    <path d="M64 62 L114 40" ${HL_STROKE}/>
    <circle cx="112" cy="42" r="4" fill="${TEAL}"/>
  `, { ground: true }),

  shoulders_level: wrap(`
    <path d="M24 70 C46 64, 62 48, 82 48 C100 48, 112 52, 126 42 L136 46 L120 62 L116 96 L106 96 L106 70 L74 70 L70 96 L60 96 L60 70 Z" ${B}/>
    <path d="M64 48 L114 52" ${HL_STROKE}/>
    <circle cx="76" cy="48" r="4" fill="${TEAL}"/>
  `, { ground: true }),

  sauropod_armored: wrap(`
    ${SAUROPOD_BASE}
    <circle cx="64" cy="54" r="3" ${HL}/>
    <circle cx="76" cy="51" r="3" ${HL}/>
    <circle cx="88" cy="51" r="3" ${HL}/>
    <circle cx="100" cy="52" r="3" ${HL}/>
    <circle cx="72" cy="59" r="2.5" ${HL}/>
    <circle cx="85" cy="59" r="2.5" ${HL}/>
  `, { ground: true }),

  // =========================================================================
  // SAIL & CROC STANCE / SNOUTS
  // =========================================================================
  sail_two_legs: wrap(`
    ${THEROPOD_BODY}
    <path d="M58 47 C66 20, 96 16, 112 40 Z" ${B2}/>
    <path d="M76 70 L72 95 L79 97 L64 97 L66 68 M96 66 L101 95 L108 97 L92 97 L89 72" ${HL}/>
  `, { ground: true }),

  sail_four_legs: wrap(`
    <path d="M20 76 C42 74, 58 64, 86 62 C110 60, 128 62, 146 68 L134 76 L62 76 Z" ${B}/>
    <path d="M56 64 C66 22, 112 20, 124 62 Z" ${B2}/>
    <path d="M58 76 L46 95 L56 95 L68 76 M116 74 L128 95 L138 95 L124 74" ${HL}/>
  `, { ground: true }),

  stance_upright_4: wrap(`
    <path d="M20 68 C42 64, 62 54, 92 54 C114 54, 130 52, 146 56 L144 64 L126 66 L64 66 Z" ${B}/>
    <path d="M68 64 L66 96 L75 96 L76 66 M116 64 L116 96 L125 96 L124 65" ${HL}/>
  `, { ground: true }),

  stance_sprawled_4: wrap(`
    <path d="M18 76 C44 74, 66 68, 96 68 C118 68, 136 66, 154 70 L150 78 L60 80 Z" ${B}/>
    <path d="M62 78 L46 84 L42 96 L52 96 L56 88 L70 80 M116 78 L134 84 L138 96 L128 96 L124 88 L110 80" ${HL}/>
  `, { ground: true }),

  snout_dog: wrap(`
    <path d="M36 42 C56 36, 86 38, 108 42 L134 48 C138 54, 136 62, 126 64 L54 66 Z" ${B}/>
    <path d="M98 42 L134 48 C138 54, 136 62, 126 64 L96 64 Z" ${HL}/>
    <circle cx="88" cy="48" r="2.4" fill="${INK}"/>
  `),

  snout_narrow: wrap(`
    <path d="M24 44 C46 40, 74 42, 94 46 L156 50 L156 58 L92 60 L40 64 Z" ${B}/>
    <path d="M92 46 L156 50 L156 58 L90 60 Z" ${HL}/>
    <circle cx="76" cy="49" r="2.3" fill="${INK}"/>
  `),

  snout_broad: wrap(`
    <path d="M26 42 C52 38, 86 42, 114 44 L152 46 C158 50, 158 60, 148 64 L44 68 Z" ${B}/>
    <path d="M94 43 L152 46 C158 50, 158 60, 148 64 L92 66 Z" ${HL}/>
    <circle cx="82" cy="48" r="2.4" fill="${INK}"/>
  `),

  // =========================================================================
  // PTEROSAUR HEADS (REFINED 7-CARD TEST SHEET FROM CHAT!)
  // Card 1: "Strong-looking head" — highlight fuller head & beak base,
  //         keep tall top crest in neutral gray ink as context!
  // =========================================================================
  ptero_head_strong: wrap(`
    <!-- Context: neck + tall crest in neutral ink -->
    <path d="M24 94 C34 72, 46 56, 58 46 L82 48 L66 94 Z" ${B}/>
    <path d="M62 44 C70 20, 86 18, 96 42 Z" ${B2}/>
    <!-- Highlight: strong fuller head & sturdy beak base -->
    <path d="M56 44 C72 40, 96 40, 118 44 L156 52 C154 58, 136 62, 108 62 C86 62, 68 62, 54 58 Z" ${HL}/>
    <circle cx="84" cy="49" r="2.4" fill="${INK}"/>
  `),

  ptero_head_point_back: wrap(`
    <path d="M56 94 L66 56 L156 56 C132 64, 96 66, 74 66 L68 94 Z" ${B}/>
    <path d="M84 52 L20 26 L72 62 Z" ${HL}/>
    <circle cx="84" cy="55" r="2.2" fill="${INK}"/>
  `),

  ptero_head_plain_narrow: wrap(`
    <path d="M36 94 L56 54 L82 54 L62 94 Z" ${B}/>
    <path d="M64 48 C78 46, 98 48, 158 54 C132 60, 94 60, 68 58 Z" ${HL}/>
    <circle cx="84" cy="52" r="2.1" fill="${INK}"/>
  `),

  ptero_head_puffin: wrap(`
    <path d="M36 92 L54 60 L78 62 L62 92 Z" ${B}/>
    <path d="M56 50 C64 28, 118 28, 132 48 C136 58, 130 68, 116 68 L62 66 Z" ${HL}/>
    <path d="M96 60 L100 65 L105 60 L110 65 L115 60 L120 64" stroke="${TEAL}" stroke-width="1.3"/>
    <circle cx="86" cy="46" r="2.6" fill="${INK}"/>
  `),

  ptero_head_rhampho: wrap(`
    <path d="M30 92 L50 56 L72 58 L54 92 Z" ${B}/>
    <path d="M54 50 L152 50 C148 56, 136 60, 56 60 Z" ${HL}/>
    <path d="M100 58 L104 65 M112 58 L117 66 M124 57 L130 65 M136 56 L143 63" stroke="${TEAL}" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="76" cy="53" r="2.2" fill="${INK}"/>
  `),

  ptero_head_crested_toothy: wrap(`
    <path d="M30 92 L50 56 L74 58 L56 92 Z" ${B}/>
    <path d="M56 50 L146 52 L144 62 L58 62 Z" ${B}/>
    <path d="M112 51 C118 32, 146 32, 150 52 Z" ${HL}/>
    <path d="M118 62 C124 72, 142 72, 144 61 Z" ${HL}/>
    <path d="M96 61 L99 66 M108 61 L111 66 M122 61 L125 66 M134 61 L137 66" stroke="${TEAL}" stroke-width="1.4"/>
    <circle cx="78" cy="54" r="2.2" fill="${INK}"/>
  `),

  // =========================================================================
  // PTEROSAUR BULK, TAIL & LEGS
  // =========================================================================
  ptero_bulk_jaws: wrap(`
    <path d="M40 48 L88 44 L88 64 L40 62 Z" ${B}/>
    <path d="M84 44 L152 50 C148 64, 120 68, 84 64 Z" ${HL}/>
    <circle cx="80" cy="51" r="2.2" fill="${INK}"/>
  `),

  ptero_bulk_back: wrap(`
    <path d="M84 46 L152 52 L148 60 L84 62 Z" ${B}/>
    <path d="M36 38 C56 32, 76 34, 88 46 L86 64 C66 68, 46 66, 36 56 Z" ${HL}/>
    <circle cx="82" cy="51" r="2.2" fill="${INK}"/>
  `),

  ptero_bulk_top: wrap(`
    <path d="M44 48 L152 52 L148 62 L44 62 Z" ${B}/>
    <path d="M62 48 C74 18, 108 18, 118 50 Z" ${HL}/>
    <circle cx="84" cy="53" r="2.2" fill="${INK}"/>
  `),

  ptero_bulk_whole: wrap(`
    <path d="M44 36 C74 26, 126 30, 144 48 C148 62, 132 72, 100 72 L46 68 Z" ${HL}/>
    <circle cx="86" cy="48" r="2.4" fill="${INK}"/>
  `),

  ptero_tail_vane: wrap(`
    <path d="M126 46 C138 42, 148 46, 154 54 C148 62, 138 64, 126 60 Z" ${B}/>
    <line x1="46" y1="54" x2="128" y2="54" stroke="${INK}" stroke-width="2"/>
    <polygon points="18,54 34,40 50,54 34,68" ${HL}/>
  `),

  ptero_tail_long: wrap(`
    <path d="M126 46 C138 42, 148 46, 154 54 C148 62, 138 64, 126 60 Z" ${B}/>
    <path d="M22 54 L128 54" ${HL_STROKE}/>
  `),

  ptero_tail_short: wrap(`
    <path d="M90 42 C112 38, 132 44, 142 54 C132 66, 112 68, 90 62 Z" ${B}/>
    <polygon points="90,50 74,54 90,58" ${HL}/>
  `),

  ptero_legs_long: wrap(`
    <path d="M54 44 C76 38, 104 38, 122 46 L142 36 L120 54 L66 56 Z" ${B}/>
    <path d="M72 56 L68 96 M108 54 L112 96 M108 54 L122 96" ${HL_STROKE}/>
  `, { ground: true }),

  ptero_legs_short: wrap(`
    <path d="M48 48 C76 42, 106 42, 126 50 L146 42 L124 58 L64 60 Z" ${B}/>
    <path d="M72 58 L68 74 M98 58 L100 74" ${HL_STROKE}/>
  `, { ground: true }),

  // =========================================================================
  // MARINE REPTILES & TEETH
  // =========================================================================
  marine_fin_yes: wrap(`
    <path d="M24 62 C52 50, 104 48, 152 60 C128 70, 80 72, 44 68 L24 76 L32 64 Z" ${B}/>
    <path d="M84 52 C90 26, 104 24, 108 52 Z" ${HL}/>
  `),

  marine_fin_no: wrap(`
    <path d="M24 62 C52 52, 104 50, 152 60 C128 70, 80 72, 44 68 L24 76 L32 64 Z" ${B}/>
    <path d="M62 52 C84 48, 110 49, 132 54" ${HL_STROKE}/>
  `),

  marine_plesio: wrap(`
    <path d="M22 68 C44 58, 66 54, 88 58 C102 60, 114 48, 126 32 C132 24, 142 22, 152 25 C154 29, 146 32, 138 32 C128 42, 116 62, 98 70 L54 72 Z" ${B}/>
    <path d="M98 62 C110 50, 122 34, 132 26 C140 22, 150 23, 152 26 C148 31, 138 32, 134 36 C124 48, 114 62, 100 68 Z" ${HL}/>
    <path d="M84 68 C78 82, 70 90, 64 88 M54 70 C48 82, 40 88, 36 86" ${LINE}/>
  `),

  marine_ichthyo: wrap(`
    <path d="M26 38 L40 58 L26 80 L48 64 C74 70, 110 68, 136 60 L158 58 L136 52 C116 42, 82 42, 54 52 Z" ${HL}/>
    <path d="M88 45 C92 26, 104 26, 106 45 Z" ${HL}/>
    <circle cx="122" cy="54" r="3.4" fill="${INK}"/>
  `),

  marine_mosa: wrap(`
    <path d="M18 60 C46 58, 72 52, 102 52 L156 50 L152 64 L100 66 C74 68, 46 68, 18 72 L28 62 Z" ${B}/>
    <path d="M102 50 L156 50 L152 64 L100 66 Z" ${HL}/>
    <path d="M94 64 L82 82 L76 80 M64 66 L54 78 L50 76" ${LINE}/>
    <circle cx="120" cy="54" r="2.2" fill="${INK}"/>
  `),

  teeth_yes: wrap(`
    <path d="M36 44 L144 48 L142 56 L36 56 Z M36 66 L140 64 L142 72 L36 74 Z" ${B}/>
    <polygon points="74,56 78,66 82,56" ${HL}/>
    <polygon points="90,56 94,67 98,56" ${HL}/>
    <polygon points="106,56 110,67 114,56" ${HL}/>
    <polygon points="122,56 126,66 130,56" ${HL}/>
  `),

  teeth_no: wrap(`
    <path d="M36 42 C78 40, 118 44, 146 54 C128 62, 86 62, 36 60 Z M36 62 C86 64, 124 64, 142 60 C130 72, 88 74, 36 74 Z" ${B}/>
    <path d="M52 60 C88 61, 122 61, 144 56" ${HL_STROKE}/>
  `),

  // =========================================================================
  // ANIMAL PROFILE ILLUSTRATIONS (CATALOG / RESULT CARDS)
  // =========================================================================
  theropod_trex: null,
  theropod_allosaurus: null,
  theropod_carnotaurus: null,
  theropod_ceratosaurus: null,
  theropod_dilopho: null,
  spinosaurus: null,
  baryonyx: null,
  raptor_toe: null,
  australovenator: null,
  therizinosaurus: null,
  feathered_fourwing: null,
  confuciusornis: null,
  archaeopteryx: null,
  ceratops_triceratops: null,
  ceratops_kosmoceratops: null,
  ceratops_styracosaurus: null,
  ceratops_pachyrhino: null,
  ceratops_protoceratops: null,
  duckbill_para: null,
  duckbill_corytho: null,
  duckbill_lambeo: null,
  duckbill_edmonto: null,
  iguanodon: null,
  muttaburrasaurus: null,
  stegosaurus: null,
  kentrosaurus: null,
  ankylosaurus: null,
  edmontonia: null,
  chuanqilong: null,
  sauropod_camarasaurus: null,
  sauropod_brachio: null,
  sauropod_diplodocus: null,
  sauropod_saltasaurus: null,
  dogcroc: null,
  dimetrodon: null,
  croc_sprawled: null,
  ptero_pteranodon: null,
  ptero_quetzal: null,
  ptero_dimorphodon: null,
  ptero_rhampho: null,
  ptero_plain: null,
  ptero_crested_toothy: null,
  pachycephalo: null,
  gallimimus: null,
  oviraptor: null,
  ouranosaurus: null,
  coelophysis: null,
  plateosaurus: null,
  postosuchus: null,
};

// Map animal svgTypes to clean custom illustrations (reusing & specializing our technical templates)
const ANIMAL_SVG_MAP = {
  theropod_trex: 'group_big_jaws',
  theropod_allosaurus: 'head_allosaurus',
  theropod_carnotaurus: 'head_carnotaurus',
  theropod_ceratosaurus: 'head_ceratosaurus',
  theropod_dilopho: 'head_allosaurus',
  spinosaurus: 'group_back_sail',
  baryonyx: 'head_croc_theropod',
  raptor_toe: 'group_big_claws',
  australovenator: 'claw_hand',
  therizinosaurus: 'claw_hand',
  feathered_fourwing: 'legs_feathered',
  confuciusornis: 'tail_ribbons',
  archaeopteryx: 'group_feathered',
  ceratops_triceratops: 'horn_eyes',
  ceratops_kosmoceratops: 'frill_hooks_forward',
  ceratops_styracosaurus: 'frill_spikes_out',
  ceratops_pachyrhino: 'horn_flat_bump',
  ceratops_protoceratops: 'horn_none',
  duckbill_para: 'crest_tube',
  duckbill_corytho: 'crest_helmet',
  duckbill_lambeo: 'crest_hatchet',
  duckbill_edmonto: 'crest_none',
  iguanodon: 'thumb_spike_yes',
  muttaburrasaurus: 'crest_snout_bump',
  stegosaurus: 'group_back_plates',
  kentrosaurus: 'spikes_back',
  ankylosaurus: 'tail_club_yes',
  edmontonia: 'spikes_shoulders',
  chuanqilong: 'group_armored',
  sauropod_camarasaurus: 'sauropod_head_boxy',
  sauropod_brachio: 'shoulders_high',
  sauropod_diplodocus: 'sauropod_tail_whip',
  sauropod_saltasaurus: 'sauropod_armored',
  dogcroc: 'stance_upright_4',
  dimetrodon: 'sail_four_legs',
  croc_sprawled: 'stance_sprawled_4',
  ptero_pteranodon: 'ptero_head_point_back',
  ptero_quetzal: 'ptero_head_strong',
  ptero_dimorphodon: 'ptero_head_puffin',
  ptero_rhampho: 'ptero_head_rhampho',
  ptero_plain: 'ptero_head_plain_narrow',
  ptero_crested_toothy: 'ptero_head_crested_toothy',
  pachycephalo: 'crest_helmet',
  gallimimus: 'group_duckbill',
  oviraptor: 'group_feathered',
  ouranosaurus: 'sail_four_legs',
  coelophysis: 'broad_two_legs',
  plateosaurus: 'broad_long_neck',
  postosuchus: 'stance_upright_4',
};

export function getIllustration(key) {
  if (ILLUSTRATIONS[key]) return ILLUSTRATIONS[key];
  const mapped = ANIMAL_SVG_MAP[key];
  if (mapped && ILLUSTRATIONS[mapped]) return ILLUSTRATIONS[mapped];
  return ILLUSTRATIONS.not_sure;
}
