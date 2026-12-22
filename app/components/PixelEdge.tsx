// A pixel "dissolve" between two coloured bands: squares that thin out like a low-res fade.
function rand(i: number) {
  const x = Math.sin(i * 91.37 + 7.1) * 10000;
  return x - Math.floor(x);
}

export default function PixelEdge({ from, to, flip = false, seed = 1 }: { from: string; to: string; flip?: boolean; seed?: number }) {
  const cols = 64;
  const rows = 5;
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const keep = rand(seed * 1000 + r * cols + c) < 1 - (r + 0.5) / rows;
      if (keep) cells.push({ x: c, y: r });
    }
  }
  return (
    <svg
      className="pixel-edge"
      viewBox={`0 0 ${cols} ${rows}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ background: to, transform: flip ? "scaleY(-1)" : undefined }}
    >
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1.02" height="1.02" fill={from} />
      ))}
    </svg>
  );
}
