export class Arguments {
  readonly #values: readonly string[];
  constructor(values: string[]) { this.#values = [...values]; }
  get values(): string[] { return [...this.#values]; }
  get length(): number { return this.#values.length; }
  at(index: number): string { const value = this.#values[index]; if (value === undefined) throw new Error('missing argument'); return value; }
  number(index: number): number {
    const value = this.at(index);
    if (!value.trim() || !Number.isFinite(Number(value))) throw new Error(`invalid number: ${value}`);
    return Number(value);
  }
  count(...allowed: number[]): void { if (!allowed.includes(this.length)) throw new Error(`expected ${allowed.join(' or ')} arguments, got ${this.length}`); }
}
