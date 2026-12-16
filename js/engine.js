/**
 * Hybrid Branching Tree + Overlapping Weighted Evidence Scoring Engine
 *
 * Key properties:
 * 1. One question per level, up to 10 levels max (most paths converge in 2–5 taps).
 * 2. Live ranked "Current best match" + up to 3 visual lookalikes surface after Q2
 *    and update after every single tap.
 * 3. Non-destructive "Not sure": never eliminates or penalizes any animal.
 * 4. Overlapping branches & backtracking: later anatomical observations carry higher
 *    weight than the initial silhouette, so an early rough guess can be outweighed.
 * 5. Honest ambiguity handling: known toy-ambiguous pairs (e.g. Brachiosaurus vs.
 *    Giraffatitan, Microraptor vs. Anchiornis, Chuanqilong spikes/club, Quetzalcoatlus
 *    skull crest) NEVER get a false exact single-species ID.
 */

import { ANIMALS, ANIMALS_BY_ID, FAMILY_GROUPS } from './data/animals.js';
import { QUESTIONS, TIEBREAKER_POOL } from './data/questions.js';

export const MAX_LEVELS = 10;

// Clue weights: later/specific anatomical clues outweigh rough first silhouettes or toy poses.
const WEIGHT_PROFILES = {
  weak: { match: 1.2, mismatch: -0.4 },     // e.g. toy neck angle pose
  light: { match: 2.2, mismatch: -1.0 },    // e.g. broad initial 2-leg/4-leg silhouette
  medium: { match: 4.0, mismatch: -2.2 },   // e.g. family group or moderate feature
  strong: { match: 7.5, mismatch: -5.0 },   // e.g. diagnostic crest, frill hooks, thumb spike, hand vs toe claw
};

// Specific trait overrides where a mismatch should still be gentle (overlapping traits)
const GENTLE_MISMATCH_TRAITS = new Set([
  'neckAngle',
  'broadShape',
  'familyGroup',
  'pteroHeadBulk',
  'pteroLegs',
]);

/**
 * Compute ranked matches for every animal given the user's answer history.
 * @param {Array<{questionId: string, optionId: string}>} history
 */
export function scoreAnimals(history) {
  const activeClues = [];

  for (let i = 0; i < history.length; i++) {
    const step = history[i];
    const q = QUESTIONS[step.questionId];
    if (!q) continue;
    const opt = q.options.find((o) => o.id === step.optionId);
    if (!opt || opt.isNotSure || !opt.clues) continue;

    // Slight recency multiplier so later close-up clues can outweigh an imperfect L1 silhouette
    const recencyBoost = 1 + i * 0.08;
    const profile = WEIGHT_PROFILES[opt.weight || 'medium'] || WEIGHT_PROFILES.medium;

    for (const [key, value] of Object.entries(opt.clues)) {
      activeClues.push({
        key,
        value,
        matchPts: profile.match * recencyBoost,
        mismatchPts: (GENTLE_MISMATCH_TRAITS.has(key) ? profile.mismatch * 0.55 : profile.mismatch) * recencyBoost,
        stepIndex: i,
        questionLabel: q.shortLabel,
        optionLabel: opt.label,
      });
    }
  }

  const scored = ANIMALS.map((animal) => {
    let score = 0;
    let maxPossible = 0;
    let matchedClues = [];
    let conflictedClues = [];

    for (const clue of activeClues) {
      maxPossible += clue.matchPts;
      const result = evaluateClue(animal, clue.key, clue.value);

      const clueTag = `${clue.questionLabel}: ${clue.optionLabel}`;
      if (result === 'exact') {
        score += clue.matchPts;
        if (!matchedClues.includes(clueTag)) matchedClues.push(clueTag);
      } else if (result === 'secondary') {
        score += clue.matchPts * 0.72;
        if (!matchedClues.includes(clueTag)) matchedClues.push(clueTag);
      } else if (result === 'mismatch') {
        score += clue.mismatchPts;
        if (!conflictedClues.includes(clueTag)) conflictedClues.push(clueTag);
      }
      // 'neutral' adds 0 (trait not applicable to this animal — does not unfairly penalize unless contradictory)
      else if (result === 'not_applicable') {
        // Soft penalty if the user specifically selected a distinctive trait this animal lacks
        // (e.g. user said "forward frill hooks" on a non-ceratopsian)
        score += clue.mismatchPts * 0.75;
      }
    }

    // Normalize into an intuitive 0–100 fit indicator (not a fake scientific probability!)
    const fitRatio = maxPossible > 0 ? Math.max(0, Math.min(1, (score + maxPossible * 0.2) / (maxPossible * 1.2))) : 0;

    return {
      animal,
      score,
      fitPercent: Math.round(fitRatio * 100),
      matchedClues,
      conflictedClues,
    };
  });

  scored.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 0.01) return b.score - a.score;
    // Tie-break deterministically: prefer fewer conflicts, then catalog order
    if (a.conflictedClues.length !== b.conflictedClues.length) {
      return a.conflictedClues.length - b.conflictedClues.length;
    }
    return a.animal.catalogCode.localeCompare(b.animal.catalogCode);
  });

  return {
    ranked: scored,
    activeClueCount: activeClues.length,
  };
}

