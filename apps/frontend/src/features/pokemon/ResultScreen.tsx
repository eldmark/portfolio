'use client';

import React from 'react';
import { ALL_MOVES } from './lib/data';
import { requirementCoverage, suggestedLoadout } from './lib/strategy';
import { useBattleStore } from './useBattleStore';

export default function ResultScreen() {
  const opponent = useBattleStore((s) => s.opponent);
  const result = useBattleStore((s) => s.result);
  const moves = useBattleStore((s) => s.equippedMoves);
  const turns = useBattleStore((s) => s.turns);
  const proofHits = useBattleStore((s) => s.proofHits);
  const marcoHp = useBattleStore((s) => s.marcoHp);
  const marcoMax = useBattleStore((s) => s.marcoMaxHp);
  const setOpponent = useBattleStore((s) => s.setOpponent);
  const resetBattle = useBattleStore((s) => s.resetBattle);

  const role = opponent?.role ?? 'the role';
  const coverage = requirementCoverage(moves, opponent);
  const proven = coverage.filter((entry) => entry.moves.length > 0);

  const retry = () => (opponent ? setOpponent(opponent) : resetBattle());

  if (result === 'win') {
    return (
      <div className="result-screen">
        <article className="offer-letter" aria-labelledby="offer-title">
          <header className="offer-letter-head">
            <p className="offer-letter-from">
              {opponent?.team ?? 'Hiring team'} · Interviewer {opponent?.name}
            </p>
            <h3 id="offer-title">Offer: {role}</h3>
          </header>

          <p className="offer-letter-body">
            Marco, after {turns} answers we would like you to join as {role}. You backed up{' '}
            {proven.length} of {coverage.length} requirements with shipped work.
          </p>

          <dl className="offer-terms">
            <div>
              <dt>Role</dt>
              <dd>{role}</dd>
            </div>
            <div>
              <dt>Level</dt>
              <dd>
                {opponent?.typeTag
                  ? opponent.typeTag.charAt(0) + opponent.typeTag.slice(1).toLowerCase()
                  : '—'}
              </dd>
            </div>
            <div>
              <dt>Answers</dt>
              <dd>{turns}</dd>
            </div>
            <div>
              <dt>Proof hits</dt>
              <dd>{proofHits}</dd>
            </div>
            <div>
              <dt>HP left</dt>
              <dd>
                {marcoHp}/{marcoMax}
              </dd>
            </div>
          </dl>

          {proven.length ? (
            <div className="offer-evidence">
              <h4>What convinced them</h4>
              <ul>
                {proven.map(({ requirement, moves: proof }) => (
                  <li key={requirement}>
                    <span>{requirement}</span>
                    <span className="muted">{proof.map((m) => m.name).join(', ')}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <footer className="offer-letter-foot">
            <button className="primary-button" type="button" onClick={resetBattle}>
              See other roles
            </button>
            <button className="secondary-button" type="button" onClick={retry}>
              Interview again
            </button>
          </footer>
        </article>
      </div>
    );
  }

  const gaps = coverage
    .filter((entry) => entry.moves.length === 0)
    .map((entry) => entry.requirement);
  const better = suggestedLoadout(ALL_MOVES, opponent).map((m) => m.name);

  return (
    <div className="result-screen">
      <article className="offer-letter is-declined" aria-labelledby="decline-title">
        <header className="offer-letter-head">
          <p className="offer-letter-from">
            {opponent?.team ?? 'Hiring team'} · Interviewer {opponent?.name}
          </p>
          <h3 id="decline-title">No offer for {role} this time</h3>
        </header>

        <div className="offer-evidence">
          <h4>How to win next time</h4>
          <ul>
            {gaps.length ? (
              <li>
                <span>Unproven requirements</span>
                <span className="muted">{gaps.join(', ')}</span>
              </li>
            ) : null}
            <li>
              <span>Strongest moveset here</span>
              <span className="muted">{better.join(', ')}</span>
            </li>
            <li>
              <span>Spend PP on the hardest hitters</span>
              <span className="muted">Total damage across your PP has to beat their HP</span>
            </li>
          </ul>
        </div>

        <footer className="offer-letter-foot">
          <button className="primary-button" type="button" onClick={retry}>
            Try again
          </button>
          <button className="secondary-button" type="button" onClick={resetBattle}>
            See other roles
          </button>
        </footer>
      </article>
    </div>
  );
}
