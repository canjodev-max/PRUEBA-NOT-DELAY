import { useAppUpdates } from "./useAppUpdates";
import { Holiday, Notdy } from "./Holiday";
import { enableSound, beep, playClip, finishChime } from "./sound";
import Die, { ROLL_MS, randomFace } from "./Die";
import useMedals from "./useMedals";
import Players, { PlayerScore } from "./Players";
import useScreenTransition from "./useScreenTransition";
import SplashScreen from "./SplashScreen";
import { useEffect, useState, useMemo } from "react";
import Manual from "./components/ManualEyVos";

import title from "./ey-vos.svg?raw";
import publisher from "./not-delay.svg?raw";
const svgUrl = (data) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
const gameTitle = svgUrl(title);
const publisherMark = svgUrl(publisher);
const levels = [
  ["Fácil", 20, 120],
  ["Normal", 15, 120],
  ["Difícil", 10, 90],
];
const CHATLING_ID = "6463239591";
const random = (n) => Math.floor(Math.random() * n);
const minPasses = 5;
const maxPasses = 12;
const lightningInterval = () => minPasses + random(maxPasses - minPasses + 1);
const clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
function openChatling() {
  window.chtlConfig = { chatbotId: CHATLING_ID, chatIconVisible: false };
  if (!document.getElementById("chtl-script")) {
    const s = document.createElement("script");
    s.async = true;
    s.id = "chtl-script";
    s.dataset.id = CHATLING_ID;
    s.type = "text/javascript";
    s.src = "https://chatling.ai/js/embed.js";
    document.head.appendChild(s);
  }
  let tries = 0;
  const waitAndOpen = () => {
    if (window.Chatling?.open) window.Chatling.open();
    else if (tries++ < 60) setTimeout(waitAndOpen, 150);
  };
  waitAndOpen();
}
function AiTab() {
  return (
    <button
      type="button"
      onClick={openChatling}
      aria-label="Abrir Notdy"
      title="Notdy"
      className="notdy"
    >
      <Notdy />
    </button>
  );
}
function Announcement({ kind, name }) {
  const lost = kind === "lost";
  return (
    <div className={lost ? "announcement lost" : "announcement lightning"} role="status">
      <div>
        {lost ? (
          <svg
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="24" cy="26" r="17" />
            <path d="M20 3h8m-4 0v6m12 5 4-4M24 17v9l6 4" />
          </svg>
        ) : (
          <svg viewBox="0 0 56 66" fill="currentColor" aria-hidden="true">
            <path d="M33 0 2 39h20l-5 27 37-43H32z" />
          </svg>
        )}
        {lost ? (
          <>
            <span>{name}</span>
            <strong>Perdió</strong>
          </>
        ) : (
          <>
            <span>{kind === "lightningEnd" ? "¡Fin del" : "Ronda"}</span>
            <strong>{kind === "lightningEnd" ? "relámpago!" : "Relámpago"}</strong>
          </>
        )}
      </div>
    </div>
  );
}

