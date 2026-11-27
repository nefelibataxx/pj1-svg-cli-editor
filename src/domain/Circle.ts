import { GeometryShape } from './GeometryShape.ts';
export class Circle extends GeometryShape {
  constructor(id: string, cx: number, cy: number, r: number, attributes: Record<string, string> = {}) {
    super(id, { cx, cy, r }, ['cx'], ['cy'], ['r'], attributes);
  }
  override get tag(): string { return 'circle'; }
  override clone(): Circle { const g = this.geometry; return new Circle(this.id, g.cx, g.cy, g.r, super.attributes); }
}
