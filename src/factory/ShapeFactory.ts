import type { Shape } from '../domain/Shape.ts';
import { Rect } from '../domain/Rect.ts';
import { Circle } from '../domain/Circle.ts';
import { Ellipse } from '../domain/Ellipse.ts';
import { Line } from '../domain/Line.ts';
import { Text } from '../domain/Text.ts';
import { Group } from '../domain/Group.ts';
import type { ShapeProvider } from './ShapeProvider.ts';

export class ShapeFactory {
  readonly #providers: Map<string, ShapeProvider>;
  constructor() {
    // The sole shape-name dispatch point. Phase 2 can replace this with provider registration.
    this.#providers = new Map<string, ShapeProvider>([
      ['rect', { keys: ['x', 'y', 'width', 'height'], size: 4, optional: 'fill', build: (id, n, a) => new Rect(id, n[0], n[1], n[2], n[3], a) }],
      ['circle', { keys: ['cx', 'cy', 'r'], size: 3, optional: 'fill', build: (id, n, a) => new Circle(id, n[0], n[1], n[2], a) }],
      ['ellipse', { keys: ['cx', 'cy', 'rx', 'ry'], size: 4, optional: 'fill', build: (id, n, a) => new Ellipse(id, n[0], n[1], n[2], n[3], a) }],
      ['line', { keys: ['x1', 'y1', 'x2', 'y2'], size: 4, optional: 'stroke', build: (id, n, a) => new Line(id, n[0], n[1], n[2], n[3], a) }],
      ['text', { keys: ['x', 'y'], size: 3, text: true, build: (id, n, a, text) => new Text(id, n[0], n[1], text, a) }],
      ['g', { keys: [], size: 0, build: (id, _n, a) => new Group(id, a) }],
    ]);
  }
  private provider(type: string) {
    const provider = this.#providers.get(type);
    if (!provider) throw new Error(`unknown shape type: ${type} (is the plugin loaded?)`);
    return provider;
  }
  create(type: string, id: string, params: string[]): Shape {
    const provider = this.provider(type);
    if (params.length < provider.size || params.length > provider.size + (provider.optional ? 1 : 0)) throw new Error(`invalid parameters for ${type}`);
    const numbers = provider.keys.map((_, index) => this.number(params[index]));
    const attributes: Record<string, string> = {};
    if (provider.optional && params.length > provider.size) attributes[provider.optional] = params[provider.size];
    return provider.build(id, numbers, attributes, provider.text ? params[2] : '');
  }
  fromSvg(type: string, id: string, attributes: Record<string, string>, text: string): Shape {
    const provider = this.provider(type);
    const attrs = { ...attributes }; delete attrs.id; delete attrs.transform;
    const numbers = provider.keys.map(key => { const value = this.number(attrs[key] ?? '0'); delete attrs[key]; return value; });
    return provider.build(id, numbers, attrs, text);
  }
  private number(value: string): number {
    if (!value.trim() || !Number.isFinite(Number(value))) throw new Error(`invalid number: ${value}`);
    return Number(value);
  }
}
