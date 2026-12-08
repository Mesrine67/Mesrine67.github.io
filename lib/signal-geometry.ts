export type Point = readonly [number, number];

function stroke(from: Point, to: Point, width: number): readonly Point[] {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const nx = (-dy / length) * width * 0.5;
  const ny = (dx / length) * width * 0.5;

  return [
    [from[0] + nx, from[1] + ny],
    [from[0] - nx, from[1] - ny],
    [to[0] - nx, to[1] - ny],
    [to[0] + nx, to[1] + ny],
  ];
}

// Two continuous diagonal bars form an unmistakable X and stay readable in motion.
export const mark: readonly (readonly Point[])[] = [
  stroke([-0.82, 0.82], [0.82, -0.82], 0.29),
  stroke([0.82, 0.82], [-0.82, -0.82], 0.29),
];
