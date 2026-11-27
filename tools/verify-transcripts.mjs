import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
const project=process.cwd(),root=fs.mkdtempSync(path.join(os.tmpdir(),'pj1-transcripts-'));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:10e6}).trim();
let baseline='final';try{git('rev-parse','--verify',baseline);}catch{baseline='3f284f0abad0229a0918a50ee3f8e0beb0077af8';}
function materialize(ref,name){const dir=path.join(root,name);fs.mkdirSync(dir);for(const file of git('ls-tree','-r','--name-only',ref).split('\n').filter(f=>/^(src\/|plugins\/|vendor\/|package.json$|plugins.config.json$)/.test(f))){const target=path.join(dir,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,execFileSync('git',['show',`${ref}:${file}`],{maxBuffer:10e6}));}return dir;}
function run(entry,args,input,cwd){const r=spawnSync(process.execPath,[entry,...args],{input,cwd,encoding:'utf8',maxBuffer:2e6});if(r.error)throw r.error;return{stdout:r.stdout,stderr:r.stderr,status:r.status};}
const logs=path.join(project,'doc/transcript/expected');fs.mkdirSync(logs,{recursive:true});
const fixture=path.join(root,'fixed-directory');fs.mkdirSync(fixture);for(const d of ['assets','docs'])fs.mkdirSync(path.join(fixture,d));for(const f of ['.hidden','demo.svg','package.json'])fs.writeFileSync(path.join(fixture,f),'fixed\n');fs.copyFileSync('examples/other.svg',path.join(fixture,'other.svg'));
const input=name=>fs.readFileSync(`doc/transcript/${name}.txt`,'utf8');const entry=path.join(project,'src/main.ts'),config=path.join(project,'plugins.config.json'),reports=[];
try {
  const old=materialize(baseline,'phase1');const expected=run(path.join(old,'src/main.ts'),[],input('cli-1'),fixture);
  const current=run(entry,['--no-plugins'],input('cli-1'),fixture);assert.deepEqual(current,expected,'disabled plugins must preserve exact Phase 1 stdout, stderr and status');
  fs.writeFileSync(path.join(logs,'phase1.stdout.txt'),expected.stdout);fs.writeFileSync(path.join(logs,'phase1.stderr.txt'),expected.stderr);reports.push({case:'Phase1 compatibility',baseline,identical:true,status:expected.status});
  for(const name of ['cli-1','box','commands']) {
    const a=run(entry,[],input(name),fixture),b=run(entry,['--config',config],input(name),fixture);assert.deepEqual(a,b,`${name}: code/config output mismatch`);
    fs.writeFileSync(path.join(logs,name+'.stdout.txt'),a.stdout);fs.writeFileSync(path.join(logs,name+'.stderr.txt'),a.stderr);reports.push({case:name,identical:true,status:a.status});
  }
  const refs=['box-code','box-config'].map(n=>{for(const ref of [`refs/heads/demo/${n}`,`refs/remotes/origin/demo/${n}`]){try{git('rev-parse','--verify',ref);return ref;}catch{}}throw Error('missing demo branch '+n);});
  const aRoot=materialize(refs[0],'proof-a'),bRoot=materialize(refs[1],'proof-b');
  const a=run(path.join(aRoot,'src/main.ts'),[],input('box'),fixture),b=run(path.join(bRoot,'src/main.ts'),['--config',path.join(bRoot,'plugins.config.json')],input('box'),fixture);assert.deepEqual(a,b,'historical proof branches must execute identically');reports.push({case:'historical box proof branches',identical:true,status:a.status});
  fs.writeFileSync('docs/evidence/transcript-results.json',JSON.stringify(reports,null,2)+'\n');console.log('Exact Phase 1 compatibility, three dual-assembly sessions and historical box branches passed.');
}finally{fs.rmSync(root,{recursive:true,force:true});}
