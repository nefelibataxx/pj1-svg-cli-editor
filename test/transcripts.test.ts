import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
test('git baseline, dual assembly and historical plugin proofs execute byte-identical sessions',()=>{
  for(const script of ['tools/verify-ocp.mjs','tools/verify-transcripts.mjs']) { const r=spawnSync(process.execPath,[script],{encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout); }
});
