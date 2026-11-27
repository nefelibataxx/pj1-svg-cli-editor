import test from 'node:test';
import assert from 'node:assert/strict';
import { Cli } from '../src/cli/Cli.ts';
import { Session } from '../src/application/Session.ts';
import { MemoryDocumentStore } from './MemoryDocumentStore.ts';
import { SvgCodec } from '../src/infrastructure/SvgCodec.ts';

class Fixture {
  readonly store = new MemoryDocumentStore();
  readonly session = new Session(this.store);
  readonly cli = new Cli(this.session);
  constructor() { this.ok('init'); }
  ok(line: string): string[] { const result = this.cli.run(line); assert.ok(!result.some(s => s.startsWith('error:')), `${line}: ${result}`); return result; }
  attr(id: string, attr: string): string | undefined { return this.session.document().find(id).attributes[attr]; }
  snapshot(): string { return new SvgCodec().encode(this.session.document()); }
  fails(line: string, message?: string): void {
    const before = this.snapshot(); const result = this.cli.run(line);
    assert.equal(result.length, 1); assert.match(result[0], /^error:/);
    if (message) assert.equal(result[0], `error: ${message}`);
    assert.equal(this.snapshot(), before, `failure mutated document: ${line}`);
  }
}

test('no document; help, comments and blank input', () => {
  const cli = new Cli(new Session(new MemoryDocumentStore()));
  for (const line of ['tree', 'show x', 'save x.svg', 'create g x', 'undo', 'redo', 'canvas']) assert.deepEqual(cli.run(line), ["error: no document. use 'init' or 'read' first"]);
  assert.ok(cli.run('help').length > 5); assert.deepEqual(cli.run(' # comment'), []); assert.deepEqual(cli.run('  '), []);
});

for (const [type, params, moved, scaled] of [
  ['rect', '1 2 3 4', { x: '11', y: '22', width: '3', height: '4' }, { x: '22', y: '44', width: '6', height: '8' }],
  ['circle', '1 2 3', { cx: '11', cy: '22', r: '3' }, { cx: '22', cy: '44', r: '6' }],
  ['ellipse', '1 2 3 4', { cx: '11', cy: '22', rx: '3', ry: '4' }, { cx: '22', cy: '44', rx: '6', ry: '8' }],
  ['line', '1 2 3 4', { x1: '11', y1: '22', x2: '13', y2: '24' }, { x1: '22', y1: '44', x2: '26', y2: '48' }],
  ['text', '1 2 "hello world"', { x: '11', y: '22' }, { x: '22', y: '44' }],
] as const) {
  test(`${type}: create, move, scale, undo/redo, delete`, () => {
    const f = new Fixture(); f.ok(`create ${type} a ${params}`); assert.equal(f.attr('a', 'fill'), undefined); assert.equal(f.attr('a', 'stroke'), undefined);
    f.ok('move a 10 20'); assert.deepEqual(f.session.document().find('a').attributes, moved);
    f.ok('scale a 2'); assert.deepEqual(f.session.document().find('a').attributes, scaled);
    f.ok('undo'); assert.deepEqual(f.session.document().find('a').attributes, moved);
    f.ok('redo'); assert.deepEqual(f.session.document().find('a').attributes, scaled);
    f.ok('delete a'); assert.equal(f.session.document().count, 0); f.ok('undo'); assert.equal(f.session.document().count, 1);
  });
}

test('nested composites move and scale each descendant once; group styling inherits', () => {
  const f = new Fixture();
  f.ok('create g root'); f.ok('create g inner in root'); f.ok('create rect r 1 2 3 4 in inner'); f.ok('create text t 5 6 "开始" in inner'); f.ok('create circle c 7 8 9 in root');
  f.ok('move root 10 20'); assert.equal(f.attr('r', 'x'), '11'); assert.equal(f.attr('t', 'y'), '26');
  f.ok('scale root 0.5'); assert.equal(f.attr('r', 'width'), '1.5'); assert.equal(f.attr('c', 'cx'), '8.5');
  f.ok('set root fill red'); assert.equal(f.attr('root', 'fill'), 'red'); assert.equal(f.attr('r', 'fill'), undefined);
  const snapshot = f.snapshot(); f.ok('delete root'); assert.equal(f.session.document().count, 0); f.ok('undo'); assert.equal(f.snapshot(), snapshot); f.ok('redo'); assert.equal(f.session.document().count, 0);
});

