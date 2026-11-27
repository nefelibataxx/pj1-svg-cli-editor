import { GeometryShape } from './GeometryShape.ts';
export class Line extends GeometryShape {
  constructor(id: string, x1: number, y1: number, x2: number, y2: number, attributes: Record<string, string> = {}) {
    super(id, { x1, y1, x2, y2 }, ['x1', 'x2'], ['y1', 'y2'], [], attributes);
  }
  override get tag(): string { return 'line'; }
  override clone(): Line { const g = this.geometry; return new Line(this.id, g.x1, g.y1, g.x2, g.y2, super.attributes); }
}
