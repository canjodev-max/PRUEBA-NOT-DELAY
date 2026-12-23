import { useEffect, useState } from "react";
import "./splash.css";

const blades = ["blue", "green", "yellow", "red", "white"];

export default function SplashScreen({ onFinish }) {
  const [reduce] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    // Reveal the menu behind the blades as they open again.
    const midpoint = setTimeout(() => setClosed(true), 1750);
    const end = setTimeout(() => onFinish(false), reduce ? 1200 : 3500);
    return () => {
      clearTimeout(midpoint);
      clearTimeout(end);
    };
  }, [reduce, onFinish]);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      style={{ background: closed ? "transparent" : "white" }}
      aria-label="Cargando Not Delay"
      role="status"
    >
      <div
        className={"shutter-overlay " + (reduce ? "is-reduced" : "is-active")}
        aria-hidden="true"
      >
        {blades.map((color, i) => (
          <div
            key={color}
            className="blade-slot"
            style={{ "--i": i, zIndex: i + 1 }}
          >
            <div className={"blade blade--" + color} />
          </div>
        ))}
        <div className="shutter-logo">
          <div className="font-black leading-[0.82] tracking-tight text-4xl sm:text-5xl md:text-6xl lg:text-7xl">
            <div>not</div>
            <div>
              delay<span className="text-[#E60012]">.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
