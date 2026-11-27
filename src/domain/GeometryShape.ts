import { Shape } from './Shape.ts';

export abstract class GeometryShape extends Shape {
  readonly #geometry: Map<string, number>;
  readonly #horizontal: readonly string[];
  readonly #vertical: readonly string[];
  readonly #sizes: readonly string[];
  protected constructor(id: string, geometry: Record<string, number>, horizontal: string[], vertical: string[], sizes: string[], attributes: Record<string, string> = {}) {
    super(id, attributes);
    this.#geometry = new Map(Object.entries(geometry));
    this.#horizontal = horizontal; this.#vertical = vertical; this.#sizes = sizes;
    for (const [key, value] of this.#geometry) this.number(String(value), key, sizes.includes(key));
  }
  protected get geometry(): Record<string, number> { return Object.fromEntries(this.#geometry); }
  override get attributes(): Record<string, string> {
    return { ...super.attributes, ...Object.fromEntries([...this.#geometry].map(([k, v]) => [k, String(v)])) };
  }
  override move(dx: number, dy: number): void {
    this.number(String(dx), 'dx'); this.number(String(dy), 'dy');
    for (const key of this.#horizontal) this.update(key, this.#geometry.get(key)! + dx);
    for (const key of this.#vertical) this.update(key, this.#geometry.get(key)! + dy);
  }
  override scale(factor: number): void {
    this.positive(factor);
    for (const [key, value] of this.#geometry) this.update(key, value * factor);
  }
  override set(attribute: string, value: string): void {
    if (this.#geometry.has(attribute)) this.update(attribute, this.number(value, attribute, this.#sizes.includes(attribute)));
    else super.set(attribute, value);
  }
  private update(key: string, value: number): void {
    this.#geometry.set(key, this.number(String(value), key, this.#sizes.includes(key)));
  }
}
