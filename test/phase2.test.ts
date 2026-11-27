import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRuntime } from '../src/host/createRuntime.ts';
import { ExtensionRegistry } from '../src/extensions/ExtensionRegistry.ts';
import { PluginRegistrar } from '../src/host/PluginRegistrar.ts';
import { PluginLoader } from '../src/host/PluginLoader.ts';
import { Command, Group, SvgDocument, type ShapeProvider, type ShapeInput, type AttributeHandler, type Shape, type DirectoryAccess, type DirectoryEntry, type TreeDecorator } from '../src/api.ts';
import DirPlugin from '../plugins/dir/index.ts';

test('box attributes are single undo units; protected children, nesting, conflicts and readback',async()=>{
  const r=await createRuntime(); assert.deepEqual(r.errors,[]);
  const ok=(line:string)=>{const output=r.cli.run(line);assert.ok(!output.some(s=>s.startsWith('error:')),`${line}: ${output}`);return output;};
  ok('init');ok('create box n 120 100 160 60 "开始"');
  for(const [attr,value,part,key] of [['fill','red','n-rect','fill'],['label','new','n-label','text']]) {
    const before=r.session.document().fingerprint();ok(`set n ${attr} ${value}`);
    const changed=r.session.document().fingerprint(),shape=r.session.document().find(part);
    assert.equal(key==='text'?shape.text:shape.attributes[key],value);ok('undo');assert.equal(r.session.document().fingerprint(),before);ok('redo');assert.equal(r.session.document().fingerprint(),changed);
  }
  ok('create box nested 1 2 3 4 "child" in n');ok('create g target');
  for(const line of ['delete n-rect','addto target n-label','group bad n-rect target','ungroup n']) {const before=r.session.document().fingerprint();assert.match(r.cli.run(line)[0],/^error:/);assert.equal(r.session.document().fingerprint(),before);}
  ok('create rect collision-rect 0 0 1 1');const before=r.session.document().fingerprint();assert.match(r.cli.run('create box collision 1 2 3 4 "x"')[0],/id already exists/);assert.equal(r.session.document().fingerprint(),before);
  const xml=r.codec.encode(r.session.document());assert.match(xml,/data-kind="box"/);assert.equal(r.codec.decode(xml).document.find('n').kind,'box');
  const plain=await createRuntime('none'); assert.equal(plain.codec.decode(xml).document.find('n').kind,'g');
  for(const source of ['<svg><g id="n" data-kind="box"/></svg>','<svg><g id="n" data-kind="box"><circle id="n-rect"/><text id="n-label"/></g></svg>','<svg><g id="n" data-kind="box"><rect id="n-rect"/><text id="n-label"/><rect id="n-label"/></g></svg>']) assert.throws(()=>r.codec.decode(source));
  const entire=r.session.document().fingerprint();ok('delete n');ok('undo');assert.equal(r.session.document().fingerprint(),entire);
});

test('attribute fallback, conflicting handlers, partial failure and handles purity preserve history',async()=>{
  const r=await createRuntime('none'); r.cli.run('init');r.cli.run('create rect r 0 0 1 1');r.cli.run('set r fill blue');r.cli.run('undo');
  const before=r.session.document().fingerprint();
  class Broken implements AttributeHandler { readonly name='broken';handles(_s:Shape,a:string){return a==='broken';}apply(s:Shape){s.set('fill','partial');throw new Error('partial failure');} }
  class Conflict implements AttributeHandler {readonly name:string;constructor(name:string){this.name=name;}handles(_s:Shape,a:string){return a==='conflict';}apply(s:Shape){s.set('fill','bad');}}
  class Impure implements AttributeHandler {readonly name='impure';handles(s:Shape,a:string){if(a==='impure')s.set('fill','bad');return false;}apply(){}}
  const batch=new ExtensionRegistry();batch.registerAttribute(new Broken());batch.registerAttribute(new Conflict('a'));batch.registerAttribute(new Conflict('b'));batch.registerAttribute(new Impure());r.registry.commit(batch);
  assert.match(r.cli.run('set r broken x')[0],/partial failure/);assert.equal(r.session.document().fingerprint(),before);
  assert.match(r.cli.run('set r conflict x')[0],/conflicting attribute handlers/);assert.equal(r.session.document().fingerprint(),before);
  assert.match(r.cli.run('set r impure x')[0],/mutated during handles/);assert.equal(r.session.document().fingerprint(),before);
  assert.match(r.cli.run('set r label x')[0],/unknown attribute: label/);assert.match(r.cli.run('redo')[0],/^redone:/);assert.equal(r.session.document().find('r').attributes.fill,'blue');
  assert.match(r.cli.run('set r x 3')[0],/updated/);
});

test('dir before init and after success/failure preserves document, dirty baseline, cwd and redo',async()=>{
  const r=await createRuntime('none');let fail=false;
  const directory:DirectoryAccess={currentDirectory:()=>'/fixed',read:():DirectoryEntry[]=>{if(fail)throw new Error();return [{name:'.hidden',kind:'file'}];}};
  assert.deepEqual(await r.registrar.install(new DirPlugin(directory),{name:'dir',contributes:{commands:['dir']}}),[]);
  assert.deepEqual(r.cli.run('dir'),['[FILE]  .hidden']);r.cli.run('init');r.cli.run('create g a');r.cli.run('undo');
  const before=r.session.document().fingerprint(),saved=r.session.saved()!.fingerprint(),cwd=process.cwd();
  assert.deepEqual(r.cli.run('dir'),['[FILE]  .hidden']);fail=true;assert.deepEqual(r.cli.run('dir'),['error: cannot read directory: /fixed']);
  assert.equal(r.session.document().fingerprint(),before);assert.equal(r.session.saved()!.fingerprint(),saved);assert.equal(process.cwd(),cwd);assert.match(r.cli.run('redo')[0],/^redone:/);
});

