import { memo } from "react";

import { MEDAL_LIMIT } from "./useMedals";

function Medal({ value }) {
  return (
    <span className="medal" aria-hidden="true">
      <svg viewBox="0 0 32 38" fill="none">
        <path
          d="M8 21 3 37l7-3 4 4 4-16M24 21l5 16-7-3-4 4-4-16"
          fill="#e83338"
        />
        <circle cx="16" cy="15" r="14.5" fill="#d99312" />
        <circle
          cx="16"
          cy="14"
          r="13"
          fill="#ffcd36"
          stroke="#ffed90"
          strokeWidth="2"
        />
      </svg>
      {value !== undefined && <b>{value}</b>}
    </span>
  );
}

export function PlayerScore({
  name,
  value,
  index,
  onTap,
  active,
  summary = false,
}) {
  return (
    <button
      type="button"
      className={summary ? "result-member" : "seat"}
      data-active={active}
      data-full={value === MEDAL_LIMIT}
      aria-label={`${name}, ${value} de ${MEDAL_LIMIT} medallas. Dos toques suman una. Tres quitan una.`}
      title={`${name} · ${value}/${MEDAL_LIMIT} · Dos toques para sumar, tres para quitar`}
      onClick={() => onTap(index)}
    >
      {!summary && <Medal value={value} key={value} />}
      <span className="player-label">{name}</span>
      {summary && (
        <span className="medal-slots" aria-hidden="true">
          {Array.from({ length: MEDAL_LIMIT }, (_, i) => (
            <span key={i} data-earned={i < value}>
              <Medal />
            </span>
          ))}
        </span>
      )}
    </button>
  );
}

export default memo(function Players({ players, active, scores, onTap }) {
  const split = Math.ceil(players.length / 2);
  return (
    <aside className="players" aria-label="Medallas de la partida">
      {[0, split].map((start) => (
        <div className="seats" key={start}>
          {players.slice(start, start + split).map((name, j) => {
            const i = start + j;
            return (
              <PlayerScore
                key={i}
                index={i}
                active={active === i}
                name={name}
                value={scores[i]}
                onTap={onTap}
              />
            );
          })}
        </div>
      ))}
    </aside>
  );
});