function evaluateClue(animal, key, value) {
  if (key === 'broadShape') {
    return animal.broadShapes.includes(value) ? 'exact' : 'mismatch';
  }
  if (key === 'familyGroup') {
    if (animal.familyGroup === value) return 'exact';
    if (animal.secondaryGroups && animal.secondaryGroups.includes(value)) return 'secondary';
    return 'mismatch';
  }
  const traitValues = animal.traits[key];
  if (!traitValues) {
    // Trait doesn't apply to this lineage (e.g., ceratopsHorn on a sauropod)
    if (value === 'none') return 'neutral';
    return 'not_applicable';
  }
  if (traitValues.includes(value)) return 'exact';
  return 'mismatch';
}

/**
 * Determine the next question ID based on the branching tree, skipping already-asked
 * questions and falling back to adaptive close-up tie-breakers for Levels 6–10.
 */
export function getNextQuestionId(mode, history, scoredResult) {
  if (history.length === 0) {
    return mode === 'all' ? 'l1_all' : 'l1_broad';
  }
  if (history.length >= MAX_LEVELS) {
    return null;
  }

  const askedIds = new Set(history.map((h) => h.questionId));
  const lastStep = history[history.length - 1];
  const lastQ = QUESTIONS[lastStep.questionId];
  const lastOpt = lastQ?.options.find((o) => o.id === lastStep.optionId);

  // 1. Follow explicit branching tree route first (skipping already-asked nodes)
  if (lastOpt && lastOpt.next) {
    let candidateNext = lastOpt.next;
    let guard = 0;
    while (candidateNext && askedIds.has(candidateNext) && guard < 6) {
      // If that question was already asked via a cross-link, step to the first unasked follow-up
      const skippedQ = QUESTIONS[candidateNext];
      const nextFromSkipped = skippedQ?.options.find((o) => o.next && !askedIds.has(o.next))?.next || null;
      candidateNext = nextFromSkipped;
      guard++;
    }
    if (candidateNext && !askedIds.has(candidateNext)) {
      return candidateNext;
    }
  }

  // 2. If scripted branch completed, check whether we already have an honest final state
  const assessment = assessMatchState(history, scoredResult);
  if (assessment.isHonestStop) {
    return null;
  }

  // 3. Adaptive close-up tie-breaker (Levels 5–10):
  // Pick an unused question that genuinely separates the top 2–3 candidates!
  const topCandidates = scoredResult.ranked.slice(0, 3).map((r) => r.animal);
  if (topCandidates.length < 2) return null;

  const leader = topCandidates[0];
  const runnerUp = topCandidates[1];

  // Never keep probing if top 2 are an inherently ambiguous toy pair
  if (leader.ambiguousGroup && leader.ambiguousGroup === runnerUp.ambiguousGroup) {
    return null;
  }

  let bestQId = null;
  let bestGain = 0;

  for (const qId of TIEBREAKER_POOL) {
    if (askedIds.has(qId)) continue;
    const q = QUESTIONS[qId];
    if (!q || !q.traitKey) continue;

    const aVals = leader.traits[q.traitKey];
    const bVals = runnerUp.traits[q.traitKey];
    if (!aVals && !bVals) continue;

    // Does this trait separate leader from runnerUp?
    const aSet = new Set(aVals || []);
    const bSet = new Set(bVals || []);
    const hasOverlap = [...aSet].some((v) => bSet.has(v));
    const bothDefined = aSet.size > 0 && bSet.size > 0;

    let gain = 0;
    if (bothDefined && !hasOverlap) {
      gain = 10; // Clean direct split between #1 and #2!
    } else if (bothDefined && (aSet.size !== bSet.size || [...aSet].some((v) => !bSet.has(v)))) {
      gain = 5; // Partial split
    } else if (aSet.size > 0 !== bSet.size > 0) {
      gain = 3; // Only one has this trait
    }

    if (gain > bestGain) {
      bestGain = gain;
      bestQId = qId;
    }
  }

  return bestGain >= 5 ? bestQId : null;
}

/**
 * Assess confidence, ambiguity, and whether to display a leading match,
 * an honest comparison pair, or a family-level result.
 */
