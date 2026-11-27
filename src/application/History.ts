import type { SvgDocument } from '../domain/SvgDocument.ts';
import type { EditCommand } from './EditCommand.ts';

export class History {
  readonly #undo: { before: SvgDocument; after: SvgDocument; summary: string; command: EditCommand }[] = [];
  readonly #redo: { before: SvgDocument; after: SvgDocument; summary: string; command: EditCommand }[] = [];
  #blocked = true;
  execute(command: EditCommand, current: SvgDocument): { document: SvgDocument; summary: string } {
    const draft = current.clone();
    const summary = command.apply(draft);
    // Publish only after a completely successful edit. Failed edits preserve both stacks.
    this.#undo.push({ before: current.clone(), after: draft.clone(), summary, command });
    this.#redo.length = 0; this.#blocked = false;
    return { document: draft, summary };
  }
  barrier(): void { this.#undo.length = 0; this.#redo.length = 0; this.#blocked = true; }
  undo(): { document: SvgDocument; summary: string } {
    if (this.#blocked) throw new Error('undo not allowed after io command');
    const entry = this.#undo.pop();
    if (!entry) throw new Error('nothing to undo');
    this.#redo.push(entry); return { document: entry.before.clone(), summary: `undone: ${entry.summary}` };
  }
  redo(): { document: SvgDocument; summary: string } {
    if (this.#blocked) throw new Error('undo not allowed after io command');
    const entry = this.#redo.pop();
    if (!entry) throw new Error('nothing to redo');
    this.#undo.push(entry); return { document: entry.after.clone(), summary: `redone: ${entry.summary}` };
  }
}
