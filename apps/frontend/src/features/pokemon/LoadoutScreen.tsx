'use client';

import React from 'react';
import { ALL_MOVES } from './lib/data';
import { useBattleStore } from './useBattleStore';
import type { Move } from './lib/types';
import { moveDamage, requirementCoverage, suggestedLoadout, typeMatchups } from './lib/strategy';

function typeClass(type: string) {
  return `type-${type.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export default function LoadoutScreen() {
  const setEquipped = useBattleStore((s) => s.setEquipped);
  const appendLog = useBattleStore((s) => s.appendLog);
  const opponent = useBattleStore((s) => s.opponent);

  const [selected, setSelected] = React.useState<Move[]>([]);

  function toggle(m: Move) {
    setSelected((curr) => {
      if (curr.find((c) => c.id === m.id)) return curr.filter((c) => c.id !== m.id);
      if (curr.length >= 4) return curr;
      return [...curr, { ...m }];
    });
  }

  const suggested = React.useMemo(() => suggestedLoadout(ALL_MOVES, opponent), [opponent]);
  const coverage = requirementCoverage(selected, opponent);
  const { strong, weak } = typeMatchups(opponent);

  function start() {
    setEquipped(selected);
    appendLog('Loadout selected. Reviewing interview guide…');
  }

  return (
    <div className="loadout-layout">
      <div className="loadout-main">
        <div className="loadout-header">
          <div>
            <h3>Select 4 moves</h3>
            {opponent ? (
              <p className="muted">
                Against {opponent.name} for {opponent.role ?? 'this role'}
              </p>
            ) : null}
          </div>
          <div className="loadout-count">
            <span>{selected.length}</span>/4 selected
          </div>
        </div>

        <div className="loadout-move-grid">
          {ALL_MOVES.map((m) => {
            const isSelected = selected.some((s) => s.id === m.id);
            const hit = moveDamage(m, opponent);
            return (
              <button
                key={m.id}
                type="button"
                className={`move-card ${typeClass(m.type)} ${isSelected ? 'selected' : ''}`}
                onClick={() => toggle(m)}
              >
                <div className="move-card-top">
                  <div className="move-card-name">{m.name}</div>
                  <div className="move-card-pill">{m.type}</div>
                </div>
                <div className="move-card-meta">PP {m.pp}</div>
                <div className="move-card-power">Power {m.power > 0 ? m.power : '—'}</div>
                <div
                  className={`move-card-hit ${hit.total >= 2 ? 'is-strong' : hit.total < 1 ? 'is-weak' : ''}`}
                >
                  <span>
                    ×{hit.total} · {hit.damage} dmg
                  </span>
                  {hit.proof ? <span>Proves {hit.proof}</span> : null}
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            className="start-battle-button"
            disabled={selected.length !== 4}
            onClick={start}
            type="button"
          >
            Review interview guide
          </button>
          <span className="loadout-hint">
            Pick exactly four moves. Click a selected move again to remove it.
          </span>
        </div>
      </div>

      <aside className="loadout-sidebar">
        <div className="sidebar-card">
          <h4 className="selected-moveset-title">Selected moveset</h4>
          {selected.length === 0 ? (
            <p className="sidebar-empty">No moves selected yet.</p>
          ) : (
            <div className="selected-list">
              {selected.map((move, index) => (
                <button
                  type="button"
                  key={move.id}
                  className={`selected-move ${typeClass(move.type)}`}
                  onClick={() => toggle(move)}
                >
                  <span className="selected-index">{index + 1}</span>
                  <span className="selected-type">{move.type}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-card sidebar-card-soft">
          <h4>How to beat {opponent?.name ?? 'them'}</h4>
          <ul className="strategy-list">
            {coverage.map(({ requirement, moves }) => (
              <li key={requirement} className={moves.length > 0 ? 'is-covered' : ''}>
                <span>{requirement}</span>
                <span className="strategy-state">
                  {moves.length > 0 ? 'Covered' : 'Not covered'}
                </span>
              </li>
            ))}
          </ul>
          <p className="sidebar-tip">
            {strong.length ? `${strong.join(', ')} moves hit twice as hard. ` : ''}
            {weak.length ? `${weak.join(', ')} barely land.` : ''}
          </p>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setSelected(suggested.map((m) => ({ ...m })))}
          >
            Use the strongest four
          </button>
        </div>
      </aside>
    </div>
  );
}
