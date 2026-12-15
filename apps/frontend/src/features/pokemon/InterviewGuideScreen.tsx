'use client';

import React from 'react';
import { useBattleStore } from './useBattleStore';
import { moveDamage, requirementCoverage } from './lib/strategy';

export default function InterviewGuideScreen() {
  const opponent = useBattleStore((s) => s.opponent);
  const moves = useBattleStore((s) => s.equippedMoves);
  const startBattle = useBattleStore((s) => s.startBattle);

  const matchedMoves = requirementCoverage(moves, opponent).map(
    ({ requirement, moves: matches }) => ({
      weakness: requirement,
      matches,
    }),
  );
  const opener = [...moves].sort(
    (a, b) => moveDamage(b, opponent).damage - moveDamage(a, opponent).damage,
  )[0];

  return (
    <div className="guide-layout">
      <section className="guide-hero-card">
        <h3>Prep notes for {opponent?.role ?? 'the interview'}</h3>
        <p className="guide-copy">
          Damage is power × type matchup × 2 when the project proves a requirement. Run out of PP
          before their HP hits zero and the interview is over.
        </p>

        {opener ? (
          <div className="guide-post-card">
            <p className="guide-post-title">Open with {opener.name}</p>
            <p className="guide-post-body">
              It hits for {moveDamage(opener, opponent).damage} per answer, the most in your moveset
              {moveDamage(opener, opponent).proof
                ? `, because it proves ${moveDamage(opener, opponent).proof}`
                : ''}
              .
            </p>
          </div>
        ) : null}
      </section>

      <section className="guide-panel-card">
        <div className="guide-panel-header">
          <h4>What {opponent?.name ?? 'they'} will ask about</h4>
          <span className="guide-badge">{moves.length} proof points ready</span>
        </div>

        <div className="guide-weakness-list">
          {matchedMoves.map(({ weakness, matches }) => (
            <article className="guide-weakness-card" key={weakness}>
              <div className="guide-weakness-top">
                <strong>{weakness}</strong>
                <span className={matches.length > 0 ? 'guide-match guide-match-on' : 'guide-match'}>
                  {matches.length > 0 ? 'double damage' : 'no direct match'}
                </span>
              </div>
              {matches.length > 0 ? (
                <div className="guide-match-list">
                  {matches.map((move) => (
                    <span key={move.id} className="guide-match-chip">
                      {move.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="guide-weakness-empty">
                  No exact proof tag in the selected moves. Keep this as a talking point.
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="guide-footer">
          <button className="primary-button" type="button" onClick={startBattle}>
            Start battle
          </button>
          <p className="guide-hint">Exact proof-tag matches multiply damage by 2.</p>
        </div>
      </section>
    </div>
  );
}