export function assessMatchState(history, scoredResult) {
  const { ranked, activeClueCount } = scoredResult;
  const top1 = ranked[0];
  const top2 = ranked[1];
  const top3 = ranked[2];
  const stepCount = history.length;

  // Show live best match after Q2 (or after Q1 if 13-card All Groups + Q2 -> stepCount >= 2)
  const shouldSurfaceMatch = stepCount >= 2 && activeClueCount >= 1;

  if (!top1 || activeClueCount === 0) {
    return {
      shouldSurfaceMatch: false,
      status: 'exploring',
      statusLabel: 'Keep answering to narrow matches',
      headline: 'Answer 2 questions to see live matches',
      isAmbiguous: false,
      isHonestStop: false,
      topMatch: null,
      lookalikes: [],
      leadingFamily: null,
    };
  }

  const gap12 = top2 ? top1.score - top2.score : 99;
  const sameAmbiguousPair = Boolean(
    top1.animal.ambiguousGroup &&
    top2 &&
    top1.animal.ambiguousGroup === top2.animal.ambiguousGroup &&
    gap12 < 5
  );

  // Check if the single leader itself is an honest-caveat species (e.g. Quetzalcoatlus-like or Chuanqilong)
  const leaderIsCaveated = Boolean(top1.animal.ambiguousGroup);

  const leadingFamilyObj = FAMILY_GROUPS[top1.animal.familyGroup] || null;

  // Build up to 3 visual lookalikes: prioritize close-scoring runners-up + curated lookalikes
  const lookalikes = buildLookalikes(top1, ranked.slice(1, 8));

  // Determine honest specificity status
  let status = 'narrowing';
  let statusLabel = 'Current best match';
  let headline = top1.animal.name;
  let isAmbiguous = false;
  let isHonestStop = false;

  if (sameAmbiguousPair) {
    status = 'ambiguous_pair';
    statusLabel = 'Honest comparison (toy cannot split these)';
    headline = top1.animal.ambiguousLabel || `${top1.animal.name} / ${top2.animal.name}`;
    isAmbiguous = true;
    if (stepCount >= 3 && top1.score >= 8) {
      isHonestStop = true;
    }
  } else if (leaderIsCaveated && gap12 >= 2.5 && stepCount >= 3) {
    status = 'caveated_match';
    statusLabel = 'Likely group match (toy traits partly reconstructed)';
    headline = top1.animal.ambiguousLabel || `${top1.animal.commonName}`;
    isAmbiguous = true;
    if (stepCount >= 4 && gap12 >= 4) {
      isHonestStop = true;
    }
  } else if (top1.conflictedClues.length > 0 && gap12 < 3) {
    status = 'family_comparison';
    statusLabel = 'Mixed clues — ranked comparison';
    headline = leadingFamilyObj ? `${leadingFamilyObj.familyName}` : 'Close visual comparison';
    isAmbiguous = true;
  } else if (gap12 >= 4.5 && top1.score >= 10 && stepCount >= 3) {
    status = 'strong_match';
    statusLabel = 'Strong visual match';
    headline = top1.animal.name;
    isHonestStop = true;
  } else if (stepCount >= MAX_LEVELS) {
    status = gap12 >= 4 ? 'strong_match' : 'family_comparison';
    statusLabel = gap12 >= 4 ? 'Best visual match' : 'Ranked comparison (max depth reached)';
    headline = gap12 >= 4 ? top1.animal.name : (leadingFamilyObj ? `${leadingFamilyObj.familyName}` : top1.animal.name);
    isAmbiguous = gap12 < 4;
    isHonestStop = true;
  } else if (stepCount === 2) {
    status = 'early_lead';
    statusLabel = 'Early lead · updates with next tap';
    headline = top1.animal.name;
  } else {
    status = 'close_comparison';
    statusLabel = 'Leading match · compare lookalikes';
    headline = top1.animal.name;
  }

  return {
    shouldSurfaceMatch,
    status,
    statusLabel,
    headline,
    isAmbiguous,
    isHonestStop,
    topMatch: top1,
    runnerUp: top2 || null,
    thirdMatch: top3 || null,
    lookalikes,
    leadingFamily: leadingFamilyObj,
  };
}

function buildLookalikes(top1, runnerUps) {
  const result = [];
  const seen = new Set([top1.animal.id]);
  const curatedMap = new Map((top1.animal.lookalikes || []).map((l) => [l.id, l.clue]));

  // First include close-scoring runners-up so live scoring is reflected accurately
  for (const r of runnerUps) {
    if (result.length >= 3) break;
    if (seen.has(r.animal.id)) continue;
    // Include if score is reasonably close to leader OR it's a curated lookalike
    if (top1.score - r.score <= 8 || curatedMap.has(r.animal.id)) {
      seen.add(r.animal.id);
      result.push({
        animal: r.animal,
        score: r.score,
        fitPercent: r.fitPercent,
        clue: curatedMap.get(r.animal.id) || r.animal.keyClue,
      });
    }
  }

  // Fill remaining slots up to 3 from curated lookalikes so the user always sees useful contrasts
  for (const l of top1.animal.lookalikes || []) {
    if (result.length >= 3) break;
    if (seen.has(l.id)) continue;
    const animal = ANIMALS_BY_ID[l.id];
    if (!animal) continue;
    seen.add(l.id);
    result.push({
      animal,
      score: null,
      fitPercent: null,
      clue: l.clue,
    });
  }

  return result;
}

/**
 * Convenience helper to evaluate an entire session state at once.
 */
export function evaluateSession(mode, history) {
  const scoredResult = scoreAnimals(history);
  const assessment = assessMatchState(history, scoredResult);
  const nextQuestionId = getNextQuestionId(mode, history, scoredResult);

  return {
    mode,
    history,
    level: history.length + 1,
    scoredResult,
    assessment,
    nextQuestionId,
    nextQuestion: nextQuestionId ? QUESTIONS[nextQuestionId] : null,
  };
}