function Home({ go, loading }) {
  return (
    <section className="home" inert={loading}>
      <h1 className="logo">
        <img src={gameTitle} alt="¡Ey, vos! Te vas a divertir" />
      </h1>
      <div className="menu-actions">
        <button className="primary" onClick={() => go("setup")}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M5 4a2 2 0 0 1 3-1.73l13 8a2 2 0 0 1 0 3.46l-13 8A2 2 0 0 1 5 20Z"
            />
          </svg>
          Jugar
        </button>
        <button onClick={() => go("manual")}>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinejoin="round"
          >
            <path d="M2 4q5-2 10 1 5-3 10-1v16q-5-2-10 1-5-3-10-1ZM12 5v16" />
          </svg>
          Manual
        </button>
      </div>
    </section>
  );
}
function playerNames(inputs) {
  const used = new Set();
  return inputs.map((input, i) => {
    const base = input.trim() || `Jugador ${i + 1}`;
    let display = base;
    let suffix = 2;
    while (used.has(display.toLowerCase())) display = `${base} (${suffix++})`;
    used.add(display.toLowerCase());
    return display;
  });
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const { page, go, phase, onPanelEnd } = useScreenTransition();
  useAppUpdates(page === "home" && !phase);
  const [count, setCount] = useState(2),
    [names, setNames] = useState(Array(6).fill("")),
    [level, setLevel] = useState(1);
  const [index, turn] = useState(0),
    [face, show] = useState(1),
    [left, setLeft] = useState(0),
    [total, setTotal] = useState(0);
  const { scores, tapMedal, resetMedals } = useMedals();
  const [round, setRound] = useState(1);
  const [notice, announce] = useState(null);
  const [flash, setFlash] = useState(0);
  const [passesLeft, setPassesLeft] = useState(null);
  const fastSeconds = 15;
  function endRound() {
    go("end", () => setFlash(0));
  }
  const players = useMemo(
      () => playerNames(names.slice(0, count)),
      [names, count],
    ),
    name = players[index];
  const [, seconds, duration] = levels[level],
    next = (index + 1) % count;
  function startGame() {
    if (phase) return;
    roll(random(count), () => {
      setPassesLeft(lightningInterval());
      resetMedals(count);
      setRound(1);
    });
    void enableSound();
  }
  function roll(start, onSwap, { lightning = false } = {}) {
    go("roll", () => {
      onSwap?.();
      if (!lightning) setFlash(0);
      turn(start);
      show(randomFace(lightning ? face : null));
      setTotal(duration * 1000);
      setLeft(5000);
    });
  }
  function endCategory() {
    roll(index);
  }
  function pass() {
    if (phase || notice) return;
    if (flash === 1) {
      announce("lightningEnd");
      finishChime();
      return;
    }
    turn(next);
    if (flash) {
      setFlash(flash - 1);
      setLeft(fastSeconds * 1000);
    } else if (passesLeft === 1) {
      setPassesLeft(lightningInterval());
      setFlash(count);
      announce("lightning");
      beep();
    } else {
      setPassesLeft(passesLeft - 1);
      setLeft(seconds * 1000);
    }
  }
  useEffect(() => {
    if (phase || notice) return;
    if (page === "roll") {
      const timer = setTimeout(() => go("ready"), ROLL_MS);
      return () => clearTimeout(timer);
    }
    if (page !== "ready" && page !== "play") return;
    let last = performance.now();
    const interval = setInterval(() => {
      const now = performance.now(),
        delta = now - last;
      last = now;
      setLeft((v) => Math.max(0, v - delta));
      if (page === "play" && !flash) setTotal((v) => Math.max(0, v - delta));
    }, 40);
    return () => clearInterval(interval);
  }, [page, index, flash, phase, notice]);
  useEffect(() => {
    if (phase || notice) return;
    if (page === "ready" && !left) {
      go("play", () => setLeft((flash ? fastSeconds : seconds) * 1000), beep);
    }
    if (page === "play") {
      if (!left) {
        if (flash) return pass();
        announce("lost");
      } else if (!total) {
        beep();
        endCategory();
      }
    }
  }, [left, total, page, phase, notice, flash, index]);

  const remaining = Math.ceil(left / 1000);
  useEffect(() => {
    if (!phase && !notice && (page === "ready" || page === "play") &&
        remaining > 0 && remaining <= 5) beep();
  }, [remaining, page, phase, notice]);

  const playingMusic = page === "play" && flash > 0 && !phase && (!notice || notice === "lightning");
  useEffect(() => {
    if (playingMusic) return playClip(true);
    if (notice === "lost") return playClip(false);
  }, [playingMusic, notice === "lost"]);
  useEffect(() => {
    if (!notice || page !== "play" || phase) return;
    const handle = setTimeout(() => {
      announce(null);
      if (notice === "lost") endRound();
      if (notice === "lightning") roll(index, null, { lightning: true });
      if (notice === "lightningEnd") go("lightningScore", () => setFlash(0));
    }, 2100);
    return () => clearTimeout(handle);
  }, [notice, page, phase]);
  useEffect(() => {
    function hide() {
      if (document.hidden && page === "play" && !phase && !notice) go("pause");
    }
    hide();
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [page, phase, notice]);
  const back = (
    <button type="button" className="back" onClick={() => go("home")}>
      ← Inicio
    </button>
  );
  return (
    <main
      data-view={page}
      data-motion={phase}
      data-notice={notice}
      data-flash={flash > 0 || undefined}
      inert={!!phase}
    >
      {page === "home" && <Holiday />}
      <div className="packaging" aria-hidden="true">
        <i />
        <i />
        <i />
        <i onAnimationEnd={onPanelEnd} />
        {page === "home" && (
          <div className="publisher">
            <img src={publisherMark} alt="" />
            <svg className="santa-hat" viewBox="0 0 90 58" aria-hidden="true">
              <path fill="#ee1831" d="M5 43Q13 5 43 3Q68 1 79 30L56 22L59 42Z" />
              <path fill="#b70f26" d="M58 41L44 38Q52 27 50 15Q64 19 78 30L56 23Z" />
              <path fill="#ff6870" d="M14 33Q21 12 40 9Q25 16 21 32Z" />
              <g fill="white" stroke="#d6e5ed" strokeWidth="2">
                <rect x="2" y="36" width="61" height="17" rx="8.5" />
                <circle cx="77" cy="31" r="11" />
              </g>
            </svg>
          </div>
        )}
      </div>
      {notice && <Announcement key={notice} kind={notice} name={name} />}
      {loading && <SplashScreen onFinish={setLoading} />}
      {page === "home" ? (
        <Home go={go} loading={loading} />
      ) : page === "manual" ? (
        <article>
          {back}
          <h1>Manual</h1>
          <p>
            En modo normal tenés 15 segundos por turno y 2 minutos por
            categoría. La ronda relámpago aparece al azar entre {minPasses} y {maxPasses} pases normales. Los pases se acumulan al cambiar de categoría. Tras el anuncio, el dado elige una categoría distinta. Después de la cuenta regresiva, cada jugador tiene 15 segundos. El reloj de categoría se pausa durante esa vuelta. Tocá el reloj para pasar el turno. Si se agota tu tiempo en modo normal, perdés y termina la ronda.
            La siguiente empieza a tu derecha. En el relámpago, el tiempo agotado pasa el turno sin castigo.
            Al completar la vuelta se abre el marcador. Anotá las medallas si corresponde y tocá Siguiente categoría para tirar el dado. La partida continúa con el
            jugador en pantalla. Tocá dos veces seguidas el nombre de un jugador
            para sumarle una medalla o tres veces para quitarle una. Cada
            jugador puede acumular hasta tres medallas por partida. También
            podés ajustar el marcador en Fin de ronda.
          </p>
          <Manual minPasses={minPasses} maxPasses={maxPasses} />
        </article>
      ) : page === "setup" ? (
        <section className="setup" aria-label="Nueva partida">
          {back}
          <h1>Nueva partida</h1>
          <div className="row">
            Jugadores{" "}
            <div>
              <button
                type="button"
                aria-label="Quitar jugador"
                disabled={count === 2}
                onClick={() => setCount(count - 1)}
              >
                −
              </button>
              <output>{count}</output>
              <button
                type="button"
                aria-label="Agregar jugador"
                disabled={count === 6}
                onClick={() => setCount(count + 1)}
              >
                +
              </button>
            </div>
          </div>
          <fieldset>
            <legend>Dificultad</legend>
            <div className="options">
              {levels.map(([label, t, d], i) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={level === i}
                  onClick={() => setLevel(i)}
                >
                  {label}
                  <small>
                    {t} s · {clock(d)}
                  </small>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Nombres</legend>
            <div className="names">
              {players.map((_, i) => (
                <label key={i}>
                  {i + 1}
                  <input
                    aria-label={"Jugador " + (i + 1)}
                    placeholder={"Jugador " + (i + 1)}
                    maxLength={18}
                    enterKeyHint={i === count - 1 ? "go" : "next"}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" || e.nativeEvent.isComposing)
                        return;
                      e.preventDefault();
                      if (i === count - 1) startGame();
                      else
                        e.currentTarget
                          .closest(".names")
                          .querySelectorAll("input")
                          [i + 1].focus();
                    }}
                    value={names[i]}
                    onChange={(e) =>
                      setNames(
                        names.map((n, j) => (j === i ? e.target.value : n)),
                      )
                    }
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className="primary" onClick={startGame}>
            Empezar →
          </button>
        </section>
      ) : page === "roll" || page === "ready" ? (
        <section className="stage" aria-live="polite">
          <h2>{page === "roll" ? "Tirando el dado…" : "Categoría " + face}</h2>
          <Die
            face={face}
            rolling={page === "roll"}
            waiting={phase === "opening"}
          />
          {page === "ready" && (
            <>
              <h2>Empieza</h2>
              <h1>{name}</h1>
              <strong>{Math.max(1, Math.ceil(left / 1000))}</strong>
            </>
          )}
        </section>
      ) : page === "end" || page === "lightningScore" ? (
        <section className="panel">
          <h1>{page === "lightningScore" ? "Fin del relámpago" : `Fin de ronda ${round}`}</h1>
          <p>Dos toques suman una medalla. Tres quitan una.</p>
          {players.map((name, i) => (
            <PlayerScore
              key={i}
              name={name}
              value={scores[i]}
              index={i}
              onTap={tapMedal}
              summary
            />
          ))}
          <button
            className="primary"
            onClick={
              page === "lightningScore"
                ? endCategory
                : () => roll(next, () => setRound(round + 1))
            }
          >
            {page === "lightningScore" ? "Siguiente categoría" : "Siguiente ronda"}
          </button>
          {back}
        </section>
      ) : (
        <div className="table-play" inert={!!notice}>
          {!flash && (
            <Players
              players={players}
              scores={scores}
              active={index}
              onTap={tapMedal}
            />
          )}
          <section className="stage">
            <div className="status">
              <Die face={face} small />
              <span>Categoría {face}</span>
              <b>{clock(Math.ceil(total / 1000))}</b>
            </div>
            <h2>
              {page === "pause" ? (
                "En pausa"
              ) : flash ? (
                <>
                  <svg
                    viewBox="0 0 56 66"
                    fill="currentColor"
                    width="14"
                    aria-hidden="true"
                  >
                    <path d="M33 0 2 39h20l-5 27 37-43H32z" />
                  </svg>{" "}
                  Relámpago
                </>
              ) : (
                "Turno de"
              )}
            </h2>
            <h1>{name}</h1>
            <button
              className="timer"
              aria-label="Pasar turno"
              disabled={page === "pause"}
              onClick={pass}
              style={{
                "--progress":
                  left / ((flash ? fastSeconds : seconds) * 10) + "%",
              }}
            >
              <span>{Math.ceil(left / 1000)}</span>
            </button>
            <div className="controls">
              <button onClick={() => { if (page === "pause") enableSound(); go(page === "pause" ? "play" : "pause"); }}>
                {page === "pause" ? "Reanudar" : "Pausa"}
              </button>
              {!flash && (
                <>
                  <button onClick={endRound}>Fin de ronda</button>
                  <button onClick={endCategory}>Fin de categoría</button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
      {(page === "play" || page === "pause") && !notice && <AiTab />}
    </main>
  );
}
