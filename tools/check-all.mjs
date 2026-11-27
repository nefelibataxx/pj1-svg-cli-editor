import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const stages=[['strict types',['tools/typecheck.mjs']],['CLI, plugin, loader and compatibility tests',['--test','--test-reporter=tap','test/*.test.ts']],['architecture',['tools/check-architecture.mjs']],['extension build',['tools/build-extension.mjs']],['extension parser tests',['--test','--test-reporter=tap','vscode-extension/test/*.test.cjs']]];
const results=[],logs=[];
for(const [name,args] of stages){const r=spawnSync(process.execPath,args,{encoding:'utf8',maxBuffer:5e6});const output=r.stdout+r.stderr;process.stdout.write(output);logs.push(`$ node ${args.join(' ')}\n${output}`);const count=output.match(/^# tests (\d+)$/m);results.push({name,command:['node',...args],status:r.status,tests:count?Number(count[1]):undefined});if(r.status!==0||r.error)break;}
fs.mkdirSync('docs/evidence',{recursive:true});fs.writeFileSync('docs/evidence/check-results.json',JSON.stringify({node:process.version,platform:process.platform,passed:results.length===stages.length&&results.every(r=>r.status===0),stages:results},null,2)+'\n');fs.writeFileSync('docs/evidence/check-output.txt',logs.join('\n'));
if(results.length!==stages.length||results.some(r=>r.status!==0))process.exitCode=1;
