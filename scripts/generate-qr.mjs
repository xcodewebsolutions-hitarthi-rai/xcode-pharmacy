/**
 * Generates print-ready PNG QR codes for every demo store and counter.
 * Each PNG is 600x600 px (~5 cm at 300 DPI) with a clear white margin (quiet zone >= 4 modules).
 *
 * Usage:
 *   npm run generate:qr
 *   node scripts/generate-qr.mjs --base-url https://your-demo.vercel.app
 */

import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const args = process.argv.slice(2);
const baseUrlIdx = args.indexOf('--base-url');
const rawBaseUrl =
  (baseUrlIdx !== -1 && args[baseUrlIdx + 1]) ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://xcode-pharmacy-demo.vercel.app';

const baseUrl = rawBaseUrl.replace(/\/+$/, '');
const outputDir = path.join(process.cwd(), 'public', 'qr');
fs.mkdirSync(outputDir, { recursive: true });

// Keep in sync with src/data/stores.ts shortCodes
const qrTargets = [
  { code: 'SHNT01', filename: 'shanti-medical-store.png', label: 'Shanti Medical Store (Lucknow)' },
  { code: 'GNGA02', filename: 'ganga-medical-store.png', label: 'Ganga Medical Store (Kanpur)' },
  { code: 'SNJV03', filename: 'sanjeevani-hospital-opd.png', label: 'Sanjeevani Hospital — Counter 1 OPD' },
  { code: 'SNJV04', filename: 'sanjeevani-hospital-ipd.png', label: 'Sanjeevani Hospital — Counter 2 IPD' },
];

for (const target of qrTargets) {
  const url = `${baseUrl}/q/${target.code}`;
  const filePath = path.join(outputDir, target.filename);
  await QRCode.toFile(filePath, url, {
    type: 'png',
    width: 600, // 5 cm at 300 DPI (exceeds 3 cm brief requirement)
    margin: 4, // Clear white quiet zone around the QR
    errorCorrectionLevel: 'M',
    color: {
      dark: '#111827',
      light: '#FFFFFF',
    },
  });
  console.log(`QR saved: ${filePath} -> ${url} (${target.label})`);
}
