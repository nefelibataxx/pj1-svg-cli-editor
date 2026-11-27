export class XmlElement {
  readonly #name: string;
  readonly #attributes: Record<string, string>;
  readonly #children: XmlElement[] = [];
  #text = '';
  constructor(name: string, attributes: Record<string, string>) { this.#name = name; this.#attributes = { ...attributes }; }
  get name(): string { return this.#name; }
  get attributes(): Record<string, string> { return { ...this.#attributes }; }
  get children(): readonly XmlElement[] { return [...this.#children]; }
  get text(): string { return this.#text; }
  append(child: XmlElement): void { this.#children.push(child); }
  appendText(text: string): void { this.#text += text; }
}
