'use client';

import React from 'react';
import { ALL_MOVES, OPPONENTS } from './lib/data';
import { requirementCoverage, typeMatchups } from './lib/strategy';
import { useBattleStore } from './useBattleStore';
import PokemonSprite from './components/PokemonSprite';

export default function OpponentSelect() {
  const setOpponent = useBattleStore((s) => s.setOpponent);

  return (
    <div className="posting-screen">
      <div className="posting-screen-header">
        <h3>Open roles</h3>
        <p className="muted">
          Each interviewer hires for one role. Their requirements are their weak spots: answer one
          with a project that proves it and the hit lands twice as hard.
        </p>
      </div>

      <div className="posting-list">
        {OPPONENTS.map((op) => {
          const { strong, weak } = typeMatchups(op);
          const coverage = requirementCoverage(ALL_MOVES, op);
          const provable = coverage.filter((entry) => entry.moves.length > 0).length;

          return (
            <article key={op.id} className="posting-card">
              <header className="posting-card-head">
                <PokemonSprite opponentId={op.id} alt={op.name} />
                <div>
                  <h4>{op.role ?? op.name}</h4>
                  <p className="posting-meta">
                    {op.team} · Interviewer {op.name} · Lv. {op.level} · {op.hp} HP
                  </p>
                </div>
              </header>

              {op.brief ? <p className="posting-brief">{op.brief}</p> : null}

              <div className="posting-section">
                <h5>Requirements</h5>
                <ul className="posting-reqs">
                  {coverage.map(({ requirement, moves }) => (
                    <li key={requirement} className={moves.length > 0 ? 'is-provable' : ''}>
                      <span>{requirement}</span>
                      <span className="posting-req-proof">
                        {moves.length > 0
                          ? `${moves.length} project${moves.length > 1 ? 's' : ''} prove it`
                          : 'Talking point only'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="posting-matchups">
                <div>
                  <dt>Hits twice as hard</dt>
                  <dd>{strong.length ? strong.join(', ') : 'Nothing'}</dd>
                </div>
                <div>
                  <dt>Barely lands</dt>
                  <dd>{weak.length ? weak.join(', ') : 'Nothing'}</dd>
                </div>
              </dl>

              <footer className="posting-card-foot">
                <span className="posting-meta">
                  {provable}/{coverage.length} requirements provable
                </span>
                <button className="primary-button" type="button" onClick={() => setOpponent(op)}>
                  Apply
                </button>
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}
