import rushUrl from "./rush.mp3?inline";
import alarmUrl from "./timeout.mp3?inline";

let audio, samples;
export function enableSound() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ??= new Context();
    audio.resume().catch(() => {});
    samples ??= [rushUrl, alarmUrl].map(async url => {
      try {
        const response = await fetch(url);
        return await audio.decodeAudioData(await response.arrayBuffer());
      } catch { return null; }
    });
  } catch { /* El reloj también funciona sin sonido. */ }
}

export function beep() {
  if (audio?.state !== "running") return;
  const tone = audio.createOscillator(), gain = audio.createGain();
  tone.connect(gain).connect(audio.destination);
  tone.frequency.value = 750;
  gain.gain.value = 0.12;
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.24);
  tone.start();
  tone.stop(audio.currentTime + 0.25);
}

export function playClip(music) {
  const sources = [];
  let cancelled = false;
  samples?.[music ? 0 : 1].then(buffer => {
    if (cancelled || audio.state !== "running") return;
    if (!buffer) { if (!music) beep(); return; }
    const gain = audio.createGain();
    gain.gain.value = music ? 0.44 : 0.95;
    gain.connect(audio.destination);
    for (const offset of music ? [0] : [0, 0.73]) {
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = music;
      source.playbackRate.value = offset ? 0.76 : 1;
      source.connect(gain);
      source.start(audio.currentTime + offset);
      sources.push(source);
    }
  });
  return () => {
    cancelled = true;
    sources.forEach(source => source.stop());
  };
}
