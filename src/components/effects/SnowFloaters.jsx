/**
 * Pixel-art winter decoration. Sprites are drawn from character grids as crisp
 * SVG rects (no image files), then used both as the drifting background layer
 * and as small icons on the login card.
 *   - PixelSnowflake:  a six-armed snowflake in one of three tones
 *   - PixelSnowman:    a snowman in a top hat and red scarf
 *   - PixelPine:       a snow-dusted pine tree
 *   - SnowFloaters:    background layer of drifting snowflakes (movement is a CSS
 *     animation, see .snow-floaters in styles/base.css)
 *   - Local helpers (only used in this file): FLAKE_TONES, FLAKE_GRID, FLAKE_SMALL_GRID,
 *     DOT_GRID, SNOWMAN_GRID, PINE_COLORS, buildPine, outline, PixelSprite, KINDS, ITEMS,
 *     Sprite
 *
 * Appears in the following files:
 *   - SnowFloaters: features/auth/Login.jsx, components/layout/AppLayout.jsx
 *   - PixelSnowflake: features/auth/Login.jsx
 *   - PixelSnowman: features/auth/Login.jsx
 *   - PixelPine: features/auth/Login.jsx
 */

// w = the flake itself
const FLAKE_TONES = {
  white: { w: "#ffffff" },
  ice: { w: "#bfe6ff" },
  blue: { w: "#4a8fc4" },
};

const FLAKE_GRID = [
  "w...w...w",
  ".w..w..w.",
  "..w.w.w..",
  "...www...",
  "wwwwwwwww",
  "...www...",
  "..w.w.w..",
  ".w..w..w.",
  "w...w...w",
];

const FLAKE_SMALL_GRID = [
  ".w.",
  "www",
  ".w.",
];

const DOT_GRID = ["ww", "ww"];

// k = outline, w = snow, s = shaded snow, o = carrot, c = coal, r = scarf, g = stick arm,
// n = hat, b = hat band
const SNOWMAN_ROWS = [
  "...nnnnn...",
  "...nnnnn...",
  "...nbbbn...",
  ".nnnnnnnnn.",
  "..kkkkkkk..",
  ".kwwwwwwwk.",
  ".kwcwwwcwk.",
  ".kwwwoowwk.",
  ".kwwcwcwwk.",
  "..kwwwwwk..",
  ".krrrrrrrk.",
  "g.kwwwwwk.g",
  ".gkwwcwwkg.",
  "..kwwwwwk..",
  ".kwwwcwwwk.",
  ".kwwwwwwwk.",
  ".kwwwcwwwk.",
  "..kwwwwwk..",
  "...kkkkk...",
];

// The right-most snow pixel of each row is shaded, which gives the snowman a round look.
const SNOWMAN_GRID = SNOWMAN_ROWS.map((row) => {
  const i = row.lastIndexOf("w");
  return i < 0 ? row : row.slice(0, i) + "s" + row.slice(i + 1);
});
const SNOWMAN_COLORS = {
  k: "#16324f",
  w: "#f6fbff",
  s: "#bcd8ec",
  o: "#f08a2a",
  c: "#2b2b33",
  r: "#c8323f",
  g: "#8a5a2b",
  n: "#243b5a",
  b: "#c8323f",
};

const PINE_COLORS = { k: "#0c2a1f", g: "#2a7a5e", l: "#3fa07c", d: "#1b5a45", w: "#ffffff", t: "#6a4326" };

// Wraps every filled pixel of a grid in a one-pixel outline.
function outline(rows, ch = "k") {
  const w = rows[0].length + 2;
  const padded = [".".repeat(w), ...rows.map((r) => "." + r + "."), ".".repeat(w)];
  return padded.map((row, y) =>
    [...row]
      .map((c, x) => {
        if (c !== ".") return c;
        const near = [padded[y - 1]?.[x], padded[y + 1]?.[x], row[x - 1], row[x + 1]];
        return near.some((n) => n && n !== ".") ? ch : ".";
      })
      .join("")
  );
}

// Four tiers of branches; the top row of each tier carries a cap of snow.
function buildPine() {
  const tiers = 4;
  const maxHalf = tiers + 1;
  const width = maxHalf * 2 + 1;
  const rows = [];
  for (let t = 0; t < tiers; t++) {
    for (let r = 0; r < 3; r++) {
      const half = t + r;
      let row = "";
      for (let x = 0; x < width; x++) {
        const dx = x - maxHalf;
        if (Math.abs(dx) > half) row += ".";
        else if (r === 0 && !(t === 0 && dx === 0)) row += "w";
        else row += dx < 0 ? "l" : dx > 0 ? "d" : "g";
      }
      rows.push(row);
    }
  }
  const trunk = ".".repeat(maxHalf - 1) + "tt" + ".".repeat(maxHalf - 1);
  rows.push(trunk.slice(0, width), trunk.slice(0, width));
  return outline(rows);
}

const PINE_GRID = buildPine();

// Renders a character grid as crisp SVG rects, merging runs along each row.
function PixelSprite({ grid, colors, size, className }) {
  const rects = [];
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let end = x;
      while (end + 1 < row.length && row[end + 1] === ch) end++;
      if (ch !== ".") {
        rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x + 1} height={1} fill={colors[ch]} />);
      }
      x = end + 1;
    }
  });
  const width = grid[0].length;
  const height = grid.length;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size * height) / width}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}

export function PixelSnowflake({ tone = "white", size = 32 }) {
  return <PixelSprite grid={FLAKE_GRID} colors={FLAKE_TONES[tone]} size={size} />;
}

export function PixelSnowman({ size = 40 }) {
  return <PixelSprite grid={SNOWMAN_GRID} colors={SNOWMAN_COLORS} size={size} />;
}

export function PixelPine({ size = 40 }) {
  return <PixelSprite grid={PINE_GRID} colors={PINE_COLORS} size={size} />;
}

// What the background layer cycles through: mostly small flakes with a few big ones.
const KINDS = ["flake", "dot", "dot", "small", "dot", "flake", "dot", "small", "dot", "flake", "dot", "dot", "small", "dot"];
const FLAKE_COLOR_NAMES = ["white", "ice", "white"];

const ITEMS = Array.from({ length: 42 }, (_, i) => ({
  kind: KINDS[i % KINDS.length],
  tone: FLAKE_COLOR_NAMES[i % FLAKE_COLOR_NAMES.length],
  left: (i * 23.7 + 3) % 97,
  size: 16 + ((i * 7) % 18),
  duration: 16 + ((i * 3) % 14),
  delay: -((i * 3.1) % 28),
  reverse: i % 2 === 1,
}));

function Sprite({ item }) {
  switch (item.kind) {
    case "dot":
      return <PixelSprite grid={DOT_GRID} colors={FLAKE_TONES.white} size={item.size * 0.28} />;
    case "small":
      return <PixelSprite grid={FLAKE_SMALL_GRID} colors={FLAKE_TONES[item.tone]} size={item.size * 0.5} />;
    default:
      return <PixelSnowflake tone={item.tone} size={item.size} />;
  }
}

export function SnowFloaters() {
  return (
    <div className="snow-floaters" aria-hidden="true">
      {ITEMS.map((item, i) => (
        <span
          key={i}
          className={`${item.kind}${item.reverse ? " reverse" : ""}`}
          style={{
            left: `${item.left}%`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          <Sprite item={item} />
        </span>
      ))}
    </div>
  );
}
