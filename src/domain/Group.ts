import { Shape } from './Shape.ts';
export class Group extends Shape {
  readonly #children: Shape[] = [];
  constructor(id: string, attributes: Record<string, string> = {}) { super(id, attributes); }
  override get tag(): string { return 'g'; }
  override get isContainer(): boolean { return true; }
  override get ungroupable(): boolean { return true; }
  assertDetachable(_shape: Shape): void { /* Ordinary groups do not own protected parts. */ }
  override get children(): readonly Shape[] { return [...this.#children]; }
  insert(shape: Shape, index = this.#children.length): void {
    if (shape === this || this.containsIn(shape, this)) throw new Error(`cannot group a container into its own descendant: ${shape.id}`);
    this.#children.splice(index, 0, shape);
  }
  remove(shape: Shape): number {
    this.assertDetachable(shape);
    const index = this.#children.indexOf(shape);
    if (index < 0) throw new Error(`no such shape: ${shape.id}`);
    this.#children.splice(index, 1); return index;
  }
  private containsIn(root: Shape, target: Shape): boolean { return root.children.some(child => child === target || this.containsIn(child, target)); }
  override move(dx: number, dy: number): void { for (const child of this.#children) child.move(dx, dy); }
  override scale(factor: number): void { this.positive(factor); for (const child of this.#children) child.scale(factor); }
  override clone(): Group {
    const copy = new Group(this.id, this.attributes);
    for (const child of this.#children) copy.insert(child.clone());
    return copy;
  }
}