test('group is one history unit and preserves source z-order rather than argument order', () => {
  const f = new Fixture(); f.ok('create rect a 0 0 1 1'); f.ok('create circle b 0 0 1'); f.ok('create line c 0 0 1 1');
  const before = f.snapshot(); f.ok('group g c a');
  assert.deepEqual(f.session.document().find('g').children.map(s => s.id), ['a', 'c']);
  assert.deepEqual(f.session.document().children.map(s => s.id), ['g', 'b']);
  f.ok('undo'); assert.equal(f.snapshot(), before); f.ok('redo'); assert.equal(f.session.document().count, 4);
});

test('cross-parent grouping extracts existing shapes without losing unselected siblings', () => {
  const f = new Fixture(); f.ok('create g a'); f.ok('create g b'); f.ok('create circle x 1 2 3 in a'); f.ok('create circle keep 4 5 6 in a'); f.ok('create g y in b');
  const before = f.snapshot(); f.ok('group g y x'); assert.deepEqual(f.session.document().find('g').children.map(s => s.id), ['x', 'y']);
  assert.deepEqual(f.session.document().find('a').children.map(s => s.id), ['keep']);
  f.ok('undo'); assert.equal(f.snapshot(), before);
});

test('ungroup nested container replaces its slot; top-level ungroup is rejected', () => {
  const f = new Fixture(); f.ok('create g scene'); f.ok('create g before in scene'); f.ok('create g bundle in scene'); f.ok('create circle x 0 0 1 in bundle'); f.ok('create circle y 0 0 2 in bundle'); f.ok('create g after in scene');
  const before = f.snapshot(); f.ok('ungroup bundle'); assert.deepEqual(f.session.document().find('scene').children.map(s => s.id), ['before', 'x', 'y', 'after']);
  f.ok('undo'); assert.equal(f.snapshot(), before); f.fails('ungroup scene', 'cannot ungroup top-level container: scene');
});

test('front/back act only on siblings, and addto appends', () => {
  const f = new Fixture(); f.ok('create g g'); f.ok('create g a in g'); f.ok('create g b in g'); f.ok('create g c');
  f.ok('front a'); assert.deepEqual(f.session.document().find('g').children.map(s => s.id), ['b', 'a']);
  f.ok('back a'); assert.deepEqual(f.session.document().find('g').children.map(s => s.id), ['a', 'b']);
  f.ok('addto g c'); assert.deepEqual(f.session.document().find('g').children.map(s => s.id), ['a', 'b', 'c']);
  f.ok('undo'); assert.deepEqual(f.session.document().children.map(s => s.id), ['g', 'c']);
});

test('cycle/duplicate selection detection, duplicate ids, and container errors are atomic', () => {
  const f = new Fixture(); f.ok('create g g'); f.ok('create g child in g'); f.ok('create rect r 1 2 3 4');
  for (const line of ['group bad g child', 'group bad child g']) f.fails(line, 'cannot group a container into its own descendant: g');
  f.fails('addto child g', 'cannot group a container into its own descendant: g'); f.fails('addto g g'); f.fails('group bad r r');
  f.fails('create g r', 'id already exists: r'); f.fails('create g x in r', 'not a container: r');
  f.fails('create g x in absent', 'no such container: absent'); f.fails('move absent 1 2', 'no such shape: absent');
  f.fails('create box x 1 2 3 4 "title"', 'unknown shape type: box (is the plugin loaded?)');
});

