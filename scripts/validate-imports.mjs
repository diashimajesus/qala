import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const exts = ['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx'];
const skip = new Set(['node_modules', '.next', '.git']);
const missing = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (exts.includes(path.extname(entry.name))) checkFile(full);
  }
}

function resolves(base) {
  const candidates = [base, ...exts.map(ext => base + ext), ...exts.map(ext => path.join(base, 'index' + ext))];
  return candidates.some(p => fs.existsSync(p));
}

function checkFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const patterns = [
    /from\s+['"](\.[^'"]+)['"]/g,
    /import\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g,
    /require\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(text))) {
      const spec = m[1];
      const base = path.resolve(path.dirname(file), spec);
      if (!resolves(base)) missing.push(`${path.relative(root, file)} -> ${spec}`);
    }
  }
}

walk(root);
if (missing.length) {
  console.error('Missing relative imports:\n' + missing.map(x => ' - ' + x).join('\n'));
  process.exit(1);
}
console.log('Relative imports OK');
