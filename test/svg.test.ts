import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { SvgCodec } from '../src/infrastructure/SvgCodec.ts';
import { FileDocumentStore } from '../src/infrastructure/FileDocumentStore.ts';
import { Session } from '../src/application/Session.ts';
import { Cli } from '../src/cli/Cli.ts';
import { MemoryDocumentStore } from './MemoryDocumentStore.ts';

test('external fixture assigns IDs, reserves future explicit IDs and counts elements', () => {
  const codec = new SvgCodec(); const { document, warnings } = codec.decode(fs.readFileSync('examples/other.svg', 'utf8'));
  assert.equal(document.count, 7); assert.deepEqual(warnings, ['warning: assigned id rect1 to unnamed <rect>']); assert.equal(document.width, 400);
  const result = codec.decode('<svg><rect/><rect id="rect1"/><g><rect/><g/></g></svg>');
  assert.deepEqual(result.document.all().map(s => s.id), ['rect2', 'rect1', 'g1', 'rect3', 'g2']);
});

test('all six types, nesting, Unicode, XML escaping and empty text survive roundtrip', () => {
  const codec = new SvgCodec();
  const xml = '<svg xmlns="http://www.w3.org/2000/svg" width="400px" height="300"><g id="g" fill="blue"><rect id="r" x="-1.5" y="2" width="3" height="4"/><circle id="c" cx="2" cy="3" r="4"/><ellipse id="e" rx="2" ry="3"/><line id="l" x1="0" y1="1" x2="2" y2="3" stroke="black"/><text id="t" x="1" y="2" text-anchor="middle" font-size="16">开始 &amp; &lt;你好&gt; &quot;A&quot; &#10; B</text><text id="empty"/></g></svg>';
  const first = codec.decode(xml); const encoded = codec.encode(first.document); const second = codec.decode(encoded);
  assert.equal(second.document.find('t').text, '开始 & <你好> "A" \n B'); assert.equal(second.document.find('empty').text, '');
  assert.equal(second.document.find('t').attributes['font-size'], '16'); assert.equal(second.document.count, 7);
  assert.equal(codec.encode(second.document), encoded); assert.match(encoded, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
});

test('nested translate and uniform scale normalize geometry in SVG order', () => {
  const codec = new SvgCodec(); const result = codec.decode('<svg><g id="g" transform="translate(60,40)"><g id="n" transform="translate(200,0) scale(0.8)"><rect id="r" x="10" y="20" width="120" height="60"/></g></g></svg>');
  const a = result.document.find('r').attributes;
  assert.equal(a.x, '268'); assert.equal(a.y, '56'); assert.equal(a.width, '96'); assert.equal(a.height, '48');
  assert.doesNotMatch(codec.encode(result.document), /transform=/);
});

for (const xml of [
  '<svg><rect id="x"/><circle id="x"/></svg>', '<svg><g></svg>', '<html/>', '<svg/><svg/>',
  '<!DOCTYPE svg [<!ENTITY custom "bad">]><svg/>', '<svg><path id="p" d="M0 0"/></svg>',
  '<svg><text><tspan>nested</tspan></text></svg>', '<svg><circle r="-1"/></svg>', '<svg width="10%"/>',
  '<svg><g transform="rotate(30)"/></svg>', '<svg><g transform="scale(2,3)"/></svg>', '<svg><rect x="NaN"/></svg>',
  '<svg><rect id=""/></svg>', '<svg><text>&unresolved;</text></svg>', '<svg xmlns="urn:wrong"/>', '<svg viewBox="0 0 -1 4"/>',
]) {
  test(`invalid or unsupported SVG is rejected atomically: ${xml.slice(0, 50)}`, () => {
    const store = new MemoryDocumentStore(); const session = new Session(store); const cli = new Cli(session); const codec = new SvgCodec();
    cli.run('init'); cli.run('create g kept'); const before = codec.encode(session.document()); store.seed('bad.svg', xml);
    const errors = cli.run('read bad.svg'); assert.equal(errors.length, 1); assert.match(errors[0], /^error:/); assert.doesNotMatch(errors[0], /[\r\n]/);
    assert.equal(codec.encode(session.document()), before); assert.match(cli.run('undo')[0], /^undone:/);
  });
}

test('real file IO, default save path, overwriting target, and IO failures', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pj1-svg-test-'));
  try {
    const file = path.join(dir, 'with spaces.svg'); const store = new FileDocumentStore(); const session = new Session(store); const cli = new Cli(session);
    assert.match(cli.run('init')[0], /created/); cli.run('create text t 1 2 "中文"'); assert.match(cli.run(`save "${file}"`)[0], /^saved/);
    cli.run('init'); assert.match(cli.run(`read "${file}"`)[0], /^read/); cli.run('set t text "updated"'); assert.match(cli.run('save')[0], /^saved/);
    assert.match(fs.readFileSync(file, 'utf8'), /updated/); assert.equal(fs.readdirSync(dir).length, 1);
    assert.throws(() => store.read(path.join(dir, 'absent.svg')), /cannot read file/);
    assert.throws(() => store.write(path.join(dir, 'absent', 'bad.svg'), session.document()), /cannot write file/);
    assert.equal(fs.readdirSync(dir).length, 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('CLI subprocess handles stdin, stderr, error exit code and continued input', () => {
  const result = spawnSync(process.execPath, ['src/main.ts'], { input: 'init\ncreate text t 1 2 "中文"\nunknown\nshow t\n', encoding: 'utf8' });
  assert.equal(result.status, 1); assert.match(result.stdout, /text="中文"/); assert.match(result.stderr, /error: unknown command: unknown/);
});

test('script replay runs the supplied flowchart example', () => {
  // Use an isolated directory so the test does not mutate checked-in examples.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pj1-svg-demo-'));
  try {
    const script = fs.readFileSync('examples/flowchart.cli', 'utf8').replace('examples/generated.svg', path.join(dir, 'demo.svg'));
    const file = path.join(dir, 'demo.cli'); fs.writeFileSync(file, script);
    const result = spawnSync(process.execPath, ['src/main.ts', '--script', file], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr); assert.match(result.stdout, /g#node2/); assert.match(result.stdout, /处理数据 v2/);
    assert.equal(new SvgCodec().decode(fs.readFileSync(path.join(dir, 'demo.svg'), 'utf8')).document.count, 11);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