test('invalid edits preserve document and redo stack; successful edit clears redo', () => {
  const f = new Fixture(); f.ok('create rect r 1 2 3 4'); f.ok('move r 10 20'); f.ok('undo');
  f.fails('scale r 0', 'scale factor must be positive'); f.fails('scale r -2', 'scale factor must be positive');
  f.fails('set r unknown 5', 'unknown attribute: unknown'); f.fails('set r width -1'); f.fails('move r Infinity 1');
  f.ok('redo'); assert.equal(f.attr('r', 'x'), '11'); f.ok('undo'); f.ok('set r fill red'); f.fails('redo', 'nothing to redo');
});

test('recursive overflow rolls back earlier mutated siblings', () => {
  const f = new Fixture(); f.ok('create g g'); f.ok('create circle a 1 1 1 in g'); f.ok('create circle b 1e308 1 1 in g');
  f.fails('scale g 10'); f.ok('undo'); assert.equal(f.session.document().count, 2);
});

test('geometry and shared style whitelist; text content and escaped quotes', () => {
  const f = new Fixture(); f.ok('create text t 1.5 -2 "hello \\"world\\""'); assert.equal(f.session.document().find('t').text, 'hello "world"');
  f.ok('set t text ""'); assert.equal(f.session.document().find('t').text, '');
  for (const [attr, value] of [['fill', '#fff'], ['stroke', 'blue'], ['stroke-width', '0.5'], ['x', '-3.25'], ['y', '4']]) { f.ok(`set t ${attr} ${value}`); assert.equal(f.attr('t', attr), value); }
  f.fails('set t r 5', 'unknown attribute: r'); f.fails('set t font-size 16', 'unknown attribute: font-size'); f.fails('set t stroke-width -1'); f.fails('set t text "bad');
});

test('queries preserve undo/redo and canvas query is not a history barrier', () => {
  const f = new Fixture(); f.ok('create circle c 1 2 3'); f.ok('undo'); f.ok('tree'); f.ok('canvas'); f.ok('help'); f.ok('redo');
  const tree = f.ok('tree c').join('\n'); assert.match(tree, /circle#c/); assert.match(tree, /cx=1/); assert.match(tree, /r=3/);
  assert.match(f.ok('show c').join('\n'), /parent=svg/); f.ok('undo'); assert.equal(f.session.document().count, 0);
});

for (const barrier of ['init 100 200', 'save "my file.svg"', 'canvas 100 200', 'read source.svg']) {
  test(`${barrier} blocks undo and redo until a successful edit`, () => {
    const f = new Fixture(); f.store.seed('source.svg', '<svg width="100" height="200"/>'); f.ok('create g old'); f.ok(barrier);
    f.fails('undo', 'undo not allowed after io command'); f.fails('redo', 'undo not allowed after io command');
    f.fails('create invalid new'); f.fails('undo', 'undo not allowed after io command');
    const before = f.snapshot(); f.ok('create g new'); f.ok('undo'); assert.equal(f.snapshot(), before); f.fails('undo', 'nothing to undo');
  });
}

test('failed IO and invalid canvas/init preserve state, path and history', () => {
  const f = new Fixture(); f.ok('create g a'); f.ok('save original.svg'); f.ok('create g b');
  f.fails('save readonly.svg', 'cannot write file: readonly.svg'); f.fails('read absent.svg', 'cannot read file: absent.svg'); f.fails('canvas -1 4'); f.fails('init -1 4');
  f.ok('undo'); assert.equal(f.session.document().count, 1); f.ok('save'); assert.match(f.store.content('original.svg')!, /id="a"/);
});

test('arity, unknown commands, IDs are case sensitive', () => {
  const f = new Fixture(); f.ok('create g A'); f.ok('create g a'); assert.equal(f.session.document().count, 2);
  for (const line of ['init 4', 'canvas 1', 'undo x', 'move a 1', 'create rect r 0 0 1 1 red surplus', 'group g', 'create g ""', 'create g "white space"', 'unknown', 'create text t 0 0']) f.fails(line);
});
