import { ANIMALS, ANIMALS_BY_ID } from '../js/data/animals.js';
import { QUESTIONS } from '../js/data/questions.js';
import { BLIND_TESTS } from '../js/data/blind-tests-data.js';
import { evaluateSession } from '../js/engine.js';
import { getIllustration, ILLUSTRATIONS } from '../js/illustrations.js';

let failures = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error(`  [FAIL] ${msg}`);
    failures++;
  }
}

console.log(`=== Structural Integrity Checks (${ANIMALS.length} animals, ${Object.keys(QUESTIONS).length} questions) ===`);

// 1. Check all question routes and illustrations
for (const [qId, q] of Object.entries(QUESTIONS)) {
  for (const opt of q.options) {
    if (opt.next !== null) {
      assert(Boolean(QUESTIONS[opt.next]), `Question ${qId}.${opt.id} points to missing next question "${opt.next}"`);
    }
    assert(Boolean(ILLUSTRATIONS[opt.art]), `Question ${qId}.${opt.id} references missing illustration "${opt.art}"`);
  }
}

// 2. Check all animal illustrations & lookalike references
for (const a of ANIMALS) {
  const svg = getIllustration(a.svgType);
  assert(svg && svg.startsWith('<svg'), `Animal ${a.id} has invalid SVG for svgType "${a.svgType}"`);
  for (const l of a.lookalikes || []) {
    assert(Boolean(ANIMALS_BY_ID[l.id]), `Animal ${a.id} references missing lookalike "${l.id}"`);
  }
}

console.log(`\n=== Blind Test Suite (${BLIND_TESTS.length} cases) ===`);

for (const tc of BLIND_TESTS) {
  // Verify each step is reachable in the tree (or via tie-breaker)
  let prefix = [];
  for (let i = 0; i < tc.steps.length; i++) {
    const s = evaluateSession(tc.mode, prefix);
    const expectedQ = tc.steps[i].questionId;
    assert(
      s.nextQuestionId === expectedQ,
      `${tc.id} step ${i + 1}: engine asked "${s.nextQuestionId}" instead of "${expectedQ}"`
    );
    prefix = [...prefix, tc.steps[i]];
  }

  // Criterion 1: Right family in top 3 by Q3
  const q3Idx = Math.min(3, tc.steps.length);
  const q3Session = evaluateSession(tc.mode, tc.steps.slice(0, q3Idx));
  const top3AtQ3 = q3Session.scoredResult.ranked.slice(0, 3).map((r) => r.animal);
  const familyHitByQ3 = top3AtQ3.some(
    (a) => a.familyGroup === tc.expectedFamily || (a.secondaryGroups && a.secondaryGroups.includes(tc.expectedFamily))
  );
  assert(
    familyHitByQ3,
    `${tc.id}: expected family "${tc.expectedFamily}" in top 3 by Q3, got [${top3AtQ3.map((a) => `${a.id}(${a.familyGroup})`).join(', ')}]`
  );

  // Criterion 2: Intended animal in top 3 by Q6
  const q6Idx = Math.min(6, tc.steps.length);
  const finalSession = evaluateSession(tc.mode, tc.steps.slice(0, q6Idx));
  const top3Final = finalSession.scoredResult.ranked.slice(0, 3).map((r) => r.animal.id);
  const animalHitByQ6 = tc.expectedAnimals.some((id) => top3Final.includes(id));
  assert(
    animalHitByQ6,
    `${tc.id}: expected one of [${tc.expectedAnimals.join(', ')}] in top 3 by Q6, got [${top3Final.join(', ')}]`
  );

  // Criterion 3: Ambiguous toys never receive a false exact ID
  if (tc.mustStayAmbiguous) {
    assert(
      finalSession.assessment.status !== 'strong_match',
      `${tc.id}: ambiguous toy falsely received strong_match ("${finalSession.assessment.headline}")`
    );
  }

  const ok = familyHitByQ3 && animalHitByQ6 && (!tc.mustStayAmbiguous || finalSession.assessment.status !== 'strong_match');
  console.log(
    `${ok ? '  [PASS]' : '  [FAIL]'} ${tc.id.padEnd(24)} -> ${finalSession.assessment.headline} [${finalSession.assessment.status}] (top3: ${top3Final.join(', ')})`
  );
}

console.log(`\nSummary: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`}`);
process.exit(failures === 0 ? 0 : 1);
