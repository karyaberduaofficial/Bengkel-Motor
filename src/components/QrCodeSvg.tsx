import React from "react";

function simpleHashBytes(seed: string): number[] {
  const out: number[] = [];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = 0; i < 64; i++) {
    h ^= i * 31 + 17;
    h = Math.imul(h, 16777619);
    out.push((h >>> 0) & 255);
  }
  return out;
}

export function QrCodeSvg({
  value,
  size = 120,
  label = "Kode QR Verifikasi MOTOCRAFT",
}: {
  value: string;
  size?: number;
  label?: string;
}) {
  const n = 21;
  const grid: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        grid[r0 + r][c0 + c] =
          r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)
            ? 1
            : -1;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  for (let i = 8; i < n - 8; i++) {
    grid[6][i] = i % 2 === 0 ? 1 : -1;
    grid[i][6] = i % 2 === 0 ? 1 : -1;
  }

  const bytes = simpleHashBytes(value);
  let idx = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 0) {
        if ((r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8)) continue;
        const bit = (bytes[(idx >> 3) % bytes.length] >> (idx & 7)) & 1;
        grid[r][c] = bit ? 1 : -1;
        idx++;
      }
    }
  }

  const cell = size / (n + 2);
  const rects: React.ReactNode[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 1) {
        rects.push(
          <rect
            key={`${r}-${c}`}
            x={(c + 1) * cell}
            y={(r + 1) * cell}
            width={cell + 0.15}
            height={cell + 0.15}
            fill="#101216"
          />
        );
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`${label}: ${value}`}
      className="rounded-md bg-white"
    >
      <rect width={size} height={size} rx="6" fill="#FFFFFF" />
      {rects}
    </svg>
  );
}
