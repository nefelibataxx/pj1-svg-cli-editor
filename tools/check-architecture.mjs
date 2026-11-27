import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const allowed = { domain:['domain'], application:['application','domain','extensions'], extensions:['extensions','domain','application'], factory:['factory','domain','extensions'], presentation:['presentation','domain','extensions'], infrastructure:['infrastructure','application','domain','factory'], cli:['cli','application','extensions'] };
let count=0, edges=0;
for (const root of ['src','plugins']) {
  if (!fs.existsSync(root)) continue;
  for (const relative of fs.readdirSync(root,{recursive:true}).filter(n=>n.endsWith('.ts')&&!n.endsWith('.test.ts'))) {
    const file=path.join(root,relative), source=fs.readFileSync(file,'utf8'); count++;
    const classes=[...source.matchAll(/export\s+(?:default\s+)?(?:abstract\s+)?class\s+(\w+)/g)].map(m=>m[1]);
    assert.ok(classes.length<=1,`${file}: multiple classes`);
    if(classes.length && path.basename(file)!=='index.ts') assert.equal(path.basename(file,'.ts'),classes[0],`${file}: class/file mismatch`);
    const module=relative.split(/[\\/]/)[0];
    if(root==='src' && !['host','main.ts','api.ts'].includes(module)) {
      assert.doesNotMatch(source,/plugins\//,`${file}: kernel references plugins`);
      if(['domain','application','factory','presentation','extensions'].includes(module)) assert.doesNotMatch(source,/from\s+['"]node:|\bconsole\.|\bprocess\./,`${file}: inner IO`);
    }
    for(const m of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
      if(!m[1].startsWith('.')) continue;
      const resolved=path.normalize(path.join(path.dirname(file),m[1])).replaceAll('\\','/'); edges++;
      if(root==='plugins') {
        const packageRoot=path.join(root,module).replaceAll('\\','/');
        assert.ok(resolved==='src/api.ts'||resolved.startsWith(packageRoot+'/'),`${file}: plugin imports private kernel or another plugin: ${resolved}`);
      } else if(!['host','main.ts','api.ts'].includes(module)) {
        assert.ok(resolved.startsWith('src/')||module==='infrastructure',`${file}: outer dependency`);
        if(resolved.startsWith('src/')) assert.ok(allowed[module]?.includes(resolved.split('/')[1]),`${file}: forbidden dependency ${resolved}`);
      }
    }
  }
}
console.log(`Architecture OK: ${count} runtime TS files, ${edges} imports; private kernel/plugin and cross-plugin boundaries checked.`);
