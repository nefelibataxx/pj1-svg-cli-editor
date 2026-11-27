import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
export function proofRef(name) { for(const ref of [`refs/heads/demo/${name}`,`refs/remotes/origin/demo/${name}`]) { try {git('rev-parse','--verify',ref);return ref;}catch{} } throw Error(`missing proof branch: demo/${name}`); }
const report=[];
for(const mode of ['code','config']) {
  const ref=proofRef('box-'+mode), parent=git('rev-parse',ref+'^');
  for(const p of ['src/domain','src/extensions','plugins/builtin-shapes','plugins/builtin-commands','plugins/stats','plugins/dir']) assert.ok(git('ls-tree',ref,'--',p),`proof path must exist: ${p}`);
  const changes=git('diff','--name-status','--no-renames',parent,ref).split('\n');
  for(const change of changes) { const [status,p]=change.split('\t');const allowed=p.startsWith('plugins/shape-box/')&&status==='A'||p==='test/box.test.ts'||p===(mode==='code'?'src/host/codePlugins.ts':'plugins.config.json');assert.ok(allowed,`${mode}: forbidden change ${change}`); }
  const invariant=git('diff',parent,ref,'--','src/domain','src/application','src/extensions','src/factory','src/infrastructure','src/presentation','src/cli','plugins/builtin-shapes','plugins/builtin-commands','plugins/stats','plugins/dir',':(exclude)plugins/shape-box');
  assert.equal(invariant,'');report.push({mode,ref,commit:git('rev-parse',ref),parent,changes,invariant:'empty'});
}
fs.mkdirSync('docs/evidence',{recursive:true});fs.writeFileSync('docs/evidence/ocp-proof.json',JSON.stringify(report,null,2)+'\n');console.log('Both box OCP proof commits passed.');
