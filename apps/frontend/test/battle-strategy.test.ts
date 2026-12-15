import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_MOVES, OPPONENTS } from '../src/features/pokemon/lib/data';
import {
  moveDamage,
  proofMatch,
  requirementCoverage,
  suggestedLoadout,
  typeMatchups,
} from '../src/features/pokemon/lib/strategy';

const byId = (id: string) => {
  const found = ALL_MOVES.find((move) => move.id === id);
  assert.ok(found, id);
  return found;
};
const alex = OPPONENTS.find((op) => op.id === 'alex')!;
const rafael = OPPONENTS.find((op) => op.id === 'rafael')!;

test('a move that proves a requirement doubles its damage', () => {
  const bodegas = byId('bodegas');
  assert.equal(proofMatch(bodegas, alex), 'REST APIs');
  const hit = moveDamage(bodegas, alex);
  // FULLSTACK is x2 against a junior, REST APIs proof is another x2
  assert.equal(hit.total, 4);
  assert.equal(hit.damage, Math.round((80 * 4) / 12));
});

test('a move without a type entry or proof deals its base damage, at least 1', () => {
  const teaching = byId('ta-algorithms');
  assert.equal(moveDamage(teaching, alex).damage, 1);
  assert.equal(proofMatch(teaching, alex), null);
});

test('requirement coverage lists the moves that prove each requirement', () => {
  const coverage = requirementCoverage(ALL_MOVES, rafael);
  assert.deepEqual(
    coverage.map((entry) => entry.requirement),
    ['Algorithms', 'Architecture', 'Teaching'],
  );
  assert.ok(coverage[0].moves.some((move) => move.id === 'lisp-interpreter'));
});

test('the suggested loadout is four moves sorted by total damage', () => {
  const picks = suggestedLoadout(ALL_MOVES, rafael);
  assert.equal(picks.length, 4);
  assert.equal(new Set(picks.map((move) => move.id)).size, 4);
  const budget = (id: string) => moveDamage(byId(id), rafael).damage * byId(id).maxPp;
  for (let i = 1; i < picks.length; i += 1) {
    assert.ok(budget(picks[i - 1].id) >= budget(picks[i].id));
  }
});

test('matchups only name types a move can actually have', () => {
  const usable = new Set(ALL_MOVES.map((move) => move.type));
  for (const op of OPPONENTS) {
    const { strong, weak } = typeMatchups(op);
    for (const type of [...strong, ...weak]) assert.ok(usable.has(type), type);
  }
  assert.ok(typeMatchups(rafael).strong.includes('ALGORITHMS'));
});
