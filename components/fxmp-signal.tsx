const shades = ".:+*#@";
const width = 90;
const height = 37;

// Sample two diagonals, an offset silhouette and two elliptical signal trails.
function mark(x: number, y: number) {
  return Math.abs(x + y * .92) < .20 ||
    (Math.abs(x - y * .92) < .21 && Math.abs(y) > .27);
}

const rows = Array.from({ length: height }, (_, row) => {
  const segments: { color: string; value: string }[] = [];
  for (let col = 0; col < width; col++) {
    const x = (col - (width - 1) / 2) / 21;
    const y = (row - (height - 1) / 2) / 12;
    const grain = (col * 11 + row * 17 + col * row * 3) % 31;
    const u = x + y * .19;
    const v = y - x * .10;
    const face = Math.abs(v) <= .96 && Math.abs(u) <= 1.03 && mark(u, v);
    const depth = Math.abs(v - .14) <= .96 && Math.abs(u - .16) <= 1.03 && mark(u - .16, v - .14);
    const orbit = Math.abs((x / 1.79) ** 2 + ((y - x * .24) / .64) ** 2 - 1) < .082 ||
      Math.abs((x / 1.62) ** 2 + ((y + x * .35) / .98) ** 2 - 1) < .065;
    const color = face ? "face" : depth ? "depth" : "trace";
    const value = face ? shades[2 + ((grain + Math.floor((1 - v) * 2)) % 4)] :
      depth ? shades[grain % 3] : orbit ? shades[grain % 2] : grain === 1 ? "." : " ";
    const last = segments.at(-1);
    if (last?.color === color) last.value += value;
    else segments.push({ color, value });
  }
  return segments;
});

export function FxmpSignal() {
  return (
    <div className="signal-field" data-fxmp-signal="" aria-hidden="true">
      <pre className="signal-ascii" data-ascii-scene="">
        {rows.map((segments, row) => (
          <span className="signal-line" key={row}>
            {segments.map(({ color, value }, i) => <span className={`signal-${color}`} key={i}>{value}</span>)}
          </span>
        ))}
      </pre>
      <span className="signal-caption">FXMP / SIGNAL</span>
    </div>
  );
}
