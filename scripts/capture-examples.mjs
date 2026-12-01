import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = JSON.parse(readFileSync(path.join(root, 'src/data/examples.json'), 'utf8'));
const outDir = path.join(root, 'src/assets/examples');
mkdirSync(outDir, { recursive: true });

const browser = process.env.CHROME_PATH
  || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const sizes = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 }
];

function pngSize(file) {
  const buffer = readFileSync(file);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bytes: statSync(file).size };
}

for (const example of examples) {
  for (const size of sizes) {
    const file = path.join(outDir, `${example.id}-${size.name}.png`);
    const cropTop = example.cropTop?.[size.name] ?? 0;
    const windowHeight = size.height + cropTop;
    const profile = mkdtempSync(path.join(tmpdir(), 'example-shot-'));
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--disable-extensions',
      '--force-device-scale-factor=1',
      '--force-prefers-reduced-motion',
      `--user-data-dir=${profile}`,
      `--window-size=${size.width},${windowHeight}`,
      '--virtual-time-budget=20000',
      `--screenshot=${file}`,
      example.url
    ];
    const result = spawnSync(browser, args, { stdio: 'inherit', timeout: 60000 });
    if (result.status !== 0) {
      console.error(`Failed to capture ${example.id} ${size.name} (exit ${result.status ?? 'none'})`);
      process.exit(result.status || 1);
    }
    if (cropTop > 0) {
      const raw = pngSize(file);
      if (raw.width < size.width || raw.height < size.height + cropTop) {
        console.error(`Screenshot ${file} is ${raw.width}x${raw.height}, need at least ${size.width}x${size.height + cropTop} before cropping ${cropTop}px`);
        process.exit(1);
      }
      const cropped = await sharp(file)
        .extract({ left: 0, top: cropTop, width: size.width, height: size.height })
        .png()
        .toBuffer();
      writeFileSync(file, cropped);
    }
    const info = pngSize(file);
    console.log(`${example.id} ${size.name}: ${info.width}x${info.height}, ${info.bytes} bytes${cropTop ? `, cropped ${cropTop}px` : ''}`);
    if (info.width < size.width - 20 || info.height < size.height - 20) {
      console.error(`Screenshot ${file} is ${info.width}x${info.height}, expected about ${size.width}x${size.height}`);
      process.exit(1);
    }
  }
}