test('optional commands and labels disappear when disabled; tree without decorators matches baseline',async()=>{
  const r=await createRuntime('none');assert.deepEqual(r.cli.run('stats'),['error: unknown command: stats']);assert.deepEqual(r.cli.run('dir'),['error: unknown command: dir']);r.cli.run('init');r.cli.run('create g a');assert.deepEqual(r.cli.run('tree'),['svg (800x600)','└── g#a']);
  const full=await createRuntime();full.cli.run('init');full.cli.run('create box n 0 0 10 10 "x"');assert.match(full.cli.run('tree').join('\n'),/g#n \(box\) \*/);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pj1-star-'));try {const file=path.join(dir,'saved.svg');full.cli.run(`save "${file}"`);assert.doesNotMatch(full.cli.run('tree').join('\n'),/ \*/);full.cli.run('set n label "changed"');assert.match(full.cli.run('tree').join('\n'),/ \*/);full.cli.run('undo');assert.doesNotMatch(full.cli.run('tree').join('\n'),/ \*/);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('shape, command and decorator contract violations report errors without publishing mutations',async()=>{
  const r=await createRuntime('none');r.cli.run('init');const before=r.session.document().fingerprint();
  class WrongShape implements ShapeProvider { readonly name='probe';readonly priority=0;create(){return new Group('wrong-id');}supports(_input:ShapeInput){return false;}restore(){return new Group('wrong-id');} }
  class WrongCommand extends Command {readonly name='bad-command';readonly help='bad-command';override create():Command{return undefined as unknown as Command;}override execute(){return[];} }
  class WrongLabel implements TreeDecorator {readonly name='bad-label';decorate(){return 'bad\nlabel';} }
  const batch=new ExtensionRegistry();batch.registerShape(new WrongShape());batch.registerCommand(new WrongCommand());batch.registerDecorator(new WrongLabel());r.registry.commit(batch);
  assert.deepEqual(r.cli.run('create probe n'),['error: invalid shape provider result']);assert.equal(r.session.document().fingerprint(),before);
  assert.deepEqual(r.cli.run('bad-command'),['error: invalid command result: bad-command']);assert.match(r.cli.run('tree')[0],/invalid tree decorator result: bad-label/);assert.equal(r.session.document().fingerprint(),before);
});

test('loader failure formats, rollback, continuation, options, disabled and invalid configuration',async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'pj1-loader-')),registry=new ExtensionRegistry(),loader=new PluginLoader(new PluginRegistrar(registry));
  const fixture=(name:string,source:string,declared:string[])=>{const dir=path.join(root,name);fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify({name,type:'module',main:'./index.mjs',contributes:{decorators:declared}}));fs.writeFileSync(path.join(dir,'index.mjs'),source);return `./${name}`;};
  const config=path.join(root,'plugins.config.json');
  const plugin=(name:string,tail='')=>`class Label { name='${name}'; decorate(){return 'ok';} } export default class Plugin { activate(ctx,options){ctx.registerDecorator(new Label());${tail}} }`;
  try {
    fixture('no-default','export const x=1;',[]);fixture('mismatch',plugin('mismatch'),['declared']);fixture('throw',plugin('rolled-back',"throw Error('boom');"),['rolled-back']);fixture('good',plugin('good'),['good']);fixture('duplicate',plugin('good'),['good']);fixture('evaluation',"throw Error('evaluation broke'); export default class {}",[]);fixture('dependency',"import 'missing-pj1-dependency'; export default class {}",[]);
    fixture('options',"class Label { name='options'; constructor(value){this.value=value;} decorate(){return this.value;} } export default class { activate(ctx,options){ctx.registerDecorator(new Label(options.label));} }",['options']);
    fs.writeFileSync(config,JSON.stringify({plugins:[{module:'./missing'},{module:'./no-default'},{module:'./mismatch'},{module:'./throw'},{module:'./good'},{module:'./duplicate'},{module:'./evaluation'},{module:'./dependency'},{module:'./disabled-missing',enabled:false},{module:'./options',options:{label:'option-ok'}}]}));
    const errors=await loader.load(config);assert.equal(errors.length,7);assert.equal(errors[0],'error: plugin not found: ./missing');assert.equal(errors[1],'error: plugin has no default export: ./no-default');assert.match(errors[2],/^error: plugin manifest mismatch: mismatch /);assert.equal(errors[3],'error: plugin failed to activate: throw (boom)');assert.equal(errors[4],'error: duplicate registration: decorators/good');assert.match(errors[5],/^error: plugin failed to activate: evaluation /);assert.match(errors[6],/^error: plugin failed to activate: dependency /);
    assert.deepEqual(registry.names().decorators,['good','options']);assert.equal(registry.decorators[1].decorate(undefined,{document:new SvgDocument()}),'option-ok');
    fs.writeFileSync(config,'{');assert.deepEqual(await loader.load(config),['error: invalid plugin config']);fs.writeFileSync(config,'{"plugins":[{"module":1}]}');assert.deepEqual(await loader.load(config),['error: invalid plugin config']);
    const runtime=await createRuntime('config',config);assert.deepEqual(runtime.errors,['error: invalid plugin config']);assert.match(runtime.cli.run('init')[0],/created/);
  } finally {fs.rmSync(root,{recursive:true,force:true});}
});
