import { useLayoutEffect, useRef } from "react";

export const ROLL_MS = 2150;
const TAU = 2 * Math.PI;
const dots = ["", "4", "08", "048", "0268", "02468", "023568"];
// Local axes of each face. Opposite faces always add up to seven.
const orientations = [null, [0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]];
export function randomFace(exclude = null) {
  const sides = exclude === null ? 6 : 5;
  let value;
  if (globalThis.crypto?.getRandomValues) {
    const sample = new Uint8Array(1);
    const limit = 256 - (256 % sides);
    do {
      crypto.getRandomValues(sample);
    } while (sample[0] >= limit);
    value = 1 + (sample[0] % sides);
  } else {
    value = 1 + Math.floor(Math.random() * sides);
  }
  return exclude !== null && value >= exclude ? value + 1 : value;
}
function rotate([x, y, z], ax, ay, az = 0) {
  const c = Math.cos,
    s = Math.sin;
  const v = y * c(ax) - z * s(ax),
    w = y * s(ax) + z * c(ax);
  const u = x * c(ay) + w * s(ay);
  return [u * c(az) - v * s(az), u * s(az) + v * c(az), w * c(ay) - x * s(ay)];
}
function facePoint(n, x, y, z) {
  const [rx, ry] = orientations[n];
  return rotate([x, y, z], (rx * TAU) / 4, (ry * TAU) / 4);
}
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const ring = Array.from({ length: 32 }, (_, i) => [
  Math.cos((i * TAU) / 32),
  Math.sin((i * TAU) / 32),
]);

function paint(ctx, result, t, direction, rolling = true) {
  const [tx, ty] = orientations[result];
  const spin = (1 - t) ** 1.45;
  const hop = (start, end, height) => {
    const u = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return 4 * height * u * (1 - u);
  };
  const lift = hop(0, 0.55, 0.56) + hop(0.55, 0.82, 0.16) + hop(0.82, 1, 0.045);
  const transform = (p) =>
    rotate(
      rotate(p, (-tx * TAU) / 4, (-ty * TAU) / 4),
      -spin * TAU * 1.85,
      direction * spin * TAU * 2.35,
      -direction * spin * TAU * 0.65,
    );
  const project = ([x, y, z]) => [(x * 8) / (9 - z), (y * 8) / (9 - z)];
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  const size = ctx.canvas.width / (rolling ? 4.4 : 3.9);
  ctx.translate(
    ctx.canvas.width / 2 + size * 0.29 * spin * direction,
    ctx.canvas.height / 2 + (rolling ? 0.53 : 0.13) * size,
  );
  ctx.scale(size, size);
  ctx.save();
  ctx.translate(0, 1.12);
  ctx.scale(1.34 + lift, 0.21 + lift * 0.17);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadow.addColorStop(0, "rgba(19,33,71," + (0.34 - 0.32 * lift) + ")");
  shadow.addColorStop(1, "rgba(19,33,71,0)");
  ctx.fillStyle = shadow;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  const depth = 0.82;
  const faces = [];
  for (let n = 1; n <= 6; n++) {
    const normal = transform(facePoint(n, 0, 0, 1));
    if (normal[2] < 1 / 9) continue;
    const at = (x, y, z = 1) => project(transform(facePoint(n, x, y, z)));
    faces.push({
      n,
      normal,
      at,
      outline: corners.map(([x, y]) => at(depth * x, depth * y, depth)),
    });
  }
  faces.sort((a, b) => a.normal[2] - b.normal[2]);
  // Keep the lowest rounded edge on the floor between parabolic bounces.
  const lowest =
    Math.max(...faces.flatMap((f) => f.outline.map((point) => point[1]))) +
    0.1975;
  ctx.translate(0, 1 - lowest - lift);
  function polygon(points) {
    ctx.beginPath();
    points.forEach(([x, y], i) =>
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y),
    );
    ctx.closePath();
  }
  ctx.lineJoin = "round";
  for (const { outline } of faces) {
    polygon(outline);
    ctx.lineWidth = 0.395;
    ctx.strokeStyle = "#8394b4";
    ctx.stroke();
    ctx.fillStyle = "#adbbd2";
    ctx.fill();
  }
  for (const {
    n,
    normal: [nx, ny, nz],
    at,
    outline,
  } of faces) {
    const light = Math.max(0, -nx * 0.32 - ny * 0.46 + nz * 0.86);
    const base = 172 + light * 94;
    const shade = (offset) =>
      "rgb(" +
      [base + offset, base + 5 + offset, base + 19 + offset].join(",") +
      ")";
    const gradient = ctx.createLinearGradient(-0.54, -1, 0.54, 1);
    gradient.addColorStop(0, shade(13));
    gradient.addColorStop(0.67, shade(-2));
    gradient.addColorStop(1, shade(-21));
    ctx.fillStyle = ctx.strokeStyle = gradient;
    polygon(outline);
    ctx.lineWidth = 0.342;
    ctx.stroke();
    ctx.fill();
    for (const cell of dots[n]) {
      const x = ((cell % 3) - 1) * 0.56,
        y = (Math.floor(cell / 3) - 1) * 0.56;
      const r = n === 1 ? 0.244 : 0.173;
      polygon(ring.map(([dx, dy]) => at(x + r * dx, y + r * dy)));
      const dot = ctx.createLinearGradient(...at(x, y - r), ...at(x, y + r));
      dot.addColorStop(0, n === 1 ? "#990e1a" : "#0b1536");
      dot.addColorStop(0.36, n === 1 ? "#eb232d" : "#172449");
      dot.addColorStop(1, n === 1 ? "#fb5255" : "#35446a");
      ctx.lineWidth = 0.018;
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.stroke();
      ctx.fillStyle = dot;
      ctx.fill();
    }
  }
  ctx.restore();
}

export default function Die({
  face,
  rolling = false,
  waiting = false,
  small = false,
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (small) return;
    const ctx = ref.current.getContext("2d");
    if (!ctx) return;
    if (
      !rolling ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      paint(ctx, face, 1, 1, rolling);
      return;
    }
    const dir = face % 2 ? 1 : -1;
    paint(ctx, face, 0, dir);
    if (waiting) return;
    const start = performance.now();
    let id;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / (ROLL_MS - 400)));
      paint(ctx, face, t, dir);
      if (t < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [face, rolling, waiting, small]);
  if (small)
    return (
      <div
        className="die"
        data-face={face}
        role="img"
        aria-label={"Dado " + face}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ opacity: dots[face].includes(i) ? 1 : 0 }} />
        ))}
      </div>
    );
  return (
    <canvas
      className="cube"
      width="720"
      height="720"
      ref={ref}
      role="img"
      aria-label={rolling ? "Dado girando" : "Dado " + face}
    />
  );
}
