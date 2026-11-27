import type { SvgDocument } from '../domain/SvgDocument.ts';
export abstract class DocumentStore {
  abstract read(path: string): { document: SvgDocument; warnings: string[] };
  abstract write(path: string, document: SvgDocument): void;
}
