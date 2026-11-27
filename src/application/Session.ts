import { SvgDocument } from '../domain/SvgDocument.ts';
import type { EditCommand } from './EditCommand.ts';
import type { DocumentStore } from './DocumentStore.ts';
import { History } from './History.ts';
import { ExtensionRegistry } from '../extensions/ExtensionRegistry.ts';

export class Session {
  #document?: SvgDocument;
  #path?: string;
  readonly #history = new History();
  readonly #store: DocumentStore;
  readonly registry: ExtensionRegistry;
  #saved?: SvgDocument;
  constructor(store: DocumentStore, registry = new ExtensionRegistry()) { this.#store = store; this.registry = registry; }
  saved(): SvgDocument | undefined { return this.#saved?.clone(); }
  document(): SvgDocument {
    if (!this.#document) throw new Error("no document. use 'init' or 'read' first");
    return this.#document;
  }
  init(width: number, height: number): string[] {
    const document = new SvgDocument(width, height);
    this.#document = document; this.#path = undefined; this.#history.barrier();
    this.#saved = document.clone();
    return [`canvas ${width}x${height} created`];
  }
  read(path: string): string[] {
    const result = this.#store.read(path);
    this.#document = result.document; this.#path = path; this.#history.barrier();
    this.#saved = result.document.clone();
    return [...result.warnings, `read ${path} (${result.document.count} elements)`];
  }
  save(path?: string): string[] {
    const document = this.document(); const target = path ?? this.#path;
    if (!target) throw new Error('no file path. use save <file.svg>');
    this.#store.write(target, document); this.#path = target; this.#history.barrier();
    this.#saved = document.clone();
    return [`saved to ${target} (${document.count} elements)`];
  }
  canvas(width?: number, height?: number): string[] {
    const document = this.document();
    if (width !== undefined && height !== undefined) { document.resize(width, height); this.#history.barrier(); }
    return [`canvas ${document.width}x${document.height}`];
  }
  edit(command: EditCommand): string { const result = this.#history.execute(command, this.document()); this.#document = result.document; return result.summary; }
  undo(): string[] { this.document(); const result = this.#history.undo(); this.#document = result.document; return [result.summary]; }
  redo(): string[] { this.document(); const result = this.#history.redo(); this.#document = result.document; return [result.summary]; }
}
