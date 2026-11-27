export abstract class Shape {
  readonly #id: string;
  readonly #attributes: Map<string, string>;
  protected constructor(id: string, attributes: Record<string, string> = {}) {
    if (!id || /\s/.test(id)) throw new Error('id must be nonempty and contain no whitespace');
    this.#id = id;
    this.#attributes = new Map(Object.entries(attributes));
  }
  get id(): string { return this.#id; }
  abstract get tag(): string;
  get kind(): string { return this.tag; }
  get isContainer(): boolean { return false; }
  get ungroupable(): boolean { return false; }
  get children(): readonly Shape[] { return []; }
  get text(): string | undefined { return undefined; }
  get attributes(): Record<string, string> { return Object.fromEntries(this.#attributes); }
  abstract move(dx: number, dy: number): void;
  abstract scale(factor: number): void;
  abstract clone(): Shape;
  set(attribute: string, value: string): void {
    if (!['fill', 'stroke', 'stroke-width'].includes(attribute)) throw new Error(`unknown attribute: ${attribute}`);
    if (attribute === 'stroke-width') this.number(value, attribute, true);
    this.#attributes.set(attribute, value);
  }
  protected put(attribute: string, value: string): void { this.#attributes.set(attribute, value); }
  protected number(value: string, name: string, nonnegative = false): number {
    const n = Number(value);
    if (!value.trim() || !Number.isFinite(n) || (nonnegative && n < 0)) throw new Error(`invalid ${name}: ${value}`);
    return n;
  }
  protected positive(factor: number): void {
    if (!Number.isFinite(factor) || factor <= 0) throw new Error('scale factor must be positive');
  }
  summary(): string {
    return `${this.tag}#${this.id}${Object.entries(this.attributes).map(([k, v]) => ` ${k}=${v}`).join('')}${this.text === undefined ? '' : ` ${JSON.stringify(this.text)}`}`;
  }
}
