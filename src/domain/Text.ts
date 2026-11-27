import { GeometryShape } from './GeometryShape.ts';
export class Text extends GeometryShape {
  #content: string;
  constructor(id: string, x: number, y: number, content: string, attributes: Record<string, string> = {}) {
    super(id, { x, y }, ['x'], ['y'], [], attributes); this.#content = content;
  }
  override get tag(): string { return 'text'; }
  override get text(): string { return this.#content; }
  override set(attribute: string, value: string): void {
    if (attribute === 'text') this.#content = value;
    else super.set(attribute, value);
  }
  override clone(): Text { const g = this.geometry; return new Text(this.id, g.x, g.y, this.#content, super.attributes); }
}
