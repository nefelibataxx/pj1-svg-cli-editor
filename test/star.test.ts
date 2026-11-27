import test from 'node:test';
import assert from 'node:assert/strict';
import { SvgDocument, Group } from '../src/api.ts';
import { ModifiedStar } from '../plugins/tree-star/ModifiedStar.ts';
test('modified-star owns its baseline, marks new nodes and ancestors, and clears at saved content',()=>{
  const star=new ModifiedStar(), document=new SvgDocument(); let saved=document.clone();
  assert.equal(star.decorate(undefined,{document,saved}),'');
  const group=new Group('g'),child=new Group('child'); group.insert(child);document.add(group);
  assert.equal(star.decorate(child,{document,saved}),'*'); assert.equal(star.decorate(group,{document,saved}),'*'); assert.equal(star.decorate(undefined,{document,saved}),'*');
  saved=document.clone(); assert.equal(star.decorate(child,{document,saved}),'');
  child.set('fill','red'); assert.equal(star.decorate(child,{document,saved}),'*'); assert.equal(star.decorate(group,{document,saved}),'*');
  const undone=saved.clone(); assert.equal(star.decorate(undone.find('child'),{document:undone,saved}),''); assert.equal(star.decorate(undefined,{document:undone,saved}),'');
  const independent=new ModifiedStar(); assert.equal(independent.decorate(child,{document,saved:document.clone()}),''); assert.equal(star.decorate(child,{document,saved}),'*');
});
