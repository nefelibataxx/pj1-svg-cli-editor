import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DirCommand } from '../plugins/dir/DirCommand.ts';
import { NodeDirectoryAccess } from '../plugins/dir/NodeDirectoryAccess.ts';
import type { DirectoryAccess, DirectoryEntry } from '../src/api.ts';
class FakeDirectory implements DirectoryAccess {
  readonly entries: readonly DirectoryEntry[]; readonly fail: boolean;
  constructor(entries: readonly DirectoryEntry[], fail=false) { this.entries=entries; this.fail=fail; }
  currentDirectory(): string { return '/fixed'; }
  read(): readonly DirectoryEntry[] { if(this.fail) throw new Error('denied'); return this.entries; }
}
test('dir independently sorts directories, files, hidden and special entries without mutating input', () => {
  const entries: DirectoryEntry[] = [{name:'z',kind:'file'},{name:'b',kind:'directory'},{name:'.hidden',kind:'file'},{name:'a',kind:'directory'},{name:'link',kind:'symlink'},{name:'.',kind:'directory'},{name:'..',kind:'directory'}];
  const before=JSON.stringify(entries), command=new DirCommand([],new FakeDirectory(entries));
  const expected=['[DIR]  a','[DIR]  b','[FILE]  .hidden','[FILE]  z','[LINK]  link'];
  assert.deepEqual(command.execute(),expected); assert.deepEqual(command.execute(),expected); assert.equal(JSON.stringify(entries),before);
  assert.deepEqual(new DirCommand([],new FakeDirectory([])).execute(),['(empty directory)']);
  assert.throws(()=>new DirCommand([],new FakeDirectory([],true)).execute(),/^Error: cannot read directory: \/fixed$/);
  assert.throws(()=>new DirCommand(['x'],new FakeDirectory([])).execute(),/expected 0/);
});
test('dir adapter reads real files, hidden files and immediate subdirectories only', () => {
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'pj1-dir-'));
  try { fs.mkdirSync(path.join(directory,'docs')); fs.writeFileSync(path.join(directory,'.hidden'),'x'); fs.writeFileSync(path.join(directory,'demo.svg'),'x'); fs.writeFileSync(path.join(directory,'docs','nested'),'x');
    const adapter=new NodeDirectoryAccess(); const access: DirectoryAccess={ currentDirectory:()=>directory,read:p=>adapter.read(p) };
    assert.deepEqual(new DirCommand([],access).execute(),['[DIR]  docs','[FILE]  .hidden','[FILE]  demo.svg']);
    assert.throws(()=>adapter.read(path.join(directory,'missing')));
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});
