import { GeometryShape } from './GeometryShape.ts';
export class Rect extends GeometryShape {
  constructor(id: string, x: number, y: number, width: number, height: number, attributes: Record<string, string> = {}) {
    super(id, { x, y, width, height }, ['x'], ['y'], ['width', 'height'], attributes);
  }
  override get tag(): string { return 'rect'; }
  override clone(): Rect { const g = this.geometry; return new Rect(this.id, g.x, g.y, g.width, g.height, super.attributes); }
}
