import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
const image = process.argv[2];
if (!image) throw new Error('Usage: npm run ocr -- /path/to/schedule.png');
const run = promisify(execFile);
try {
  const { stdout } = await run('tesseract', [resolve(image), 'stdout', '-l', 'jpn+eng'], { maxBuffer: 5_000_000 });
  process.stdout.write(stdout);
} catch {
  console.error('OCR requires Tesseract with Japanese and English language data.');
  process.exitCode = 1;
}
