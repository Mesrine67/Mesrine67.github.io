const marks = [
  [14, 23, "."], [23, 35, "+"], [61, 19, ":"], [74, 26, "+"],
  [85, 37, "."], [12, 57, ":"], [20, 67, "."], [77, 62, ":"],
  [85, 73, "+"], [29, 81, ":"], [41, 88, "."], [70, 83, "."],
] as const;

export function FxmpSignal() {
  return (
    <div className="signal-field" data-fxmp-signal="" aria-hidden="true">
      {marks.map(([x, y, glyph]) => (
        <span key={x} className="signal-mark" style={{ left: `${x}%`, top: `${y}%` }}>{glyph}</span>
      ))}
      <svg className="signal-reticle" viewBox="0 0 200 200" fill="none" focusable="false">
        <circle cx="100" cy="100" r="87" strokeDasharray="2 7" />
        <path d="M100 6v12m0 164v12M6 100h12m164 0h12" />
      </svg>
      {/* The browser-tab icon and the homepage share the same vector asset. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="signal-icon" src="/icon.svg" width="136" height="136" alt="" />
    </div>
  );
}
