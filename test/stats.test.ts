import test from 'node:test';
import assert from 'node:assert/strict';
import { SvgDocument, Shape, Group, type Session } from '../src/api.ts';
import { StatsCommand } from '../plugins/stats/StatsCommand.ts';
class Leaf extends Shape {
  readonly #type: string;
  constructor(id: string, type: string) { super(id); this.#type = type; }
  override get tag(): string { return this.#type; }
  override move(): void {} override scale(): void {} override clone(): Leaf { return new Leaf(this.id,this.tag); }
}
test('stats independently counts nested and empty containers, in first-leaf appearance order', () => {
  const document = new SvgDocument(), session = { document: () => document } as Session;
  assert.deepEqual(new StatsCommand().execute(session), ['(total 0, containers 0)']);
  const g = new Group('g'), inner = new Group('inner'); inner.insert(new Leaf('t','text')); inner.insert(new Leaf('r','rect')); g.insert(inner); g.insert(new Leaf('r2','rect')); document.add(g); document.add(new Leaf('c','circle'));
  assert.deepEqual(new StatsCommand().execute(session), ['text: 1  rect: 2  circle: 1  (total 4, containers 2)']);
  assert.throws(() => new StatsCommand(['bad']).execute(session), /expected 0/);
});
