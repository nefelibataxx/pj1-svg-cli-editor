import { DocumentStore } from '../src/application/DocumentStore.ts';
import type { SvgDocument } from '../src/domain/SvgDocument.ts';
import { SvgCodec } from '../src/infrastructure/SvgCodec.ts';
export class MemoryDocumentStore extends DocumentStore {
  readonly #files = new Map<string, string>();
  readonly #codec = new SvgCodec();
  seed(path: string, text: string): void { this.#files.set(path, text); }
  content(path: string): string | undefined { return this.#files.get(path); }
  override read(path: string) {
    const content = this.#files.get(path); if (content === undefined) throw new Error(`cannot read file: ${path}`);
    return this.#codec.decode(content);
  }
  override write(path: string, document: SvgDocument): void {
    if (path === 'readonly.svg') throw new Error(`cannot write file: ${path}`);
    this.#files.set(path, this.#codec.encode(document));
  }
}
