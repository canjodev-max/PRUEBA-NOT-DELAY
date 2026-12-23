import { useState, useRef, useCallback, useEffect } from "react";

export const MEDAL_LIMIT = 3;
const TAP_GAP = 350;

export default function useMedals() {
  const [scores, setScores] = useState([]);
  const pending = useRef(new Map());
  const clearPending = useCallback(() => {
    for (const gesture of pending.current.values()) clearTimeout(gesture.timer);
    pending.current.clear();
  }, []);
  useEffect(() => clearPending, [clearPending]);

  function resetMedals(count) {
    clearPending();
    setScores(Array(count).fill(0));
  }

  const tapMedal = useCallback((player) => {
    function change(by) {
      setScores((previous) =>
        previous.map((value, i) =>
          i === player ? Math.max(0, Math.min(MEDAL_LIMIT, value + by)) : value,
        ),
      );
    }
    // Wait for a possible third tap before awarding a medal. Each player
    // has an independent gesture, even if the round summary opens meanwhile.
    const previous = pending.current.get(player);
    if (previous) clearTimeout(previous.timer);
    if (previous?.taps === 2) {
      pending.current.delete(player);
      change(-1);
      return;
    }
    const taps = previous ? 2 : 1;
    const timer = setTimeout(() => {
      pending.current.delete(player);
      if (taps === 2) change(1);
    }, TAP_GAP);
    pending.current.set(player, { taps, timer });
  }, []);
  return { scores, tapMedal, resetMedals };
}
