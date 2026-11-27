import { GeometryShape } from './GeometryShape.ts';
export class Ellipse extends GeometryShape {
  constructor(id: string, cx: number, cy: number, rx: number, ry: number, attributes: Record<string, string> = {}) {
    super(id, { cx, cy, rx, ry }, ['cx'], ['cy'], ['rx', 'ry'], attributes);
  }
  override get tag(): string { return 'ellipse'; }
  override clone(): Ellipse { const g = this.geometry; return new Ellipse(this.id, g.cx, g.cy, g.rx, g.ry, super.attributes); }
}
