import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { DocumentStore } from '../application/DocumentStore.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
import { SvgCodec } from './SvgCodec.ts';
export class FileDocumentStore extends DocumentStore {
  readonly #codec: SvgCodec;
  constructor(codec = new SvgCodec()) { super(); this.#codec = codec; }
  override read(file: string): { document: SvgDocument; warnings: string[] } {
    let source: string;
    try { source = fs.readFileSync(file, 'utf8'); }
    catch { throw new Error(`cannot read file: ${file}`); }
    return this.#codec.decode(source);
  }
  override write(file: string, document: SvgDocument): void {
    const temporary = path.join(path.dirname(path.resolve(file)), `.${path.basename(file)}.${randomUUID()}.tmp`);
    try {
      // Write beside the target and rename only after a full successful write.
      fs.writeFileSync(temporary, this.#codec.encode(document), { encoding: 'utf8', flag: 'wx' });
      fs.renameSync(temporary, file);
    } catch { throw new Error(`cannot write file: ${file}`); }
    finally { try { fs.unlinkSync(temporary); } catch { /* already renamed, or never created */ } }
  }
}
