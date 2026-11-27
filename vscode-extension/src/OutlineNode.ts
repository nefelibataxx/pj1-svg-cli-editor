export class OutlineNode {
  readonly name: string;
  readonly start: number;
  readonly selectionStart: number;
  readonly selectionEnd: number;
  #end: number;
  readonly #children: OutlineNode[] = [];
  constructor(name: string, start: number, selectionStart: number, selectionEnd: number, end: number) {
    this.name = name; this.start = start; this.selectionStart = selectionStart; this.selectionEnd = selectionEnd; this.#end = end;
  }
  get end(): number { return this.#end; }
  get children(): readonly OutlineNode[] { return [...this.#children]; }
  finish(offset: number): void { this.#end = offset; }
  append(child: OutlineNode): void { this.#children.push(child); }
}
