'use client';

import React from 'react';
import { useBattleStore } from './useBattleStore';
import HPBar from './components/HPBar';
import MoveGrid from './components/MoveGrid';
import BattleLog from './components/BattleLog';
import PokemonSprite from './components/PokemonSprite';
import PlayerSprite from './components/PlayerSprite';
import { moveDamage } from './lib/strategy';

export default function BattleScreen() {
  const opponent = useBattleStore((s) => s.opponent);
  const opponentHp = useBattleStore((s) => s.opponentHp);
  const opponentMax = useBattleStore((s) => s.opponentMaxHp);
  const marcoHp = useBattleStore((s) => s.marcoHp);
  const marcoMax = useBattleStore((s) => s.marcoMaxHp);
  const moves = useBattleStore((s) => s.equippedMoves);
  const log = useBattleStore((s) => s.log);
  const turns = useBattleStore((s) => s.turns);
  const proofHits = useBattleStore((s) => s.proofHits);
  const result = useBattleStore((s) => s.result);
  const appendLog = useBattleStore((s) => s.appendLog);
  const applyDamageToOpponent = useBattleStore((s) => s.applyDamageToOpponent);
  const applyDamageToMarco = useBattleStore((s) => s.applyDamageToMarco);
  const consumeMovePp = useBattleStore((s) => s.consumeMovePp);
  const recordTurn = useBattleStore((s) => s.recordTurn);
  const endBattle = useBattleStore((s) => s.endBattle);
  const resetBattle = useBattleStore((s) => s.resetBattle);

  const battleEnded = result !== null;
  const ppLeft = moves.reduce((sum, move) => sum + move.pp, 0);
  const damageLeft = moves.reduce(
    (sum, move) => sum + moveDamage(move, opponent).damage * move.pp,
    0,
  );
  const outOfReach = damageLeft < opponentHp;

  function onUse(idx: number) {
    if (battleEnded) return;
    const move = moves[idx];
    if (!move || move.pp <= 0) return;

    const { eff, proof, damage } = moveDamage(move, opponent);
    consumeMovePp(move.id);
    recordTurn(proof !== null);
    appendLog(
      `Marco used ${move.name}: ${damage} dmg (×${eff}${proof ? `, ×2 proves ${proof}` : ''})`,
    );
    applyDamageToOpponent(damage);

    if (useBattleStore.getState().result) return;

    setTimeout(() => {
      const state = useBattleStore.getState();
      if (!opponent || state.result) return;

      const oppDamage = Math.max(1, Math.round(Math.random() * 6 + 1));
      appendLog(`${opponent.name} hits Marco for ${oppDamage} dmg`);
      applyDamageToMarco(oppDamage);

      const after = useBattleStore.getState();
      if (!after.result && after.equippedMoves.every((m) => m.pp <= 0)) {
        appendLog('Marco ran out of answers');
        endBattle('loss');
      }
    }, 600);
  }

  return (
    <div className="battle-screen">
      <section className="battle-arena-card">
        <div className="battle-actors">
          <article className="battle-actor battle-actor-enemy">
            <div className="battle-actor-header">
              <div className="battle-actor-identity">
                <PokemonSprite opponentId={opponent?.id ?? 'alex'} alt={opponent?.name} />
                <div>
                  <h3>{opponent?.name ?? 'Opponent'}</h3>
                  <p className="battle-actor-subtitle">
                    Lv. {opponent?.level ?? '??'} · {opponent?.role ?? 'Interviewer'}
                  </p>
                </div>
              </div>
              <div className="battle-actor-hp">
                <div className="battle-actor-hp-label">
                  <span>HP</span>
                  <strong>
                    {opponentHp}/{opponentMax}
                  </strong>
                </div>
                <HPBar value={opponentHp} max={opponentMax} />
              </div>
            </div>
          </article>

          <div className="battle-vs-card">
            <span>VS</span>
          </div>

          <article className="battle-actor battle-actor-player">
            <div className="battle-actor-header">
              <div className="battle-actor-identity">
                <PlayerSprite alt="Marco" />
                <div>
                  <h3>Marco</h3>
                  <p className="battle-actor-subtitle">Candidate</p>
                </div>
              </div>
              <div className="battle-actor-hp">
                <div className="battle-actor-hp-label">
                  <span>HP</span>
                  <strong>
                    {marcoHp}/{marcoMax}
                  </strong>
                </div>
                <HPBar value={marcoHp} max={marcoMax} />
              </div>
            </div>
          </article>
        </div>

        <dl className="battle-scoreboard">
          <div>
            <dt>Turn</dt>
            <dd>{turns}</dd>
          </div>
          <div>
            <dt>Proof hits</dt>
            <dd>{proofHits}</dd>
          </div>
          <div>
            <dt>PP left</dt>
            <dd>{ppLeft}</dd>
          </div>
          <div className={outOfReach ? 'is-warning' : ''}>
            <dt>Damage left</dt>
            <dd>
              {damageLeft} / {opponentHp} needed
            </dd>
          </div>
        </dl>
      </section>

      <div className="battle-controls-grid">
        <div className="battle-actions-card">
          <div className="battle-actions-header">
            <h4>Choose an answer</h4>
            <span className="battle-actions-hint">
              {outOfReach
                ? 'Not enough PP left to win. Spend it on the hardest hitters.'
                : 'Proof matches deal double damage'}
            </span>
          </div>
          <MoveGrid moves={moves} onUse={onUse} disabled={battleEnded} opponent={opponent} />
        </div>
        <div className="battle-log-card">
          <BattleLog entries={log} />
        </div>
      </div>

      <div className="battle-footer">
        <button className="secondary-button" type="button" onClick={resetBattle}>
          Quit battle
        </button>
      </div>
    </div>
  );
}
