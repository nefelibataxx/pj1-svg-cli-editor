import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const allowed = {
  domain: ['domain'], application: ['application', 'domain'],
  factory: ['factory', 'domain'], presentation: ['presentation', 'domain'],
  commands: ['commands', 'application', 'domain', 'factory', 'presentation'],
  infrastructure: ['infrastructure', 'application', 'domain', 'factory'],
  cli: ['cli', 'application', 'commands', 'factory'],
};
const files = fs.readdirSync('src', { recursive: true }).filter(name => name.endsWith('.ts'));
let edges = 0;
for (const name of files) {
  if (name === 'main.ts') continue;
  const source = fs.readFileSync(path.join('src', name), 'utf8');
  const module = name.split(/[\\/]/)[0];
  const classes = [...source.matchAll(/export\s+(?:abstract\s+)?class\s+(\w+)/g)].map(m => m[1]);
  assert.ok(classes.length <= 1, `${name}: multiple classes in one file`);
  if (classes.length) assert.equal(path.basename(name, '.ts'), classes[0], `${name}: class/file mismatch`);
  if (['domain', 'application', 'factory', 'presentation', 'commands'].includes(module)) assert.doesNotMatch(source, /from\s+['"]node:|\bconsole\.|\bprocess\./, `${name}: IO leaked into inner layer`);
  for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    const target = match[1];
    if (!target.startsWith('.')) continue;
    const resolved = path.normalize(path.join(path.dirname(name), target));
    if (resolved.startsWith('..')) { assert.equal(module, 'infrastructure', `${name}: external relative import`); continue; }
    const destination = resolved.split(/[\\/]/)[0];
    assert.ok(allowed[module]?.includes(destination), `${name}: forbidden ${module} -> ${destination}`); edges++;
  }
}
console.log(`Architecture OK: ${files.length} TypeScript files, ${edges} allowed module imports; class/file names and inner-layer IO isolation checked.`);
