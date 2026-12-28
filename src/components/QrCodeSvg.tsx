import React from "react";
import QRCode from "qrcode";

interface QrCodeSvgProps {
  /** Valid target URL or structured verification payload to encode */
  value: string;
  /** Rendered width/height in pixels */
  size?: number;
  /** Accessible description for screen readers */
  label?: string;
  /** Error correction level (M or Q recommended for print + mobile camera) */
  level?: "L" | "M" | "Q" | "H";
}

/**
 * Generates a genuine ISO/IEC 18004 standards-compliant QR Code as crisp vector SVG
 * with a guaranteed 4-module white quiet zone and high-contrast black modules (#000000 on #FFFFFF).
 * Scannable by any standard smartphone camera or QR reader on screen and in print.
 */
export function QrCodeSvg({
  value,
  size = 128,
  label = "Kode QR Verifikasi Jati Motor Atelier (MOTOCRAFT)",
  level = "M",
}: QrCodeSvgProps) {
  const payload = value.trim() || "https://motocraft-bengkel-motor.vercel.app/verifikasi";
  const qr = QRCode.create(payload, { errorCorrectionLevel: level });
  const moduleCount = qr.modules.size;
  const quietZone = 4;
  const totalModules = moduleCount + quietZone * 2;

  const pathParts: string[] = [];
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.modules.get(row, col)) {
        const x = col + quietZone;
        const y = row + quietZone;
        pathParts.push(`M${x},${y}h1v1h-1z`);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${totalModules} ${totalModules}`}
      role="img"
      aria-label={`${label}: ${payload}`}
      shapeRendering="crispEdges"
      className="block bg-white select-none"
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <rect width={totalModules} height={totalModules} fill="#FFFFFF" />
      <path d={pathParts.join("")} fill="#000000" />
    </svg>
  );
}
