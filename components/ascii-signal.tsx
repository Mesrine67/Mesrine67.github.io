const letters = [
  ["11111", "11000", "11000", "11110", "11000", "11000", "11000"],
  ["11011", "11011", "01110", "00100", "01110", "11011", "11011"],
  ["11011", "11111", "11111", "11011", "11011", "11011", "11011"],
  ["11110", "11011", "11011", "11110", "11000", "11000", "11000"],
];

const signal = Array.from({ length: 11 }, (_, y) => {
  const shape = y >= 2 && y < 9
    ? letters.map((letter) => letter[y - 2]).join("0")
    : "0".repeat(23);
  return Array.from({ length: 35 }, (_, x) => {
    const lit = shape[x - 6] === "1";
    const value = (x * 11 + y * 17 + x * y * 3) % 29;
    const glyphs = lit ? "#%+@*" : "  .   :    .  +";
    return { char: glyphs[value % glyphs.length], lit, accent: lit && x >= 18 };
  });
});

export function AsciiSignal() {
  return (
    <div className="ascii-screen" aria-hidden="true">
      <pre className="ascii-signal" data-ascii-signal="">
        {signal.map((row, y) => (
          <span className="ascii-row" key={y}>
            {row.map(({ char, lit, accent }, x) => (
              lit ? <span className={accent ? "ascii-accent" : "ascii-lit"} key={x}>{char}</span> : char
            ))}
          </span>
        ))}
      </pre>
    </div>
  );
}
