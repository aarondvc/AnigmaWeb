import { useId } from "react";

/*
 * Themed planets, one per project. All share one geometry so the zoom
 * transition can treat them identically:
 *   viewBox 0 0 120 120, planet disc centred at (60, 60) with r = 42.
 * The 18-unit margin leaves room for things that stick out (a cherry, a
 * map pin, a ring). Everything is vector, so a planet stays crisp when it
 * is scaled up to become the horizon in the surface view.
 */
export const PLANET_R = 42;
export const VIEW = 120;

const C = 60;

/** Sphere lighting shared by every planet: a highlight and a terminator. */
const Shading = ({ id }) => (
  <>
    <defs>
      <radialGradient id={`${id}-hi`} cx="0.34" cy="0.3" r="0.55">
        <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-lo`} cx="0.34" cy="0.3" r="0.9">
        <stop offset="0.45" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.62" />
      </radialGradient>
    </defs>
    <circle cx={C} cy={C} r={PLANET_R} fill={`url(#${id}-lo)`} />
    <circle cx={C} cy={C} r={PLANET_R} fill={`url(#${id}-hi)`} />
  </>
);

const Clip = ({ id }) => (
  <clipPath id={`${id}-clip`}>
    <circle cx={C} cy={C} r={PLANET_R} />
  </clipPath>
);

/* ---------------- Brickology: a planet built from bricks ---------------- */

const BRICK_COLORS = ["#E3000B", "#FFCD03", "#006CB7", "#00A650", "#F57D20", "#F2F2F2"];
const BRICK_W = 16;
const BRICK_H = 8;

const brickRows = (() => {
  const rows = [];
  for (let r = 0; r * BRICK_H < 2 * PLANET_R + BRICK_H; r++) {
    const y = C - PLANET_R + r * BRICK_H;
    const offset = r % 2 ? -BRICK_W / 2 : 0;
    const bricks = [];
    for (let c = 0; c * BRICK_W + offset < 2 * PLANET_R + BRICK_W; c++) {
      bricks.push({
        x: C - PLANET_R + offset + c * BRICK_W,
        color: BRICK_COLORS[(r * 3 + c * 7 + ((r * c) % 4)) % BRICK_COLORS.length],
      });
    }
    rows.push({ y, bricks });
  }
  return rows;
})();

// studs poking out of the top of the silhouette
const topStuds = [-128, -112, -96, -84, -68, -52].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return { x: C + Math.cos(a) * (PLANET_R + 1), y: C + Math.sin(a) * (PLANET_R + 1), rot: deg + 90 };
});

const BrickPlanet = ({ id }) => (
  <>
    <defs>
      <Clip id={id} />
    </defs>
    {topStuds.map((s, i) => (
      <rect
        key={i}
        x={s.x - 3.2}
        y={s.y - 2.6}
        width="6.4"
        height="3.6"
        rx="1"
        fill={BRICK_COLORS[i % 4]}
        stroke="#00000055"
        strokeWidth="0.5"
        transform={`rotate(${s.rot} ${s.x} ${s.y})`}
      />
    ))}
    <g clipPath={`url(#${id}-clip)`}>
      {brickRows.map((row) =>
        row.bricks.map((b) => (
          <g key={`${row.y}-${b.x}`}>
            <rect
              x={b.x + 0.35}
              y={row.y + 0.35}
              width={BRICK_W - 0.7}
              height={BRICK_H - 0.7}
              rx="0.8"
              fill={b.color}
            />
            {/* two studs, seen from above */}
            {[0.27, 0.73].map((f) => (
              <circle
                key={f}
                cx={b.x + BRICK_W * f}
                cy={row.y + BRICK_H / 2}
                r="2.1"
                fill="#ffffff"
                fillOpacity="0.28"
                stroke="#00000033"
                strokeWidth="0.4"
              />
            ))}
          </g>
        ))
      )}
    </g>
    <Shading id={id} />
  </>
);

/* ---------------- Cherry On Top: a frosted cake planet ---------------- */

const SPRINKLES = [
  [36, 34, 20, "#FFD23F"], [48, 27, -30, "#3BCEAC"], [62, 31, 60, "#FFFFFF"],
  [74, 26, -10, "#5B8CFF"], [84, 38, 35, "#FFD23F"], [42, 44, 80, "#5B8CFF"],
  [55, 40, -55, "#FFD23F"], [68, 44, 15, "#3BCEAC"], [80, 48, -70, "#FFFFFF"],
  [30, 50, -15, "#FFFFFF"], [90, 54, 50, "#5B8CFF"], [50, 52, 40, "#FFFFFF"],
];

