import { Arguments, type Shape, type ShapeInput, type ShapeProvider } from '../../src/api.ts';
export class PrimitiveProvider implements ShapeProvider {
  readonly name: string; readonly priority = 0;
  readonly #keys: string[]; readonly #size: number; readonly #optional?: string; readonly #text: boolean;
  readonly #build: (id: string, n: number[], attributes: Record<string, string>, text: string) => Shape;
  constructor(name: string, keys: string[], size: number, build: (id: string, n: number[], attributes: Record<string, string>, text: string) => Shape, optional?: string, text = false) {
    this.name = name; this.#keys = keys; this.#size = size; this.#build = build; this.#optional = optional; this.#text = text;
  }
  create(id: string, params: string[]): Shape {
    const args = new Arguments(params);
    if (params.length < this.#size || params.length > this.#size + (this.#optional ? 1 : 0)) throw new Error(`invalid parameters for ${this.name}`);
    const n = this.#keys.map((_, i) => args.number(i)); const attributes: Record<string, string> = {};
    if (this.#optional && params.length > this.#size) attributes[this.#optional] = params[this.#size];
    return this.#build(id, n, attributes, this.#text ? params[2] : '');
  }
  supports(input: ShapeInput): boolean { return input.tag === this.name; }
  restore(input: ShapeInput): Shape {
    if (input.children.length) throw new Error('nested elements are not supported in <' + input.tag + '>');
    if (!this.#text && input.text.trim()) throw new Error('unexpected text in <' + input.tag + '>');
    const attributes = { ...input.attributes }; delete attributes.id; delete attributes.transform;
    const n = this.#keys.map(key => { const value = new Arguments([attributes[key] ?? '0']).number(0); delete attributes[key]; return value; });
    return this.#build(input.id, n, attributes, input.text);
  }
}
