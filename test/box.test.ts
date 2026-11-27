import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxProvider } from '../plugins/shape-box/BoxProvider.ts';
import { BoxAttributeHandler } from '../plugins/shape-box/BoxAttributeHandler.ts';
import { BoxTypeDecorator } from '../plugins/shape-box/BoxTypeDecorator.ts';
test('box provider, handler and decorator run independently of all other plugins',()=>{
  const p=new BoxProvider(), box=p.create('n',['120','100','160','60','开始']);
  assert.equal(box.kind,'box'); assert.equal(box.children[1].text,'开始'); assert.equal(box.children[1].attributes.y,'135');
  const h=new BoxAttributeHandler(); h.apply(box,'fill','red'); h.apply(box,'label','new');
  assert.equal(box.children[0].attributes.fill,'red'); assert.equal(box.children[1].text,'new'); assert.equal(new BoxTypeDecorator().decorate(box),'(box)');
  box.move(10,20); box.scale(2); assert.equal(box.children[0].attributes.x,'260');
  assert.equal(p.restore({tag:'g',id:'n',attributes:box.attributes,text:'',children:box.children}).children.length,2);
  assert.throws(()=>p.restore({tag:'g',id:'n',attributes:{},text:'',children:[]}),/invalid box structure/);
  assert.throws(()=>box.remove(box.children[0]),/cannot detach required box part/); assert.equal(box.ungroupable,false);
  assert.equal(box.clone().kind,'box'); assert.throws(()=>p.create('n',['0','0','-1','1','bad']));
});
