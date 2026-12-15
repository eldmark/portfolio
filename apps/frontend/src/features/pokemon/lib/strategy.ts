import { ALL_MOVES, EFFECTIVENESS } from './data';
import type { Move, Opponent } from './types';

export function normalizeTag(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function typeMultiplier(move: Move, opponent: Opponent | null) {
  return (EFFECTIVENESS[opponent?.typeTag ?? 'JUNIOR'] ?? {})[move.type] ?? 1;
}

/** The interviewer requirement this move proves, if any. */
export function proofMatch(move: Move, opponent: Opponent | null) {
  const wanted = (opponent?.weaknesses ?? []).map((weakness) => ({
    weakness,
    key: normalizeTag(weakness),
  }));
  for (const tag of move.proofTags ?? []) {
    const hit = wanted.find((entry) => entry.key === normalizeTag(tag));
    if (hit) return hit.weakness;
  }
  return null;
}

export function moveDamage(move: Move, opponent: Opponent | null) {
  const eff = typeMultiplier(move, opponent);
  const proof = proofMatch(move, opponent);
  const total = eff * (proof ? 2 : 1);
  return { eff, proof, total, damage: Math.max(1, Math.round((move.power * total) / 12)) };
}

/** Total damage a move can deal over all its PP. */
export function moveBudget(move: Move, opponent: Opponent | null) {
  return moveDamage(move, opponent).damage * move.maxPp;
}

/** The four moves with the most total damage against this interviewer. */
export function suggestedLoadout(moves: Move[], opponent: Opponent | null, size = 4) {
  return [...moves]
    .sort((a, b) => moveBudget(b, opponent) - moveBudget(a, opponent))
    .slice(0, size);
}

/** Move types this interviewer takes double from, and the ones they shrug off. */
export function typeMatchups(opponent: Opponent | null) {
  const table = EFFECTIVENESS[opponent?.typeTag ?? 'JUNIOR'] ?? {};
  const usable = new Set(ALL_MOVES.map((move) => move.type));
  const entries = Object.entries(table).filter(([type]) => usable.has(type));
  return {
    strong: entries.filter(([, value]) => value >= 2).map(([type]) => type),
    weak: entries.filter(([, value]) => value <= 0.5).map(([type]) => type),
  };
}

/** Which of the interviewer's requirements the given moves can prove. */
export function requirementCoverage(moves: Move[], opponent: Opponent | null) {
  return (opponent?.weaknesses ?? []).map((requirement) => ({
    requirement,
    moves: moves.filter((move) => proofMatch(move, opponent) === requirement),
  }));
}
