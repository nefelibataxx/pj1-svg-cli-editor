import { Shape } from './Shape.ts';
import { Group } from './Group.ts';

export class SvgDocument {
  #width: number;
  #height: number;
  readonly #root = new Group('__canvas__');
  readonly #rootAttributes: Record<string, string>;
  constructor(width = 800, height = 600, attributes: Record<string, string> = {}) {
    this.#width = width; this.#height = height; this.#rootAttributes = { ...attributes }; this.resize(width, height);
  }
  get width(): number { return this.#width; }
  get height(): number { return this.#height; }
  get rootAttributes(): Record<string, string> { return { ...this.#rootAttributes }; }
  get children(): readonly Shape[] { return this.#root.children; }
  get count(): number { return this.all().length; }
  fingerprint(): string {
    const attrs = (a: Record<string, string>) => Object.entries(a).sort(([x], [y]) => x.localeCompare(y));
    const node = (s: Shape): unknown => [s.id, s.tag, s.kind, attrs(s.attributes), s.text, s.children.map(node)];
    return JSON.stringify([this.width, this.height, attrs(this.rootAttributes), this.children.map(node)]);
  }
  resize(width: number, height: number): void {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error('canvas dimensions must be positive');
    this.#width = width; this.#height = height;
  }
  all(): Shape[] {
    const result: Shape[] = [];
    const visit = (shape: Shape): void => { result.push(shape); shape.children.forEach(visit); };
    this.children.forEach(visit); return result;
  }
  find(id: string): Shape {
    const shape = this.all().find(shape => shape.id === id);
    if (!shape) throw new Error(`no such shape: ${id}`);
    return shape;
  }
  container(id?: string): Group {
    if (id === undefined) return this.#root;
    const found = this.all().find(shape => shape.id === id);
    if (!found) throw new Error(`no such container: ${id}`);
    if (!(found instanceof Group)) throw new Error(`not a container: ${id}`);
    return found;
  }
  parent(shape: Shape): Group {
    const parents = [this.#root, ...this.all().filter((s): s is Group => s instanceof Group)];
    const parent = parents.find(group => group.children.includes(shape));
    if (!parent) throw new Error(`no parent for: ${shape.id}`);
    return parent;
  }
  parentLabel(shape: Shape): string { const p = this.parent(shape); return p === this.#root ? 'svg' : `g#${p.id}`; }
  add(shape: Shape, containerId?: string): void {
    const ids = new Set(this.all().map(item => item.id));
    const validate = (item: Shape): void => {
      if (ids.has(item.id)) throw new Error(`id already exists: ${item.id}`);
      ids.add(item.id); item.children.forEach(validate);
    };
    validate(shape); this.container(containerId).insert(shape);
  }
  delete(id: string): void { const shape = this.find(id); this.parent(shape).remove(shape); }
  group(id: string, ids: string[]): Group {
    if (this.all().some(s => s.id === id)) throw new Error(`id already exists: ${id}`);
    if (!ids.length || new Set(ids).size !== ids.length) throw new Error('group requires distinct shape ids');
    const selected = ids.map(key => this.find(key));
    const descendants = (s: Shape): Shape[] => s.children.flatMap(c => [c, ...descendants(c)]);
    for (const shape of selected) if (descendants(shape).some(s => selected.includes(s))) throw new Error(`cannot group a container into its own descendant: ${shape.id}`);
    // Preserve document traversal order, independently of argument order.
    const ordered = this.all().filter(s => selected.includes(s));
    const firstParent = this.parent(ordered[0]);
    const sameParent = ordered.every(s => this.parent(s) === firstParent);
    const destination = sameParent ? firstParent : this.#root;
    const insertion = sameParent ? destination.children.indexOf(ordered[0]) : Math.min(...ordered.map(s => this.#root.children.indexOf(this.topAncestor(s))));
    const group = new Group(id);
    for (const shape of ordered) { this.parent(shape).remove(shape); group.insert(shape); }
    destination.insert(group, insertion); return group;
  }
  private topAncestor(shape: Shape): Shape { let top = shape; while (this.parent(top) !== this.#root) top = this.parent(top); return top; }
  ungroup(id: string): void {
    const shape = this.find(id);
    if (!(shape instanceof Group)) throw new Error(`not a container: ${id}`);
    if (!shape.ungroupable) throw new Error(`cannot ungroup composite shape: ${id}`);
    const parent = this.parent(shape);
    if (parent === this.#root) throw new Error(`cannot ungroup top-level container: ${id}`);
    const index = parent.remove(shape);
    shape.children.forEach((child, offset) => { shape.remove(child); parent.insert(child, index + offset); });
  }
  addto(groupId: string, id: string): void {
    const group = this.container(groupId); const shape = this.find(id);
    const contains = (s: Shape): boolean => s === group || s.children.some(contains);
    if (contains(shape)) throw new Error(`cannot group a container into its own descendant: ${id}`);
    this.parent(shape).remove(shape); group.insert(shape);
  }
  reorder(id: string, front: boolean): void {
    const shape = this.find(id); const parent = this.parent(shape); parent.remove(shape);
    parent.insert(shape, front ? parent.children.length : 0);
  }
  clone(): SvgDocument {
    const result = new SvgDocument(this.width, this.height, this.#rootAttributes);
    for (const shape of this.children) result.add(shape.clone());
    return result;
  }
}