const CakePlanet = ({ id }) => (
  <>
    <defs>
      <Clip id={id} />
      <radialGradient id={`${id}-cherry`} cx="0.35" cy="0.3" r="0.7">
        <stop offset="0" stopColor="#FF6B7D" />
        <stop offset="1" stopColor="#A3001B" />
      </radialGradient>
    </defs>
    <g clipPath={`url(#${id}-clip)`}>
      {/* sponge */}
      <rect x="0" y="0" width={VIEW} height={VIEW} fill="#7A4530" />
      {/* cream layers */}
      <rect x="0" y="74" width={VIEW} height="5" fill="#FFF1E0" />
      <rect x="0" y="89" width={VIEW} height="5" fill="#FFF1E0" />
      {/* pink frosting with drips */}
      <path
        d="M0 0 H120 V56 q-5 0 -6 6 t-6 4 q-3 -10 -8 -8 t-6 10 q-4 2 -6 -6 t-8 -4 q-3 12 -9 10 t-5 -10 q-4 -4 -8 2 t-7 6 q-4 -2 -5 -10 t-8 -2 q-2 8 -8 8 t-6 -8 V0 Z"
        fill="#FF8FB8"
      />
      {SPRINKLES.map(([x, y, r, c], i) => (
        <rect key={i} x={x - 2.4} y={y - 0.8} width="4.8" height="1.6" rx="0.8" fill={c} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
    <Shading id={id} />
    {/* whipped cream + the cherry on top */}
    <ellipse cx="60" cy="21" rx="9" ry="4.5" fill="#FFF8F0" />
    <path d="M61 9 C 62 2, 68 -1, 74 1" stroke="#3E7B27" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <circle cx="60" cy="13" r="7.5" fill={`url(#${id}-cherry)`} />
    <ellipse cx="57.5" cy="10.5" rx="2" ry="1.3" fill="#fff" fillOpacity="0.6" />
  </>
);

/* ---------------- Ride-Share: a planet wrapped in roads ---------------- */

const RoutePlanet = ({ id }) => (
  <>
    <defs>
      <Clip id={id} />
      <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8B6CFF" />
        <stop offset="1" stopColor="#4B2BC4" />
      </linearGradient>
    </defs>
    <g clipPath={`url(#${id}-clip)`}>
      <rect x="0" y="0" width={VIEW} height={VIEW} fill={`url(#${id}-sea)`} />
      {/* land */}
      <path d="M14 40 q16 -14 30 -4 t26 2 q10 10 -4 18 t-30 6 q-18 2 -22 -22 Z" fill="#A996FF" />
      <path d="M58 76 q14 -10 30 -2 t14 18 q-6 12 -24 10 t-20 -26 Z" fill="#A996FF" />
      {/* roads */}
      {[
        "M10 70 C 40 40, 70 90, 112 50",
        "M30 104 C 44 70, 60 60, 66 14",
      ].map((d) => (
        <g key={d}>
          <path d={d} stroke="#2A2340" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d={d} stroke="#FFD23F" strokeWidth="1" strokeDasharray="3 3" fill="none" />
        </g>
      ))}
    </g>
    <Shading id={id} />
    {/* map pin standing on the surface */}
    <path d="M82 30 c-7 0 -11 5 -11 10 c0 8 11 17 11 17 s11 -9 11 -17 c0 -5 -4 -10 -11 -10 Z" fill="#FF5A5F" stroke="#00000044" strokeWidth="0.6" />
    <circle cx="82" cy="40" r="3.6" fill="#fff" />
  </>
);

/* ------- Portfolio: a wireframe planet with a ring (it's this site) ------- */

const WirePlanet = ({ id }) => (
  <>
    <defs>
      <Clip id={id} />
      <radialGradient id={`${id}-core`} cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#173A80" />
        <stop offset="1" stopColor="#060E26" />
      </radialGradient>
    </defs>
    <g transform="rotate(-18 60 60)">
      {/* back half of the ring, behind the planet */}
      <path d="M4 60 A 56 13 0 0 1 116 60" stroke="#7B5CFF" strokeOpacity="0.75" strokeWidth="2.4" fill="none" />
    </g>
    <circle cx={C} cy={C} r={PLANET_R} fill={`url(#${id}-core)`} />
    <g clipPath={`url(#${id}-clip)`} stroke="#4FA8FF" strokeOpacity="0.7" strokeWidth="0.7" fill="none">
      {[10, 22, 32, 40].map((ry) => (
        <ellipse key={`lat${ry}`} cx={C} cy={C} rx={PLANET_R} ry={ry} />
      ))}
      {[12, 26, 38].map((rx) => (
        <ellipse key={`lon${rx}`} cx={C} cy={C} rx={rx} ry={PLANET_R} />
      ))}
      <line x1={C} y1={C - PLANET_R} x2={C} y2={C + PLANET_R} />
      <line x1={C - PLANET_R} y1={C} x2={C + PLANET_R} y2={C} />
    </g>
    <Shading id={id} />
    <g transform="rotate(-18 60 60)">
      {/* front half of the ring */}
      <path d="M116 60 A 56 13 0 0 1 4 60" stroke="#9D85FF" strokeWidth="2.4" fill="none" />
    </g>
  </>
);

/* ---- Goods Unite Us: money flowing from corporations to politicians ---- */

const FlowPlanet = ({ id }) => (
  <>
    <defs>
      <Clip id={id} />
      <linearGradient id={`${id}-ledger`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#C9DAFF" />
      </linearGradient>
    </defs>
    <circle cx={C} cy={C} r={PLANET_R} fill={`url(#${id}-ledger)`} />
    <g clipPath={`url(#${id}-clip)`} stroke="#2563EB" strokeOpacity="0.3" strokeWidth="0.8" fill="none">
      {[32, 46, 60, 74, 88].map((y) => (
        <line key={y} x1="0" y1={y} x2="120" y2={y} />
      ))}
    </g>
    <Shading id={id} />
    {/* corporations (towers) and politicians (domes) */}
    {[[34, 44, 14], [44, 40, 18], [78, 50, 12]].map(([x, y, h]) => (
      <g key={`t${x}`}>
        <rect x={x - 3} y={y - h} width="6" height={h} rx="1" fill="#fff" stroke="#1E40AF" strokeWidth="0.8" />
        <rect x={x - 3} y={y - h} width="6" height="2" fill="#3B82F6" />
      </g>
    ))}
    <g fill="#fff" stroke="#1E40AF" strokeWidth="0.8">
      <path d="M58 82 a7 7 0 0 1 14 0 Z" />
      <rect x="56" y="82" width="18" height="3" rx="1" />
    </g>
    {/* money arcs */}
    <g fill="none" stroke="#3B82F6" strokeWidth="1.6" strokeLinecap="round">
      <path d="M34 30 Q 50 6 65 74" />
      <path d="M44 22 Q 70 20 65 74" />
      <path d="M78 38 Q 86 60 70 74" />
    </g>
    <g fill="#93C5FD">
      <circle cx="52" cy="22" r="2" />
      <circle cx="80" cy="56" r="2" />
    </g>
  </>
);

/* ---- HP Sales: a circuit-board planet with a processor on top ---- */

const TRACES = [
  "M18 46 H40 L46 52 H62",
  "M22 70 H36 L42 64 H58",
  "M64 78 H80 L86 72 H104",
  "M70 56 H88 L94 50 H106",
  "M30 88 H50 L56 94 H74",
  "M60 34 V44",
];

const ChipPlanet = ({ id }) => (
  <>
    <defs>
      <Clip id={id} />
      <linearGradient id={`${id}-board`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0B4A8F" />
        <stop offset="1" stopColor="#061A3A" />
      </linearGradient>
    </defs>
    <circle cx={C} cy={C} r={PLANET_R} fill={`url(#${id}-board)`} />
    <g clipPath={`url(#${id}-clip)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {TRACES.map((d, i) => (
        <path key={d} d={d} stroke={i % 3 ? "#0096D6" : "#8FDDFF"} strokeWidth="1.4" />
      ))}
      <g fill="#8FDDFF" stroke="none">
        {[[18, 46], [62, 52], [22, 70], [58, 64], [104, 72], [106, 50], [30, 88], [74, 94]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" />
        ))}
      </g>
      <rect x="80" y="84" width="7" height="4" fill="#E03A3E" />
      <rect x="40" y="76" width="6" height="3.5" fill="#14213D" />
    </g>
    <Shading id={id} />
    {/* processor standing on the surface */}
    <g transform="translate(60 22)">
      {[-9, -4.5, 0, 4.5, 9].map((x) => (
        <g key={x} fill="#E8C26A">
          <rect x={x - 1} y="-15" width="2" height="4" />
          <rect x={x - 1} y="11" width="2" height="4" />
          <rect x="-15" y={x - 1} width="4" height="2" />
          <rect x="11" y={x - 1} width="4" height="2" />
        </g>
      ))}
      <rect x="-12" y="-12" width="24" height="24" rx="2.5" fill="#1B2333" stroke="#00000066" strokeWidth="0.6" />
      <rect x="-7.5" y="-7.5" width="15" height="15" rx="1.5" fill="#C9D3E0" />
      <rect x="-3.5" y="-3.5" width="7" height="7" rx="1" fill="#E03A3E" />
    </g>
  </>
);

const PLANETS = {
  chip: ChipPlanet,
  flow: FlowPlanet,
  brick: BrickPlanet,
  cake: CakePlanet,
  route: RoutePlanet,
  wire: WirePlanet,
};

/** Renders the planet for a project's `planet` key. */
export const Planet = ({ kind, className }) => {
  const id = useId().replace(/:/g, "");
  const Body = PLANETS[kind] ?? WirePlanet;
  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      className={className}
      aria-hidden
      focusable="false"
      overflow="visible"
    >
      <Body id={id} />
    </svg>
  );
};
