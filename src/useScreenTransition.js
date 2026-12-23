import { useEffect, useRef, useState } from "react";

// Coordinate the four panels with the screen swap and the game clocks.
export default function useScreenTransition() {
  const [page, setPage] = useState("home");
  const [phase, setPhase] = useState(null);
  const pending = useRef(null);

  function swap({ destination, onSwap }) {
    onSwap?.();
    setPage(destination);
    window.scrollTo(0, 0);
  }

  function go(destination, onSwap, onReveal) {
    if (pending.current || destination === page) return;
    const change = { destination, onSwap, onReveal };
    if (
      document.hidden ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      swap(change);
      onReveal?.();
      return;
    }
    pending.current = change;
    setPhase("closing");
  }

  function advance() {
    const change = pending.current;
    if (!change) return;
    if (phase === "closing" && !change.covered) {
      change.covered = true;
      swap(change);
      setPhase("opening");
    } else if (phase === "opening") {
      pending.current = null;
      setPhase(null);
      change.onReveal?.();
    }
  }

  useEffect(() => {
    if (!phase) return;
    // Recover if the browser cancels the animation, e.g. when motion settings change.
    const fallback = setTimeout(advance, 550);
    return () => clearTimeout(fallback);
  }, [phase]);

  function onPanelEnd(event) {
    if (event.animationName === phase) advance();
  }

  return { page, go, phase, onPanelEnd };
}
