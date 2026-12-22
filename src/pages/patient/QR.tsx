export function QR({ seed }: { seed: string }) {
  const n = 25;
  let h = 0;
  const cells: [number, number][] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      h = (h * 31 + seed.charCodeAt((x * n + y) % seed.length) + x * 7 + y * 13) >>> 0;
      const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      if (!finder && h % 3 === 0) cells.push([x, y]);
    }
  const F = (x: number, y: number) => (
    <g key={`${x}${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.5} fill="#1E1B4B" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={1} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.6} fill="#1E1B4B" />
    </g>
  );
  return (
    <svg className="qr" viewBox={`-1 -1 ${n + 2} ${n + 2}`} role="img" aria-label="QR code do Pix">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#1E1B4B" />
      ))}
      {F(0, 0)}
      {F(n - 7, 0)}
      {F(0, n - 7)}
    </svg>
  );
}
